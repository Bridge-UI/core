// ** External Imports
import { isEqual } from "es-toolkit/compat";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type TransitionEvent,
} from "react";

// ** Core Imports
import {
  acquireLayerStackOrder,
  createModalCloseGuard,
  getLayerFocusTrapGuards,
  getLayerPanelPosition,
  getLayerStackEntry,
  LAYER_STACK_BASE_Z_INDEX,
  pushLayerStack,
  subscribeLayerStack,
  type LayerPanelPosition,
  type LayerStackHandle,
  type ModalBeforeClose,
  type ModalCloseReason,
} from "@bridge-ui/core/Layer";
import {
  createFocusTrap,
  createSwipeGesture,
  isModalBackdropClick,
  requestAfterNextPaint,
  type FocusTrap,
  type SwipeDirection,
} from "@bridge-ui/core/Runtime";

// ** Local Imports
import { derived } from "@/Utils";

/**
 * Options for {@link useModalBase}.
 */
export type UseModalBaseOptions = {
  /**
   * Moves focus into the panel when it opens.
   */
  autoFocus?: boolean;

  /**
   * Runs before the panel closes at the user's request. Returning `false`,
   * or a promise of `false`, keeps it open.
   */
  beforeClose?: ModalBeforeClose;

  /**
   * Whether Escape closes the panel (top-most layer only).
   */
  closeOnEscape?: boolean;

  /**
   * Whether a click on the overlay or the empty wrapper closes the panel.
   */
  closeOnOverlay?: boolean;

  /**
   * When true, focus may leave the panel while it is open.
   */
  disableEnforceFocus?: boolean;

  /**
   * When true, closing does not move focus back to where it was.
   */
  disableRestoreFocus?: boolean;

  /**
   * When true, body scroll stays enabled while open.
   */
  disableScrollLock?: boolean;

  /**
   * Keeps the panel mounted (hidden) after closing.
   */
  keepMounted?: boolean;

  /**
   * Delay (ms) after which a leave finishes when `transitionend` never fires.
   */
  leaveFallbackMs: number;

  /**
   * Called when the panel requests to close.
   */
  onClose?: () => void;

  /**
   * Called when `show` should change (controlled state).
   */
  onShowChange?: (show: boolean) => void;

  /**
   * `data-*` key (camelCase) of the animated overlay / panel parts, whose
   * `transitionend` counts toward the leave (`"modalPart"`).
   */
  partDataKey: string;

  /**
   * When true, Escape and overlay clicks do not close.
   */
  persistent?: boolean;

  /**
   * Whether the panel is open.
   */
  show: boolean;

  /**
   * What the panel does while another one is open above it, read by the
   * panels above it.
   */
  stackEffect?: string;

  /**
   * Pre-assigned stack id. When omitted, the stack generates a UUID.
   */
  stackId?: string;

  /**
   * Where a swipe closes the panel, or `null` to turn the gesture off.
   */
  swipeDirection?: null | SwipeDirection;

  /**
   * Whether the resolved transition animates.
   */
  transitionEnabled: boolean;

  /**
   * How many parts fire `transitionend` on leave.
   */
  transitionLayers: number;
};

/**
 * Position of a panel with no panel above or below it.
 */
const BOTTOM_PANEL_POSITION: LayerPanelPosition = {
  depth: 0,
  coversEffect: false,
};

/**
 * Open / close lifecycle shared by Modal and Drawer: mount, enter / leave
 * transitions, layer stack, scroll lock, focus trap and close requests.
 */
