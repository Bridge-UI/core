// ** External Imports
import { get, isNull, omit } from "es-toolkit/compat";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type TransitionEvent,
} from "react";

// ** Core Imports
import {
  acquireLayerStackOrder,
  getLayerStackEntry,
  getSnackbarLiveRegion,
  getSnackbarTransitionClass,
  hasSnackbarTransition,
  LAYER_STACK_BASE_Z_INDEX,
  pushLayerStack,
  resolveEffectiveSnackbarTransition,
  SNACKBAR_LEAVE_FALLBACK_MS,
  subscribeLayerStack,
  type LayerStackHandle,
  type SnackbarPauseReason,
} from "@bridge-ui/core/Layer";
import {
  createSwipeGesture,
  requestAfterNextPaint,
} from "@bridge-ui/core/Runtime";
import {
  snackbarColorProps,
  snackbarPaddingProps,
  snackbarPositionProps,
  snackbarRoundedProps,
  snackbarTransitionProps,
  type SnackbarTransition,
} from "@bridge-ui/core/Tokens";
import {
  cn,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import type { IconSource } from "@/Adapters/Icon";
import type {
  SnackbarOwnProps,
  SnackbarProps,
} from "@/Components/Snackbar/snackbar.types";
import { snackbarDefaultIcons } from "@/Components/Snackbar/snackbarDefaultIcons";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const snackbarBridgeKeys = [
  "img",
  "icon",
  "color",
  "slots",
  "title",
  "classes",
  "loading",
  "padding",
  "rounded",
  "stackId",
  "duration",
  "position",
  "timerKey",
  "stackState",
  "teleportTo",
  "transition",
  "closeButton",
  "customProps",
  "description",
  "progressbar",
  "swipeToClose",
] as const satisfies readonly (keyof SnackbarOwnProps)[];

type SnackbarLibDefaults = LibDefaultsShape<
  SnackbarOwnProps,
  | "color"
  | "padding"
  | "rounded"
  | "duration"
  | "position"
  | "teleportTo"
  | "transition"
  | "closeButton"
  | "progressbar"
  | "swipeToClose"
>;

type SnackbarMerged = MergeLibDefaults<SnackbarOwnProps, SnackbarLibDefaults>;

export type SnackbarOptions = {
  /**
   * Called when the snackbar requests to close.
   */
  onClose?: () => void;

  /**
   * Called after the leave transition when `show` is already `false`.
   *
   * @internal Used by `BridgeSnackbarHost` to remove registry entries.
   */
  onLeaveComplete?: () => void;

  /**
   * Called when `show` should change (controlled state).
   */
  onShowChange?: (show: boolean) => void;

  /**
   * Whether the snackbar is visible.
   *
   * @default false
   */
  show?: boolean;

  /**
   * Pre-assigned stack id (BridgeSnackbarHost).
   */
  stackId?: string;
};

export function useSnackbar(
  props: SnackbarProps,
  libDefaults: SnackbarLibDefaults,
  options: SnackbarOptions = {},
) {
  const {
    onClose,
    stackId,
    onShowChange,
    show = false,
    onLeaveComplete,
  } = options;

  const remainingMsRef = useRef(0);
  const layerStackIdRef = useRef("");
  const timerStartedAtRef = useRef(0);
  const pendingLeaveRef = useRef(false);
  const progressTransitionMsRef = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const stackOrderRef = useRef<null | number>(null);
  const stackHandleRef = useRef<null | LayerStackHandle>(null);
  const enterPaintCancelRef = useRef<null | (() => void)>(null);
  const timerRef = useRef<null | ReturnType<typeof setTimeout>>(null);
  const leaveFallbackTimeoutRef = useRef<null | ReturnType<typeof setTimeout>>(
    null,
  );

  const [swipes, setSwipes] = useState(0);
  const [rendered, setRendered] = useState(show);
  const [timerPaused, setTimerPaused] = useState(false);
  const [progressScale, setProgressScale] = useState(1);
  const [progressActive, setProgressActive] = useState(false);
  const [stackZIndex, setStackZIndex] = useState(LAYER_STACK_BASE_Z_INDEX);
  const [transitionState, setTransitionState] = useState<"open" | "closed">(
    "closed",
  );

  /**
   * What keeps the dismiss timer paused right now.
   */
  const pauseReasonsRef = useRef(new Set<SnackbarPauseReason>());

  const { componentProps, inheritedAttrs } = splitComponentProps<
    SnackbarProps,
    typeof snackbarBridgeKeys
  >({
    props,
    bridgeKeys: snackbarBridgeKeys,
  });

  const { merged, entry: bridgeSnackbar } = useBridgeUIComponent<
    SnackbarMerged,
    "Snackbar"
  >({
    libDefaults,
    props: componentProps,
    componentName: "Snackbar",
  });

  const customProps = derived(() => {
    return merged.customProps;
  });

  const rootInheritedAttrs = derived(() => {
    return omit(inheritedAttrs, [
      "show",
      "onClose",
      "children",
      "onShowChange",
    ]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses({
    props: componentProps,
    entry: bridgeSnackbar,
  });

  const effectiveTransition = useMemo((): keyof SnackbarTransition => {
    const value = merged.transition ?? "none";
    const token = value in snackbarTransitionProps ? value : "none";

    return resolveEffectiveSnackbarTransition(token);
  }, [merged.transition]);

  const transitionEnabled = derived(() => {
    return hasSnackbarTransition(effectiveTransition);
  });

  const panelTransitionClass = derived(() => {
    return getSnackbarTransitionClass(effectiveTransition);
  });

  const colorClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      snackbarColorProps,
      bridgeSnackbar?.tokens?.color,
    );

    return get(classes, merged.color);
  }, [merged.color, bridgeSnackbar?.tokens?.color]);

  const paddingClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      snackbarPaddingProps,
      bridgeSnackbar?.tokens?.padding,
    );

    return get(classes, merged.padding);
  }, [merged.padding, bridgeSnackbar?.tokens?.padding]);

  const roundedClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      snackbarRoundedProps,
      bridgeSnackbar?.tokens?.rounded,
    );

    return get(classes, merged.rounded);
  }, [merged.rounded, bridgeSnackbar?.tokens?.rounded]);

  const resolvedIcon = useMemo(() => {
    if (isNull(merged.icon)) {
      return null;
    }

    if (merged.icon) {
      return merged.icon;
    }

    const themeIcon = get(colorClass, "icon") as undefined | IconSource;

    return themeIcon ?? get(snackbarDefaultIcons, merged.color);
  }, [colorClass, merged.icon, merged.color]);

  const liveRegion = derived(() => {
    return getSnackbarLiveRegion(merged.color);
  });

  const durationMs = derived(() => {
    return merged.duration === false ? 0 : (merged.duration ?? 0);
  });

  const isPortaled = derived(() => {
    return merged.teleportTo !== false;
  });

  const swipeEnabled = derived(() => {
    return merged.swipeToClose !== false;
  });

  if (show && stackOrderRef.current === null && isPortaled) {
    stackOrderRef.current = acquireLayerStackOrder();
  }

  if (!show && !rendered && stackOrderRef.current !== null) {
    stackOrderRef.current = null;
  }

  const positionClass = useMemo(() => {
    if (!isPortaled) {
      return "";
    }

    const classes = mergeBridgeUILayeredClasses(
      snackbarPositionProps,
      bridgeSnackbar?.tokens?.position,
    );

    return get(classes, merged.position ?? "bottom-center");
  }, [isPortaled, merged.position, bridgeSnackbar?.tokens?.position]);

  const showProgress = derived(() => {
    return show && rendered && durationMs > 0 && merged.progressbar !== false;
  });

  function clearDismissTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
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

  function setShow(next: boolean) {
    if (!next) {
      onClose?.();
    }

    onShowChange?.(next);
  }

  function finishLeave() {
    if (!pendingLeaveRef.current) {
      return;
    }

    pendingLeaveRef.current = false;
    setTransitionState("closed");
    clearDismissTimer();
    pauseReasonsRef.current.clear();
    clearLeaveFallback();

    if (show) {
      setShow(false);
    } else {
      onLeaveComplete?.();
    }

    setRendered(false);
  }

  function startLeave() {
    cancelEnterPaint();
    clearDismissTimer();
    pendingLeaveRef.current = true;

    if (!transitionEnabled) {
      finishLeave();

      return;
    }

    setTransitionState("closed");
    clearLeaveFallback();
    leaveFallbackTimeoutRef.current = setTimeout(() => {
      leaveFallbackTimeoutRef.current = null;
      finishLeave();
    }, SNACKBAR_LEAVE_FALLBACK_MS);
  }

  function scheduleOpen() {
    pendingLeaveRef.current = false;
    clearLeaveFallback();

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

  function requestClose() {
    if (!show) {
      return;
    }

    setShow(false);
  }

  /**
   * Latest close request: the dismiss timer, Escape and the swipe gesture are
   * set up once per open and call it after later renders.
   */
  const latestRequestCloseRef = useRef(requestClose);

  latestRequestCloseRef.current = requestClose;

  function startDismissTimer(ms: number) {
    clearDismissTimer();
    remainingMsRef.current = ms;
    progressTransitionMsRef.current = ms;
    setProgressScale(durationMs > 0 ? ms / durationMs : 1);

    if (pauseReasonsRef.current.size > 0) {
      setTimerPaused(true);

      return;
    }

    setTimerPaused(false);
    timerStartedAtRef.current = Date.now();

    timerRef.current = setTimeout(() => {
      latestRequestCloseRef.current();
    }, ms);
  }

  function pauseDismissTimer(reason: SnackbarPauseReason) {
    pauseReasonsRef.current.add(reason);

    if (!timerRef.current || durationMs <= 0) {
      return;
    }

    clearDismissTimer();
    remainingMsRef.current -= Date.now() - timerStartedAtRef.current;
    setProgressScale(Math.max(remainingMsRef.current / durationMs, 0));
    setProgressActive(false);
    setTimerPaused(true);
  }

  function resumeDismissTimer(reason: SnackbarPauseReason) {
    if (!pauseReasonsRef.current.delete(reason)) {
      return;
    }

    if (
      !show ||
      durationMs <= 0 ||
      timerRef.current ||
      pauseReasonsRef.current.size > 0
    ) {
      return;
    }

    const remaining = Math.max(remainingMsRef.current, 0);

    setProgressActive(false);

    requestAnimationFrame(() => {
      setProgressActive(true);
    });

    startDismissTimer(remaining);
  }

  // A tap also enters the panel, and may never leave it: only a pointer that
  // hovers pauses the timer.
  function handlePanelPointerEnter(event: PointerEvent<HTMLDivElement>) {
    rootInheritedAttrs.onPointerEnter?.(event);

    if (event.pointerType !== "touch") {
      pauseDismissTimer("hover");
    }
  }

  function handlePanelPointerLeave(event: PointerEvent<HTMLDivElement>) {
    rootInheritedAttrs.onPointerLeave?.(event);

    if (event.pointerType !== "touch") {
      resumeDismissTimer("hover");
    }
  }

  function handlePanelFocus(event: FocusEvent<HTMLDivElement>) {
    rootInheritedAttrs.onFocus?.(event);
    pauseDismissTimer("focus");
  }

  function handlePanelBlur(event: FocusEvent<HTMLDivElement>) {
    rootInheritedAttrs.onBlur?.(event);

    if (!event.currentTarget.contains(event.relatedTarget)) {
      resumeDismissTimer("focus");
    }
  }

  function handlePanelTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (!pendingLeaveRef.current || !rendered || transitionState !== "closed") {
      return;
    }

    if (event.target !== event.currentTarget) {
      return;
    }

    if (event.propertyName === "none" || event.elapsedTime === 0) {
      return;
    }

    finishLeave();
  }

  useLayoutEffect(() => {
    if (show) {
      setRendered(true);
      scheduleOpen();

      return;
    }

    if (!rendered) {
      return;
    }

    startLeave();
  }, [show]);

  useEffect(() => {
    return () => {
      if (leaveFallbackTimeoutRef.current !== null) {
        clearTimeout(leaveFallbackTimeoutRef.current);
        leaveFallbackTimeoutRef.current = null;
      }

      enterPaintCancelRef.current?.();
    };
  }, []);

  // Before the timer effect, so a snackbar opened in a hidden tab starts paused.
  useEffect(() => {
    if (!show || !rendered || durationMs <= 0) {
      return;
    }

    function syncVisibility() {
      if (document.hidden) {
        pauseDismissTimer("hidden");

        return;
      }

      resumeDismissTimer("hidden");
    }

    if (document.hidden) {
      pauseReasonsRef.current.add("hidden");
    }

    document.addEventListener("visibilitychange", syncVisibility);

    return () => {
      pauseReasonsRef.current.delete("hidden");
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, [show, rendered, durationMs]);

  // Before the timer effect, so a snackbar opened in an expanded stack starts
  // paused. It runs on reopen too, since a finished leave clears every reason.
  useEffect(() => {
    if (merged.stackState === "expanded") {
      pauseDismissTimer("stack");

      return;
    }

    resumeDismissTimer("stack");
  }, [show, rendered, merged.stackState]);

  useEffect(() => {
    if (!show || !rendered || durationMs <= 0) {
      clearDismissTimer();

      return;
    }

    startDismissTimer(durationMs);

    return clearDismissTimer;
  }, [show, rendered, durationMs, merged.timerKey]);

  // The scale follows the timer, so a bar shown while paused keeps what is left.
  useEffect(() => {
    setProgressActive(false);

    if (!showProgress) {
      return;
    }

    return requestAfterNextPaint(() => {
      setProgressActive(true);
    });
  }, [durationMs, showProgress, merged.timerKey]);

  // `swipes` creates the gesture again after a swipe that left the snackbar
  // open (reopened at once, or a parent that ignored the close), which puts
  // the styles of the panel back.
  useEffect(() => {
    const panel = panelRef.current;

    if (!show || !rendered || !swipeEnabled || !panel) {
      return;
    }

    const gesture = createSwipeGesture(panel, {
      axis: "x",
      exit: true,
      fade: true,
      onSwipe: () => {
        latestRequestCloseRef.current();
        setSwipes((count) => {
          return count + 1;
        });
      },
    });

    return gesture.destroy;
  }, [show, swipes, rendered, swipeEnabled]);

  // A button removed by an update takes the focus with it without a blur event.
  useEffect(() => {
    if (
      pauseReasonsRef.current.has("focus") &&
      !panelRef.current?.contains(document.activeElement)
    ) {
      resumeDismissTimer("focus");
    }
  });

  useLayoutEffect(() => {
    if (!isPortaled || !rendered) {
      return;
    }

    const handle = pushLayerStack({
      id: stackId,
      lockScroll: false,
      container: panelRef.current ?? undefined,
      order: stackOrderRef.current ?? undefined,
      onEscape: () => {
        latestRequestCloseRef.current();
      },
    });

    stackHandleRef.current = handle;
    layerStackIdRef.current = handle.id;
    handle.setContainer(panelRef.current);
    setStackZIndex(handle.zIndex);

    return () => {
      handle.release();
      stackHandleRef.current = null;
      layerStackIdRef.current = "";
      setStackZIndex(LAYER_STACK_BASE_Z_INDEX);
    };
  }, [stackId, rendered, isPortaled]);

  useEffect(() => {
    if (!rendered || !isPortaled) {
      return;
    }

    function syncZIndex() {
      const snapshot = getLayerStackEntry(layerStackIdRef.current);

      if (!snapshot) {
        return;
      }

      setStackZIndex((previous) => {
        return previous === snapshot.zIndex ? previous : snapshot.zIndex;
      });
    }

    syncZIndex();

    return subscribeLayerStack(syncZIndex);
  }, [rendered, isPortaled]);

  const portalBind = derived(() => {
    return mergePartBind(
      customProps?.portal,
      {},
      {
        "data-snackbar-layer": true,
        style: {
          zIndex: stackZIndex,
        },
        className: cn({
          "fixed inset-0 flex pointer-events-none px-4 py-6 sm:p-5 sm:pt-4": true,
          [positionClass ?? ""]: true,
          [get(mergedClasses, "portal") ?? ""]: true,
        }),
      },
    );
  });

  const panelBind = derived(() => {
    return mergePartBind(
      customProps?.root,
      {
        ...rootInheritedAttrs,
        ref: panelRef,
        onBlur: handlePanelBlur,
        onFocus: handlePanelFocus,
        "data-snackbar-part": "panel",
        "data-state": transitionState,
        onPointerEnter: handlePanelPointerEnter,
        onPointerLeave: handlePanelPointerLeave,
        onTransitionEnd: handlePanelTransitionEnd,
        "aria-busy": merged.loading ? true : undefined,
        role: rootInheritedAttrs.role ?? liveRegion.role,
        "aria-live": rootInheritedAttrs["aria-live"] ?? liveRegion["aria-live"],
      },
      cn({
        "relative w-full max-w-sm overflow-hidden pointer-events-auto": true,
        "bg-white border border-dark-200 shadow-lg shadow-black/5": true,
        "dark:bg-dark-800 dark:border-dark-700": true,
        "touch-pan-y": swipeEnabled,
        [get(roundedClass, "base") ?? ""]: true,
        [panelTransitionClass]: transitionEnabled,
        [get(mergedClasses, "root") ?? ""]: true,
      }),
    );
  });

  const iconBind = derived(() => {
    return mergePartBind(
      customProps?.icon,
      {},
      cn({
        "w-6 h-6 shrink-0": true,
        [get(colorClass, "iconColor") ?? ""]: true,
        [get(mergedClasses, "icon") ?? ""]: true,
      }),
    );
  });

  const titleBind = derived(() => {
    return mergePartBind(
      customProps?.title,
      {},
      cn({
        "font-medium": true,
        [get(colorClass, "titleColor") ?? ""]: true,
        [get(mergedClasses, "title") ?? ""]: true,
      }),
    );
  });

  const descriptionBind = derived(() => {
    return mergePartBind(
      customProps?.description,
      {},
      cn({
        "mt-1 font-normal text-dark-500 dark:text-dark-400": true,
        [get(mergedClasses, "description") ?? ""]: true,
      }),
    );
  });

  const progressBind = derived(() => {
    return mergePartBind(
      customProps?.progress,
      {},
      {
        className: cn({
          "absolute bottom-0 left-0 h-0.5 w-full rounded-full": true,
          [get(colorClass, "progressColor") ?? ""]: true,
          [get(mergedClasses, "progress") ?? ""]: true,
        }),
        style: showProgress
          ? {
              transformOrigin: "left center",
              transform: `scaleX(${progressActive && !timerPaused ? 0 : progressScale})`,
              transition:
                progressActive && !timerPaused
                  ? `transform ${progressTransitionMsRef.current}ms linear`
                  : "none",
            }
          : undefined,
      },
    );
  });

  function contentBind(hasRight: boolean) {
    return mergePartBind(
      customProps?.content,
      {},
      cn({
        "w-0 flex-1 flex flex-col justify-center": hasRight,
        [get(paddingClass, "content") ?? ""]: true,
        [get(mergedClasses, "content") ?? ""]: true,
      }),
    );
  }

  return {
    merged,
    stackId,
    rendered,
    iconBind,
    panelBind,
    titleBind,
    isPortaled,
    portalBind,
    contentBind,
    showProgress,
    progressBind,
    requestClose,
    resolvedIcon,
    descriptionBind,
    slots: derived(() => {
      return props.slots;
    }),
    children: derived(() => {
      return props.children;
    }),
  };
}
