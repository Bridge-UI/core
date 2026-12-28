// ** External Imports
import { get, isNil, isNull, isObject, omit } from "es-toolkit/compat";
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onUpdated,
  ref,
  toValue,
  useAttrs,
  watch,
  type ComponentPublicInstance,
  type Ref,
} from "vue";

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
  hasDocument,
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
  callListener,
  mergePartBind,
  resolveVnodeRefElement,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const snackbarBridgeKeys = [
  "img",
  "icon",
  "color",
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
  show?: boolean | Ref<boolean>;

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
  const attrs = useAttrs();

  const swipes = ref(0);
  const rendered = ref(false);
  const layerStackId = ref("");
  const progressScale = ref(1);
  const remainingMsRef = ref(0);
  const timerPaused = ref(false);
  const pendingLeave = ref(false);
  const timerStartedAtRef = ref(0);
  const progressActive = ref(false);
  const progressTransitionMsRef = ref(0);
  const panelRef = ref<null | HTMLElement>(null);
  const stackZIndex = ref(LAYER_STACK_BASE_Z_INDEX);
  const transitionState = ref<"open" | "closed">("closed");
  const timerRef = ref<null | ReturnType<typeof setTimeout>>(null);

  let stackOrder: null | number = null;
  let stackHandle: null | LayerStackHandle = null;
  let enterPaintCancel: null | (() => void) = null;
  let unsubscribeLayerStack: null | (() => void) = null;
  let leaveFallbackTimeout: null | ReturnType<typeof setTimeout> = null;

  /**
   * What keeps the dismiss timer paused right now.
   */
  const pauseReasons = new Set<SnackbarPauseReason>();

  const split = computed(() => {
    return splitComponentProps<SnackbarProps, typeof snackbarBridgeKeys>({
      props: { ...attrs, ...props },
      bridgeKeys: snackbarBridgeKeys,
    });
  });

  const { merged, entry: bridgeSnackbar } = useBridgeUIComponent<
    SnackbarMerged,
    "Snackbar"
  >({
    libDefaults,
    componentName: "Snackbar",
    props: () => split.value.componentProps,
  });

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const rootInheritedAttrs = computed(() => {
    return omit(split.value.inheritedAttrs, ["onShowChange"]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses({
    entry: bridgeSnackbar,
    props: () => split.value.componentProps,
  });

  const show = computed(() => {
    if (!isNil(options.show)) {
      return toValue(options.show);
    }

    return false;
  });

  const effectiveTransition = computed((): keyof SnackbarTransition => {
    const value = merged.value.transition ?? "none";
    const token = value in snackbarTransitionProps ? value : "none";

    return resolveEffectiveSnackbarTransition(token);
  });

  const transitionEnabled = computed(() => {
    return hasSnackbarTransition(effectiveTransition.value);
  });

  const panelTransitionClass = computed(() => {
    return getSnackbarTransitionClass(effectiveTransition.value);
  });

  const colorClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      snackbarColorProps,
      bridgeSnackbar.value?.tokens?.color,
    );

    return get(classes, merged.value.color);
  });

  const paddingClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      snackbarPaddingProps,
      bridgeSnackbar.value?.tokens?.padding,
    );

    return get(classes, merged.value.padding);
  });

  const roundedClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      snackbarRoundedProps,
      bridgeSnackbar.value?.tokens?.rounded,
    );

    return get(classes, merged.value.rounded);
  });

  const resolvedIcon = computed(() => {
    if (isNull(merged.value.icon)) {
      return null;
    }

    if (merged.value.icon) {
      return merged.value.icon;
    }

    const themeIcon = get(colorClass.value, "icon") as undefined | IconSource;

    return themeIcon ?? get(snackbarDefaultIcons, merged.value.color);
  });

  const liveRegion = computed(() => {
    return getSnackbarLiveRegion(merged.value.color);
  });

  const durationMs = computed(() => {
    return merged.value.duration === false ? 0 : (merged.value.duration ?? 0);
  });

  const showProgress = computed(() => {
    return (
      show.value &&
      rendered.value &&
      durationMs.value > 0 &&
      merged.value.progressbar !== false
    );
  });

  const isPortaled = computed(() => {
    return merged.value.teleportTo !== false;
  });

  const swipeEnabled = computed(() => {
    return merged.value.swipeToClose !== false;
  });

  const positionClass = computed(() => {
    if (!isPortaled.value) {
      return "";
    }

    const classes = mergeBridgeUILayeredClasses(
      snackbarPositionProps,
      bridgeSnackbar.value?.tokens?.position,
    );

    return get(classes, merged.value.position ?? "bottom-center");
  });

  function clearDismissTimer() {
    if (timerRef.value) {
      clearTimeout(timerRef.value);
      timerRef.value = null;
    }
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

  function setShow(next: boolean) {
    if (!next) {
      options.onClose?.();
    }

    if (isObject(options.show) && "value" in options.show) {
      options.show.value = next;
    }

    options.onShowChange?.(next);
  }

  function finishLeave() {
    if (!pendingLeave.value) {
      return;
    }

    pendingLeave.value = false;
    transitionState.value = "closed";
    clearDismissTimer();
    pauseReasons.clear();
    clearLeaveFallback();

    if (show.value) {
      setShow(false);
    } else {
      options.onLeaveComplete?.();
    }

    rendered.value = false;
  }

  function startLeave() {
    cancelEnterPaint();
    clearDismissTimer();
    pendingLeave.value = true;

    if (!transitionEnabled.value) {
      finishLeave();

      return;
    }

    transitionState.value = "closed";
    clearLeaveFallback();
    leaveFallbackTimeout = setTimeout(() => {
      leaveFallbackTimeout = null;
      finishLeave();
    }, SNACKBAR_LEAVE_FALLBACK_MS);
  }

  function scheduleOpen() {
    pendingLeave.value = false;
    clearLeaveFallback();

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

  function requestClose() {
    if (!show.value) {
      return;
    }

    setShow(false);
  }

  function startDismissTimer(ms: number) {
    clearDismissTimer();
    remainingMsRef.value = ms;
    progressTransitionMsRef.value = ms;
    progressScale.value = durationMs.value > 0 ? ms / durationMs.value : 1;

    if (pauseReasons.size > 0) {
      timerPaused.value = true;

      return;
    }

    timerPaused.value = false;
    timerStartedAtRef.value = Date.now();

    timerRef.value = setTimeout(() => {
      requestClose();
    }, ms);
  }

  function pauseDismissTimer(reason: SnackbarPauseReason) {
    pauseReasons.add(reason);

    if (!timerRef.value || durationMs.value <= 0) {
      return;
    }

    clearDismissTimer();
    remainingMsRef.value -= Date.now() - timerStartedAtRef.value;
    progressScale.value = Math.max(remainingMsRef.value / durationMs.value, 0);
    progressActive.value = false;
    timerPaused.value = true;
  }

  function resumeDismissTimer(reason: SnackbarPauseReason) {
    if (!pauseReasons.delete(reason)) {
      return;
    }

    if (
      !show.value ||
      timerRef.value ||
      pauseReasons.size > 0 ||
      durationMs.value <= 0
    ) {
      return;
    }

    const remaining = Math.max(remainingMsRef.value, 0);

    progressActive.value = false;

    requestAnimationFrame(() => {
      progressActive.value = true;
    });

    startDismissTimer(remaining);
  }

  // A tap also enters the panel, and may never leave it: only a pointer that
  // hovers pauses the timer.
  function handlePanelPointerEnter(event: PointerEvent) {
    callListener(rootInheritedAttrs.value.onPointerenter, event);

    if (event.pointerType !== "touch") {
      pauseDismissTimer("hover");
    }
  }

  function handlePanelPointerLeave(event: PointerEvent) {
    callListener(rootInheritedAttrs.value.onPointerleave, event);

    if (event.pointerType !== "touch") {
      resumeDismissTimer("hover");
    }
  }

  function handlePanelFocusIn(event: FocusEvent) {
    callListener(rootInheritedAttrs.value.onFocusin, event);
    pauseDismissTimer("focus");
  }

  function handlePanelFocusOut(event: FocusEvent) {
    callListener(rootInheritedAttrs.value.onFocusout, event);

    if (!panelRef.value?.contains(event.relatedTarget as Node | null)) {
      resumeDismissTimer("focus");
    }
  }

  function handlePanelTransitionEnd(event: TransitionEvent) {
    if (
      !pendingLeave.value ||
      !rendered.value ||
      transitionState.value !== "closed"
    ) {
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

  watch(
    show,
    (next) => {
      if (next) {
        rendered.value = true;
        scheduleOpen();

        return;
      }

      if (!rendered.value) {
        return;
      }

      startLeave();
    },
    { immediate: true },
  );

  // Before the timer watcher, so a snackbar opened in a hidden tab starts paused.
  watch(
    [show, rendered, durationMs],
    ([visible, mounted, duration], _previous, onCleanup) => {
      if (!visible || !mounted || duration <= 0 || !hasDocument()) {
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
        pauseReasons.add("hidden");
      }

      document.addEventListener("visibilitychange", syncVisibility);

      onCleanup(() => {
        pauseReasons.delete("hidden");
        document.removeEventListener("visibilitychange", syncVisibility);
      });
    },
    { immediate: true },
  );

  // Before the timer watcher, so a snackbar opened in an expanded stack starts
  // paused. It runs on reopen too, since a finished leave clears every reason.
  watch(
    [() => merged.value.stackState, show, rendered],
    ([stackState]) => {
      if (stackState === "expanded") {
        pauseDismissTimer("stack");

        return;
      }

      resumeDismissTimer("stack");
    },
    { immediate: true },
  );

  watch(
    [show, rendered, durationMs, () => merged.value.timerKey],
    ([visible, mounted, duration]) => {
      if (!visible || !mounted || duration <= 0) {
        clearDismissTimer();

        return;
      }

      startDismissTimer(duration);
    },
    { immediate: true },
  );

  // The scale follows the timer, so a bar shown while paused keeps what is left.
  watch(
    [durationMs, showProgress, () => merged.value.timerKey],
    ([, visible], _previous, onCleanup) => {
      progressActive.value = false;

      if (!visible) {
        return;
      }

      onCleanup(
        requestAfterNextPaint(() => {
          progressActive.value = true;
        }),
      );
    },
    { immediate: true },
  );

  function syncZIndex() {
    const snapshot = getLayerStackEntry(layerStackId.value);

    if (snapshot) {
      stackZIndex.value = snapshot.zIndex;
    }
  }

  function setPanelRef(element: null | Element | ComponentPublicInstance) {
    panelRef.value = resolveVnodeRefElement(element);
    stackHandle?.setContainer(panelRef.value);
  }

  watch(
    [rendered, isPortaled],
    ([isRendered, portaled]) => {
      if (!portaled) {
        return;
      }

      if (isRendered) {
        stackOrder = acquireLayerStackOrder();

        stackHandle = pushLayerStack({
          order: stackOrder,
          lockScroll: false,
          id: options.stackId,
          container: panelRef.value ?? undefined,
          onEscape: () => {
            requestClose();
          },
        });

        layerStackId.value = stackHandle.id;
        stackZIndex.value = stackHandle.zIndex;
        syncZIndex();
        unsubscribeLayerStack = subscribeLayerStack(syncZIndex);

        void nextTick(() => {
          stackHandle?.setContainer(panelRef.value);
        });
      } else {
        unsubscribeLayerStack?.();
        unsubscribeLayerStack = null;
        stackHandle?.release();
        stackHandle = null;
        stackOrder = null;
        layerStackId.value = "";
        stackZIndex.value = LAYER_STACK_BASE_Z_INDEX;
      }
    },
    { immediate: true },
  );

  // `swipes` creates the gesture again after a swipe that left the snackbar
  // open (reopened at once, or a parent that ignored the close), which puts
  // the styles of the panel back.
  watch(
    [show, rendered, swipeEnabled, panelRef, swipes],
    ([isShown, isRendered, enabled, panel], _previous, onCleanup) => {
      if (!isShown || !isRendered || !enabled || !panel) {
        return;
      }

      const gesture = createSwipeGesture(panel, {
        axis: "x",
        exit: true,
        fade: true,
        onSwipe: () => {
          requestClose();
          swipes.value += 1;
        },
      });

      onCleanup(gesture.destroy);
    },
    { flush: "post", immediate: true },
  );

  // A button removed by an update takes the focus with it without a focusout.
  onUpdated(() => {
    if (
      pauseReasons.has("focus") &&
      !panelRef.value?.contains(document.activeElement)
    ) {
      resumeDismissTimer("focus");
    }
  });

  onBeforeUnmount(() => {
    clearDismissTimer();
    clearLeaveFallback();
    cancelEnterPaint();
    unsubscribeLayerStack?.();
    unsubscribeLayerStack = null;
    stackHandle?.release();
    stackHandle = null;
  });

  const portalBind = computed(() => {
    return mergePartBind(
      customProps.value?.portal,
      {
        "data-snackbar-layer": true,
        style: {
          zIndex: stackZIndex.value,
        },
      },
      cn({
        "fixed inset-0 flex pointer-events-none px-4 py-6 sm:p-5 sm:pt-4": true,
        [positionClass.value ?? ""]: true,
        [get(mergedClasses.value, "portal") ?? ""]: true,
      }),
    );
  });

  const panelBind = computed(() => {
    return mergePartBind(
      customProps.value?.root,
      {
        ...rootInheritedAttrs.value,
        "data-snackbar-part": "panel",
        onFocusin: handlePanelFocusIn,
        onFocusout: handlePanelFocusOut,
        "data-state": transitionState.value,
        onPointerenter: handlePanelPointerEnter,
        onPointerleave: handlePanelPointerLeave,
        onTransitionend: handlePanelTransitionEnd,
        "aria-busy": merged.value.loading ? true : undefined,
        role: rootInheritedAttrs.value.role ?? liveRegion.value.role,
        "aria-live":
          rootInheritedAttrs.value["aria-live"] ??
          liveRegion.value["aria-live"],
      },
      cn({
        "relative w-full max-w-sm overflow-hidden pointer-events-auto": true,
        "bg-white border border-dark-200 shadow-lg shadow-black/5": true,
        "dark:bg-dark-800 dark:border-dark-700": true,
        "touch-pan-y": swipeEnabled.value,
        [get(roundedClass.value, "base") ?? ""]: true,
        [panelTransitionClass.value]: transitionEnabled.value,
        [get(mergedClasses.value, "root") ?? ""]: true,
      }),
    );
  });

  const iconBind = computed(() => {
    return mergePartBind(
      customProps.value?.icon,
      {},
      cn({
        "w-6 h-6 shrink-0": true,
        [get(colorClass.value, "iconColor") ?? ""]: true,
        [get(mergedClasses.value, "icon") ?? ""]: true,
      }),
    );
  });

  const titleBind = computed(() => {
    return mergePartBind(
      customProps.value?.title,
      {},
      cn({
        "font-medium": true,
        [get(colorClass.value, "titleColor") ?? ""]: true,
        [get(mergedClasses.value, "title") ?? ""]: true,
      }),
    );
  });

  const descriptionBind = computed(() => {
    return mergePartBind(
      customProps.value?.description,
      {},
      cn({
        "mt-1 font-normal text-dark-500 dark:text-dark-400": true,
        [get(mergedClasses.value, "description") ?? ""]: true,
      }),
    );
  });

  const progressBind = computed(() => {
    return mergePartBind(
      customProps.value?.progress,
      {},
      {
        class: cn({
          "absolute bottom-0 left-0 h-0.5 w-full rounded-full": true,
          [get(colorClass.value, "progressColor") ?? ""]: true,
          [get(mergedClasses.value, "progress") ?? ""]: true,
        }),
        style: showProgress.value
          ? {
              transformOrigin: "left center",
              transform: `scaleX(${progressActive.value && !timerPaused.value ? 0 : progressScale.value})`,
              transition:
                progressActive.value && !timerPaused.value
                  ? `transform ${progressTransitionMsRef.value}ms linear`
                  : "none",
            }
          : undefined,
      },
    );
  });

  function contentBind(hasRight: boolean) {
    return mergePartBind(
      customProps.value?.content,
      {},
      cn({
        "w-0 flex-1 flex flex-col justify-center": hasRight,
        [get(paddingClass.value, "content") ?? ""]: true,
        [get(mergedClasses.value, "content") ?? ""]: true,
      }),
    );
  }

  return {
    merged,
    iconBind,
    rendered,
    panelBind,
    titleBind,
    isPortaled,
    portalBind,
    contentBind,
    setPanelRef,
    showProgress,
    progressBind,
    requestClose,
    resolvedIcon,
    descriptionBind,
  };
}