export function useModalBase(options: UseModalBaseOptions) {
  const {
    show,
    onClose,
    stackId,
    autoFocus,
    persistent,
    stackEffect,
    beforeClose,
    keepMounted,
    partDataKey,
    onShowChange,
    closeOnEscape,
    closeOnOverlay,
    leaveFallbackMs,
    transitionLayers,
    disableScrollLock,
    transitionEnabled,
    disableEnforceFocus,
    disableRestoreFocus,
    swipeDirection = null,
  } = options;

  const [active, setActive] = useState(show);
  const [mounted, setMounted] = useState(show);
  const [closeGuard] = useState(createModalCloseGuard);
  const [stackZIndex, setStackZIndex] = useState(LAYER_STACK_BASE_Z_INDEX);

  const [transitionState, setTransitionState] = useState<"open" | "closed">(
    "closed",
  );

  const [panelPosition, setPanelPosition] = useState<LayerPanelPosition>(
    BOTTOM_PANEL_POSITION,
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const showRef = useRef(show);
  const lastShowRef = useRef(false);
  const layerStackIdRef = useRef("");
  const pendingLeaveRef = useRef(false);
  const closeReportedRef = useRef(false);
  const leaveTransitionEndsPendingRef = useRef(0);
  const stackOrderRef = useRef<null | number>(null);
  const focusTrapRef = useRef<null | FocusTrap>(null);
  const stackHandleRef = useRef<null | LayerStackHandle>(null);
  const enterPaintCancelRef = useRef<null | (() => void)>(null);

  const leaveFallbackTimeoutRef = useRef<null | ReturnType<typeof setTimeout>>(
    null,
  );

  const isHiddenWhileMounted = derived(() => {
    return Boolean(keepMounted && !active);
  });

  // Each open takes a new order, so a kept-mounted panel reopened above a
  // newer layer does not keep the order of its first open.
  if (show && !lastShowRef.current) {
    stackOrderRef.current = acquireLayerStackOrder();
  }

  lastShowRef.current = show;
  showRef.current = show;

  if (!show && !mounted && stackOrderRef.current !== null) {
    stackOrderRef.current = null;
  }

  function setShow(next: boolean) {
    if (!next) {
      closeReportedRef.current = true;
      onClose?.();
    }

    onShowChange?.(next);
  }

  function releaseFocusTrap() {
    focusTrapRef.current?.release();
    focusTrapRef.current = null;
  }

  function clearLeaveFallback() {
    if (leaveFallbackTimeoutRef.current !== null) {
      clearTimeout(leaveFallbackTimeoutRef.current);
      leaveFallbackTimeoutRef.current = null;
    }
  }

  function cancelEnterPaint() {
    enterPaintCancelRef.current?.();
    enterPaintCancelRef.current = null;
  }

  function finishLeave() {
    if (!pendingLeaveRef.current) {
      return;
    }

    pendingLeaveRef.current = false;
    clearLeaveFallback();
    leaveTransitionEndsPendingRef.current = 0;
    setActive(false);
    releaseFocusTrap();
    setTransitionState("closed");

    // A close request already reported `false`: the leave it caused must not
    // report it again.
    if (show) {
      setShow(false);
    } else if (!closeReportedRef.current) {
      onShowChange?.(false);
    }

    if (!keepMounted) {
      setMounted(false);
    }
  }

  function startLeave() {
    cancelEnterPaint();
    stackHandleRef.current?.setClosing(true);
    stackHandleRef.current?.releaseScrollLock();
    pendingLeaveRef.current = true;

    if (!transitionEnabled) {
      finishLeave();

      return;
    }

    setTransitionState("closed");
    leaveTransitionEndsPendingRef.current = transitionLayers;

    if (leaveTransitionEndsPendingRef.current === 0) {
      finishLeave();

      return;
    }

    clearLeaveFallback();
    leaveFallbackTimeoutRef.current = setTimeout(() => {
      leaveFallbackTimeoutRef.current = null;

      if (leaveTransitionEndsPendingRef.current > 0) {
        finishLeave();
      }
    }, leaveFallbackMs);
  }

  function scheduleOpen() {
    // Reopened while leaving: the leave released the scroll lock.
    stackHandleRef.current?.setClosing(false);
    stackHandleRef.current?.restoreScrollLock();
    pendingLeaveRef.current = false;
    clearLeaveFallback();
    leaveTransitionEndsPendingRef.current = 0;

    if (!transitionEnabled) {
      setTransitionState("open");

      return;
    }

    setTransitionState("closed");

    cancelEnterPaint();
    enterPaintCancelRef.current = requestAfterNextPaint(() => {
      setTransitionState("open");
    });
  }

  function handleShellTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (!pendingLeaveRef.current || !mounted || transitionState !== "closed") {
      return;
    }

    const target = event.target as HTMLElement;

    if (
      target.dataset[partDataKey] !== "panel" &&
      target.dataset[partDataKey] !== "overlay"
    ) {
      return;
    }

    if (event.propertyName === "none" || event.elapsedTime === 0) {
      return;
    }

    leaveTransitionEndsPendingRef.current -= 1;

    if (leaveTransitionEndsPendingRef.current <= 0) {
      finishLeave();
    }
  }

  function closeNow() {
    if (!transitionEnabled) {
      setShow(false);

      return;
    }

    if (!mounted) {
      return;
    }

    startLeave();
  }

  /**
   * Runs `beforeClose` and closes when it allows it. `persistent` blocks
   * Escape and the overlay, not a request from the content.
   */
  function requestClose(reason: ModalCloseReason) {
    if (persistent && reason !== "request") {
      return;
    }

    closeGuard.request(reason, beforeClose, () => {
      // An async answer may arrive after the panel closed by other means.
      if (showRef.current) {
        latestCloseRef.current();
      }
    });
  }

  function handleOverlayClick() {
    if (closeOnOverlay === false || persistent) {
      return;
    }

    requestClose("overlay");
  }

  function handleWrapperClick(event: MouseEvent<HTMLDivElement>) {
    if (!isModalBackdropClick(event)) {
      return;
    }

    handleOverlayClick();
  }

  /**
   * Latest close and close request: an async `beforeClose` answer and the
   * stable context of `useModalClose()` call them after later renders.
   */
  const latestCloseRef = useRef(closeNow);
  const latestRequestCloseRef = useRef(requestClose);

  latestCloseRef.current = closeNow;
  latestRequestCloseRef.current = requestClose;

  const [closeContext] = useState(() => {
    return {
      requestClose: () => {
        latestRequestCloseRef.current("request");
      },
    };
  });

  useLayoutEffect(() => {
    if (show) {
      closeReportedRef.current = false;
      setMounted(true);
      setActive(true);
      scheduleOpen();

      return;
    }

    // Already left (or never opened): a kept-mounted panel has nothing to
    // leave again.
    if (!active) {
      return;
    }

    startLeave();
  }, [show]);

  /**
   * Latest Escape handler and scroll-lock setting. The layer is pushed once
   * per open (its origin is the element focused then) and only updated
   * afterwards, so these are read from here instead of pushing it again.
   */
  const layerOptionsRef = useRef({
    handleEscape: () => {},
    lockScroll: disableScrollLock !== true,
  });

  useLayoutEffect(() => {
    layerOptionsRef.current = {
      lockScroll: disableScrollLock !== true,
      handleEscape: () => {
        if (!show || closeOnEscape === false || persistent) {
          return;
        }

        requestClose("escape");
      },
    };
  });

  useLayoutEffect(() => {
    if (!active || stackOrderRef.current === null) {
      stackHandleRef.current?.release();
      stackHandleRef.current = null;
      setStackZIndex(LAYER_STACK_BASE_Z_INDEX);

      return;
    }

    const handle = pushLayerStack({
      stackEffect,
      id: stackId,
      kind: "panel",
      trapsFocus: true,
      order: stackOrderRef.current,
      container: rootRef.current ?? undefined,
      lockScroll: layerOptionsRef.current.lockScroll,
      onEscape: () => {
        layerOptionsRef.current.handleEscape();
      },
    });

    stackHandleRef.current = handle;
    layerStackIdRef.current = handle.id;
    setStackZIndex((previous) => {
      return previous === handle.zIndex ? previous : handle.zIndex;
    });

    return () => {
      handle.release();
      stackHandleRef.current = null;
      layerStackIdRef.current = "";
    };
  }, [active, stackId]);

  useLayoutEffect(() => {
    stackHandleRef.current?.setLockScroll(disableScrollLock !== true);
  }, [disableScrollLock]);

  useLayoutEffect(() => {
    stackHandleRef.current?.setStackEffect(stackEffect);
  }, [stackEffect]);

  useLayoutEffect(() => {
    if (!active || transitionState !== "open" || !panelRef.current) {
      releaseFocusTrap();

      return;
    }

    stackHandleRef.current?.setContainer(rootRef.current);
    releaseFocusTrap();
    focusTrapRef.current = createFocusTrap({
      disableEnforceFocus,
      disableRestoreFocus,
      container: panelRef.current,
      disableAutoFocus: !autoFocus,
      ...getLayerFocusTrapGuards(() => layerStackIdRef.current),
    });

    return releaseFocusTrap;
  }, [
    active,
    autoFocus,
    transitionState,
    disableEnforceFocus,
    disableRestoreFocus,
  ]);

  useEffect(() => {
    const panel = panelRef.current;

    if (!show || !active || persistent || !swipeDirection || !panel) {
      return;
    }

    const gesture = createSwipeGesture(panel, {
      ...swipeDirection,
      onSwipe: () => {
        latestRequestCloseRef.current("swipe");
      },
    });

    return gesture.destroy;
  }, [show, active, persistent, swipeDirection?.axis, swipeDirection?.sign]);

  useEffect(() => {
    return () => {
      if (leaveFallbackTimeoutRef.current !== null) {
        clearTimeout(leaveFallbackTimeoutRef.current);
        leaveFallbackTimeoutRef.current = null;
      }

      enterPaintCancelRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (!active) {
      setPanelPosition(BOTTOM_PANEL_POSITION);

      return;
    }

    function syncStackState() {
      const snapshot = getLayerStackEntry(layerStackIdRef.current);

      if (!snapshot) {
        return;
      }

      const position = getLayerPanelPosition(snapshot.id);

      setStackZIndex((previous) => {
        return previous === snapshot.zIndex ? previous : snapshot.zIndex;
      });

      setPanelPosition((previous) => {
        return isEqual(previous, position) ? previous : position;
      });
    }

    syncStackState();

    return subscribeLayerStack(syncStackState);
  }, [active]);

  return {
    mounted,
    rootRef,
    panelRef,
    stackZIndex,
    closeContext,
    panelPosition,
    transitionState,
    handleOverlayClick,
    handleWrapperClick,
    isHiddenWhileMounted,
    handleShellTransitionEnd,
  };
}
