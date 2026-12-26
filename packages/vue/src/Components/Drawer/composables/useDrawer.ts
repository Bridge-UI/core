// ** External Imports
import { get } from "es-toolkit/compat";
import { computed, useAttrs, type Ref } from "vue";

// ** Core Imports
import {
  countDrawerTransitionLayers,
  DRAWER_LEAVE_FALLBACK_MS,
  getDrawerOverlayTransitionClass,
  getDrawerPanelTransitionClass,
  getDrawerSwipeDirection,
  getStackEffectStyle,
  hasDrawerTransition,
  resolveEffectiveDrawerTransition,
  STACK_EFFECT_COVER_OVERLAY_CLASS,
  STACK_EFFECT_TRANSITION_CLASS,
  type StackEffectSide,
} from "@bridge-ui/core/Layer";
import {
  drawerBlurProps as blurProps,
  drawerPlacementPanelProps as placementPanelProps,
  drawerPlacementProps as placementProps,
  drawerSizeProps as sizeProps,
  modalStackEffectProps as stackEffectProps,
  type DrawerTransition,
} from "@bridge-ui/core/Tokens";
import {
  cn,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  DrawerOwnProps,
  DrawerProps,
} from "@/Components/Drawer/drawer.types";
import { useModalBase } from "@/Components/Modal/composables/useModalBase";
import {
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const drawerBridgeKeys = [
  "blur",
  "size",
  "scroll",
  "classes",
  "stackId",
  "ariaLabel",
  "autoFocus",
  "placement",
  "persistent",
  "teleportTo",
  "transition",
  "beforeClose",
  "customProps",
  "keepMounted",
  "stackEffect",
  "hideBackdrop",
  "swipeToClose",
  "closeOnEscape",
  "ariaLabelledBy",
  "closeOnOverlay",
  "ariaDescribedBy",
  "disableScrollLock",
  "disableEnforceFocus",
  "disableRestoreFocus",
] as const satisfies readonly (keyof DrawerOwnProps)[];

type DrawerLibDefaults = LibDefaultsShape<
  DrawerOwnProps,
  | "blur"
  | "size"
  | "scroll"
  | "autoFocus"
  | "placement"
  | "teleportTo"
  | "transition"
  | "stackEffect"
  | "closeOnEscape"
  | "closeOnOverlay"
>;

type DrawerMerged = MergeLibDefaults<DrawerOwnProps, DrawerLibDefaults>;

export type DrawerOptions = {
  /**
   * Called when the drawer requests to close.
   * Sugar for `onShowChange(false)`.
   */
  onClose?: () => void;

  /**
   * Called when `show` should change (controlled state).
   */
  onShowChange?: (show: boolean) => void;

  /**
   * Whether the drawer is visible (`defineModel()` / `v-model`).
   *
   * @default false
   */
  show?: Ref<boolean>;

  /**
   * Pre-assigned stack id (BridgeDrawerHost). When omitted, the stack generates a UUID.
   */
  stackId?: string;
};

export function useDrawer(
  props: DrawerOwnProps,
  libDefaults: DrawerLibDefaults,
  options: DrawerOptions = {},
) {
  const attrs = useAttrs();

  const split = computed(() => {
    return splitComponentProps<DrawerProps, typeof drawerBridgeKeys>({
      bridgeKeys: drawerBridgeKeys,
      props: { ...attrs, ...props },
    });
  });

  const { merged, entry: bridgeDrawer } = useBridgeUIComponent<
    DrawerMerged,
    "Drawer"
  >({
    libDefaults,
    componentName: "Drawer",
    props: () => split.value.componentProps,
  });

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses({
    entry: bridgeDrawer,
    props: () => split.value.componentProps,
  });

  const effectiveTransition = computed((): keyof DrawerTransition => {
    return resolveEffectiveDrawerTransition(merged.value.transition ?? "none");
  });

  const transitionEnabled = computed(() => {
    return hasDrawerTransition(effectiveTransition.value);
  });

  const scrollMode = computed(() => {
    return merged.value.scroll ?? "paper";
  });

  const placement = computed(() => {
    return merged.value.placement ?? "left";
  });

  const sizeAxis = computed(() => {
    return placement.value === "left" || placement.value === "right"
      ? "horizontal"
      : "vertical";
  });

  const placementClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      placementProps,
      bridgeDrawer.value?.tokens?.placement,
    );

    return get(classes, placement.value);
  });

  const placementPanelClass = computed(() => {
    return get(placementPanelProps, placement.value);
  });

  const blurClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      blurProps,
      bridgeDrawer.value?.tokens?.blur,
    );

    return get(classes, merged.value.blur);
  });

  const sizeClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      sizeProps,
      bridgeDrawer.value?.tokens?.size,
    );

    return get(classes, [merged.value.size, sizeAxis.value]);
  });

  const overlayTransitionClass = computed(() => {
    return getDrawerOverlayTransitionClass(effectiveTransition.value);
  });

  const stackEffectClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      stackEffectProps,
      bridgeDrawer.value?.tokens?.stackEffect,
    );

    return get(classes, merged.value.stackEffect);
  });

  const hasStackEffect = computed(() => {
    return (
      Boolean(merged.value.stackEffect) && merged.value.stackEffect !== "dim"
    );
  });

  const stackEffectSide = computed((): StackEffectSide => {
    const placement = merged.value.placement as string;

    if (["top", "left", "right", "bottom"].includes(placement)) {
      return placement as StackEffectSide;
    }

    return "center";
  });

  const panelTransitionClass = computed(() => {
    return getDrawerPanelTransitionClass(
      effectiveTransition.value,
      placement.value,
    );
  });

  const swipeDirection = computed(() => {
    if (merged.value.swipeToClose !== true) {
      return null;
    }

    return getDrawerSwipeDirection(merged.value.placement);
  });

  const {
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
  } = useModalBase({
    config: merged,
    swipeDirection,
    transitionEnabled,
    show: options.show,
    stackId: options.stackId,
    onClose: options.onClose,
    partDataKey: "drawerPart",
    onShowChange: options.onShowChange,
    leaveFallbackMs: DRAWER_LEAVE_FALLBACK_MS,
    transitionLayers: () => {
      return countDrawerTransitionLayers(effectiveTransition.value, {
        hideBackdrop: merged.value.hideBackdrop,
      });
    },
  });

  const rootInheritedAttrs = computed(() => {
    return split.value.inheritedAttrs;
  });

  const rootBind = computed(() => {
    return mergePartBind(customProps.value?.root, rootInheritedAttrs.value, {
      onTransitionend: handleShellTransitionEnd,
      style: {
        zIndex: stackZIndex.value,
      },
      "aria-hidden": isHiddenWhileMounted.value ? true : undefined,
      class: cn({
        "fixed inset-0": true,
        "overflow-y-auto": scrollMode.value === "body",
        "overflow-hidden": scrollMode.value === "paper",
        "invisible pointer-events-none": isHiddenWhileMounted.value,
        [get(mergedClasses.value, "root") ?? ""]: true,
      }),
    });
  });

  const overlayBind = computed(() => {
    const bind = mergePartBind(
      customProps.value?.overlay,
      {},
      {
        "data-drawer-part": "overlay",
        "data-state": transitionState.value,
        class: cn({
          "fixed inset-0 bg-black/50": true,
          [blurClass.value ?? ""]: true,
          [STACK_EFFECT_COVER_OVERLAY_CLASS]: panelPosition.value.coversEffect,
          [overlayTransitionClass.value]: transitionEnabled.value,
          [get(mergedClasses.value, "overlay") ?? ""]: true,
        }),
      },
    );

    return {
      ...bind,
      onClick: (event: PointerEvent) => {
        customProps.value?.overlay?.onClick?.(event);
        handleOverlayClick();
      },
    };
  });

  const wrapperBind = computed(() => {
    const bind = mergePartBind(
      customProps.value?.wrapper,
      {},
      {
        style: getStackEffectStyle(
          panelPosition.value.depth,
          stackEffectSide.value,
        ),
        class: cn({
          "flex min-h-full w-full transform": true,
          [placementClass.value ?? ""]: true,
          [STACK_EFFECT_TRANSITION_CLASS]: hasStackEffect.value,
          [stackEffectClass.value ?? ""]: panelPosition.value.depth > 0,
          [get(mergedClasses.value, "wrapper") ?? ""]: true,
        }),
      },
    );

    return {
      ...bind,
      onClick: (event: PointerEvent) => {
        customProps.value?.wrapper?.onClick?.(event);
        handleWrapperClick(event);
      },
    };
  });

  const panelBind = computed(() => {
    return mergePartBind(
      customProps.value?.panel,
      {
        role: "dialog",
        "aria-modal": true,
        "aria-label": merged.value.ariaLabel,
        "aria-labelledby": merged.value.ariaLabelledBy,
        "aria-describedby": merged.value.ariaDescribedBy,
      },
      {
        "data-drawer-part": "panel",
        "data-state": transitionState.value,
        class: cn({
          "relative rounded-none": true,
          "touch-pan-y": swipeDirection.value?.axis === "x",
          [placementPanelClass.value ?? ""]: true,
          [sizeClass.value ?? ""]: true,
          "overflow-y-auto bridge-scroll-fade-y bridge-hide-scrollbar":
            scrollMode.value === "paper",
          [panelTransitionClass.value]: transitionEnabled.value,
          [get(mergedClasses.value, "panel") ?? ""]: true,
        }),
      },
    );
  });

  return {
    merged,
    mounted,
    rootBind,
    panelBind,
    setRootRef,
    overlayBind,
    wrapperBind,
    setPanelRef,
    layerStackId,
    handleOverlayClick,
    handleWrapperClick,
  };
}
