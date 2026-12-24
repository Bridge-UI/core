// ** External Imports
import { isEqual } from "es-toolkit/compat";
import {
  computed,
  nextTick,
  onBeforeUnmount,
  provide,
  ref,
  shallowRef,
  toValue,
  watch,
  type ComponentPublicInstance,
  type MaybeRefOrGetter,
  type Ref,
} from "vue";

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
import { MODAL_CLOSE_INJECTION_KEY } from "@/Components/Modal/modalCloseInjectionKey";
import { resolveVnodeRefElement } from "@/Utils";

/**
 * Behavior settings read reactively by {@link useModalBase}.
 */
export type ModalBaseConfig = {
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
   * When true, Escape and overlay clicks do not close.
   */
  persistent?: boolean;

  /**
   * What the panel does while another one is open above it, read by the
   * panels above it.
   */
  stackEffect?: string;
};

/**
 * Options for {@link useModalBase}.
 */
export type UseModalBaseOptions = {
  /**
   * Behavior settings (usually the merged props).
   */
  config: MaybeRefOrGetter<ModalBaseConfig>;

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
   * Whether the panel is open (`defineModel()` / `v-model`).
   */
  show?: Ref<boolean>;

  /**
   * Pre-assigned stack id. When omitted, the stack generates a UUID.
   */
  stackId?: string;

  /**
   * Where a swipe closes the panel, or `null` to turn the gesture off.
   */
  swipeDirection?: MaybeRefOrGetter<null | SwipeDirection>;

  /**
   * Whether the resolved transition animates.
   */
  transitionEnabled: MaybeRefOrGetter<boolean>;

  /**
   * How many parts fire `transitionend` on leave.
   */
  transitionLayers: MaybeRefOrGetter<number>;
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
  const active = ref(false);
  const mounted = ref(false);
  const layerStackId = ref("");
  const stackZIndex = ref(LAYER_STACK_BASE_Z_INDEX);
  const transitionState = ref<"open" | "closed">("closed");
  const panelPosition = shallowRef<LayerPanelPosition>(BOTTOM_PANEL_POSITION);

  const rootRef = ref<null | HTMLElement>(null);
  const panelRef = ref<null | HTMLElement>(null);

  let pendingLeave = false;
  let closeReported = false;
  let leaveTransitionEndsPending = 0;
  let focusTrap: null | FocusTrap = null;
  let stackHandle: null | LayerStackHandle = null;
  let enterPaintCancel: null | (() => void) = null;
  let unsubscribeLayerStack: null | (() => void) = null;
  let leaveFallbackTimeout: null | ReturnType<typeof setTimeout> = null;

  const closeGuard = createModalCloseGuard();

  const show = computed(() => {
    return toValue(options.show ?? false);
  });

  const config = computed(() => {
    return toValue(options.config);
  });

  const transitionEnabled = computed(() => {
    return toValue(options.transitionEnabled);
  });

  const canClose = computed(() => {
    return !config.value.persistent;
  });

  const isHiddenWhileMounted = computed(() => {
    return config.value.keepMounted && !active.value;
  });

  function setShow(next: boolean) {
    if (!next) {
      closeReported = true;
      options.onClose?.();
    }

    if (options.show) {
      options.show.value = next;
    }

    options.onShowChange?.(next);
  }

  function releaseFocusTrap() {
    focusTrap?.release();
    focusTrap = null;
  }

  function syncFocusTrap() {
    if (!active.value || transitionState.value !== "open" || !panelRef.value) {
      releaseFocusTrap();

      return;
    }

    stackHandle?.setContainer(rootRef.value);
    releaseFocusTrap();
    focusTrap = createFocusTrap({
      container: panelRef.value,
      disableAutoFocus: !config.value.autoFocus,
      disableEnforceFocus: config.value.disableEnforceFocus,
      disableRestoreFocus: config.value.disableRestoreFocus,
      ...getLayerFocusTrapGuards(() => layerStackId.value),
    });
  }

  function setRootRef(element: null | Element | ComponentPublicInstance) {
    rootRef.value = resolveVnodeRefElement(element);
    stackHandle?.setContainer(rootRef.value);
  }

  function setPanelRef(element: null | Element | ComponentPublicInstance) {
    panelRef.value = resolveVnodeRefElement(element);
    syncFocusTrap();
  }

  function clearLeaveFallback() {
    if (leaveFallbackTimeout !== null) {
      clearTimeout(leaveFallbackTimeout);
      leaveFallbackTimeout = null;
    }
  }

  function cancelEnterPaint() {
    enterPaintCancel?.();
    enterPaintCancel = null;
  }

  function finishLeave() {
    if (!pendingLeave) {
      return;
    }

    pendingLeave = false;
    clearLeaveFallback();
    leaveTransitionEndsPending = 0;
    active.value = false;
    releaseFocusTrap();

    // A close request already reported `false`: the leave it caused must not
    // report it again.
    if (show.value) {
      setShow(false);
    } else if (!closeReported) {
      options.onShowChange?.(false);
    }

    transitionState.value = "closed";

    if (!config.value.keepMounted) {
      mounted.value = false;
    }
  }

  function startLeave() {
    cancelEnterPaint();
    stackHandle?.setClosing(true);
    stackHandle?.releaseScrollLock();
    pendingLeave = true;

    if (!transitionEnabled.value) {
      finishLeave();

      return;
    }

    transitionState.value = "closed";
    leaveTransitionEndsPending = toValue(options.transitionLayers);

    if (leaveTransitionEndsPending === 0) {
      finishLeave();

      return;
    }

    clearLeaveFallback();
    leaveFallbackTimeout = setTimeout(() => {
      leaveFallbackTimeout = null;

      if (leaveTransitionEndsPending > 0) {
        finishLeave();
      }
    }, options.leaveFallbackMs);
  }

  function scheduleOpen() {
    // Reopened while leaving: the leave released the scroll lock.
    stackHandle?.setClosing(false);
    stackHandle?.restoreScrollLock();
    pendingLeave = false;
    clearLeaveFallback();
    leaveTransitionEndsPending = 0;

    if (!transitionEnabled.value) {
      transitionState.value = "open";

      return;
    }

    transitionState.value = "closed";

    cancelEnterPaint();
    enterPaintCancel = requestAfterNextPaint(() => {
      transitionState.value = "open";
    });
  }

  function handleShellTransitionEnd(event: TransitionEvent) {
    if (!pendingLeave || !mounted.value || transitionState.value !== "closed") {
      return;
    }

    const target = event.target as null | HTMLElement;
    const part = target?.dataset[options.partDataKey];

    if (part !== "overlay" && part !== "panel") {
      return;
    }

    if (event.propertyName === "none" || event.elapsedTime === 0) {
      return;
    }

    leaveTransitionEndsPending -= 1;

    if (leaveTransitionEndsPending <= 0) {
      finishLeave();
    }
  }

  function closeNow() {
    if (!transitionEnabled.value) {
      setShow(false);

      return;
    }

    if (!mounted.value) {
      return;
    }

    startLeave();
  }

  /**
   * Runs `beforeClose` and closes when it allows it. `persistent` blocks
   * Escape and the overlay, not a request from the content.
   */
  function requestClose(reason: ModalCloseReason) {
    if (!canClose.value && reason !== "request") {
      return;
    }

    closeGuard.request(reason, config.value.beforeClose, () => {
      // An async answer may arrive after the panel closed by other means.
      if (show.value) {
        closeNow();
      }
    });
  }

  function handleOverlayClick() {
    if (config.value.closeOnOverlay === false || !canClose.value) {
      return;
    }

    requestClose("overlay");
  }

  function handleWrapperClick(event: MouseEvent) {
    if (!isModalBackdropClick(event)) {
      return;
    }

    handleOverlayClick();
  }

  function handleEscape() {
    if (
      !show.value ||
      config.value.closeOnEscape === false ||
      !canClose.value
    ) {
      return;
    }

    requestClose("escape");
  }

  provide(MODAL_CLOSE_INJECTION_KEY, {
    requestClose: () => {
      requestClose("request");
    },
  });

  watch(
    show,
    (isShown) => {
      if (isShown) {
        closeReported = false;
        mounted.value = true;
        active.value = true;
        scheduleOpen();

        return;
      }

      // Already left (or never opened): a kept-mounted panel has nothing to
      // leave again.
      if (!active.value) {
        return;
      }

      startLeave();
    },
    { immediate: true },
  );

  watch(
    [
      active,
      transitionState,
      () => config.value.autoFocus,
      () => config.value.disableEnforceFocus,
      () => config.value.disableRestoreFocus,
    ],
    () => {
      void nextTick(() => {
        syncFocusTrap();
      });
    },
  );

  function syncStackState() {
    const snapshot = getLayerStackEntry(layerStackId.value);

    if (!snapshot) {
      return;
    }

    const position = getLayerPanelPosition(snapshot.id);

    stackZIndex.value = snapshot.zIndex;

    if (!isEqual(panelPosition.value, position)) {
      panelPosition.value = position;
    }
  }

  watch(
    active,
    (isActive) => {
      if (isActive) {
        // Each open takes a new order, so a kept-mounted panel reopened above
        // a newer layer does not keep the order of its first open.
        stackHandle = pushLayerStack({
          kind: "panel",
          trapsFocus: true,
          id: options.stackId,
          onEscape: handleEscape,
          order: acquireLayerStackOrder(),
          container: rootRef.value ?? undefined,
          stackEffect: config.value.stackEffect,
          lockScroll: config.value.disableScrollLock !== true,
        });

        layerStackId.value = stackHandle.id;
        stackZIndex.value = stackHandle.zIndex;
        syncStackState();
        unsubscribeLayerStack = subscribeLayerStack(syncStackState);

        return;
      }

      unsubscribeLayerStack?.();
      unsubscribeLayerStack = null;
      stackHandle?.release();
      stackHandle = null;
      layerStackId.value = "";
      stackZIndex.value = LAYER_STACK_BASE_Z_INDEX;
      panelPosition.value = BOTTOM_PANEL_POSITION;
    },
    { immediate: true },
  );

  watch(
    () => {
      const direction = toValue(options.swipeDirection) ?? null;

      return [
        show.value,
        active.value,
        canClose.value,
        panelRef.value,
        direction?.axis,
        direction?.sign,
      ] as const;
    },
    ([isShown, isActive, closable, panel], _previous, onCleanup) => {
      const direction = toValue(options.swipeDirection) ?? null;

      if (!isShown || !isActive || !closable || !direction || !panel) {
        return;
      }

      const gesture = createSwipeGesture(panel, {
        ...direction,
        onSwipe: () => {
          requestClose("swipe");
        },
      });

      onCleanup(gesture.destroy);
    },
    { flush: "post", immediate: true },
  );

  // Updates the open layer: pushing it again would give it a new id and
  // drop the layers nested in it.
  watch(
    () => config.value.disableScrollLock,
    (disableScrollLock) => {
      stackHandle?.setLockScroll(disableScrollLock !== true);
    },
  );

  watch(
    () => config.value.stackEffect,
    (stackEffect) => {
      stackHandle?.setStackEffect(stackEffect);
    },
  );

  onBeforeUnmount(() => {
    clearLeaveFallback();
    cancelEnterPaint();
    unsubscribeLayerStack?.();
    unsubscribeLayerStack = null;
    releaseFocusTrap();
    stackHandle?.release();
    stackHandle = null;
  });

  return {
    mounted,
    setRootRef,
    setPanelRef,
    stackZIndex,
    layerStackId,
    panelPosition,
    transitionState,
    handleOverlayClick,
    handleWrapperClick,
    isHiddenWhileMounted,
    handleShellTransitionEnd,
  };
}
