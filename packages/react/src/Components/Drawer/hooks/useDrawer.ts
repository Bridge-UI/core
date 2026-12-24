// ** External Imports
import { get, omit } from "es-toolkit/compat";
import { useMemo, type CSSProperties } from "react";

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
import { useModalBase } from "@/Components/Modal/hooks/useModalBase";
import {
  derived,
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
   * Whether the drawer is visible.
   *
   * @default false
   */
  show?: boolean;

  /**
   * Pre-assigned stack id (BridgeDrawerHost). When omitted, the stack generates a UUID.
   */
  stackId?: string;
};

export function useDrawer(
  props: DrawerProps,
  libDefaults: DrawerLibDefaults,
  options: DrawerOptions = {},
) {
  const { onClose, stackId, onShowChange, show = false } = options;

  const { componentProps, inheritedAttrs } = splitComponentProps<
    DrawerProps,
    typeof drawerBridgeKeys
  >({
    props,
    bridgeKeys: drawerBridgeKeys,
  });

  const { merged, entry: bridgeDrawer } = useBridgeUIComponent<
    DrawerMerged,
    "Drawer"
  >({
    libDefaults,
    props: componentProps,
    componentName: "Drawer",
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
    entry: bridgeDrawer,
    props: componentProps,
  });

  const effectiveTransition = useMemo((): keyof DrawerTransition => {
    return resolveEffectiveDrawerTransition(merged.transition ?? "none");
  }, [merged.transition]);

  const transitionEnabled = derived(() => {
    return hasDrawerTransition(effectiveTransition);
  });

  const scrollMode = derived(() => {
    return merged.scroll ?? "paper";
  });

  const placementClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      placementProps,
      bridgeDrawer?.tokens?.placement,
    );

    return get(classes, merged.placement);
  }, [merged.placement, bridgeDrawer?.tokens?.placement]);

  const placementPanelClass = derived(() => {
    return get(placementPanelProps, merged.placement);
  });

  const blurClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      blurProps,
      bridgeDrawer?.tokens?.blur,
    );

    return get(classes, merged.blur);
  }, [merged.blur, bridgeDrawer?.tokens?.blur]);

  const sizeClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      sizeProps,
      bridgeDrawer?.tokens?.size,
    );

    const sizeItem = get(classes, merged.size);

    const axis =
      merged.placement === "left" || merged.placement === "right"
        ? "horizontal"
        : "vertical";

    return get(sizeItem, axis);
  }, [merged.size, merged.placement, bridgeDrawer?.tokens?.size]);

  const stackEffectClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      stackEffectProps,
      bridgeDrawer?.tokens?.stackEffect,
    );

    return get(classes, merged.stackEffect);
  }, [merged.stackEffect, bridgeDrawer?.tokens?.stackEffect]);

  const hasStackEffect = derived(() => {
    return Boolean(merged.stackEffect) && merged.stackEffect !== "dim";
  });

  const stackEffectSide = derived((): StackEffectSide => {
    const placement = merged.placement as string;

    if (["top", "left", "right", "bottom"].includes(placement)) {
      return placement as StackEffectSide;
    }

    return "center";
  });

  const panelTransitionClass = derived(() => {
    return getDrawerPanelTransitionClass(effectiveTransition, merged.placement);
  });

  const overlayTransitionClass = derived(() => {
    return getDrawerOverlayTransitionClass(effectiveTransition);
  });

  const swipeDirection = derived(() => {
    if (merged.swipeToClose !== true) {
      return null;
    }

    return getDrawerSwipeDirection(merged.placement);
  });

  const {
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
  } = useModalBase({
    show,
    onClose,
    stackId,
    onShowChange,
    swipeDirection,
    transitionEnabled,
    partDataKey: "drawerPart",
    autoFocus: merged.autoFocus,
    persistent: merged.persistent,
    beforeClose: merged.beforeClose,
    stackEffect: merged.stackEffect,
    keepMounted: merged.keepMounted,
    closeOnEscape: merged.closeOnEscape,
    closeOnOverlay: merged.closeOnOverlay,
    leaveFallbackMs: DRAWER_LEAVE_FALLBACK_MS,
    disableScrollLock: merged.disableScrollLock,
    disableEnforceFocus: merged.disableEnforceFocus,
    disableRestoreFocus: merged.disableRestoreFocus,
    transitionLayers: countDrawerTransitionLayers(effectiveTransition, {
      hideBackdrop: merged.hideBackdrop,
    }),
  });

  const rootBind = derived(() => {
    return mergePartBind(customProps?.root, rootInheritedAttrs, {
      ref: rootRef,
      onTransitionEnd: handleShellTransitionEnd,
      style: {
        zIndex: stackZIndex,
      },
      "aria-hidden": isHiddenWhileMounted ? true : undefined,
      className: cn({
        "fixed inset-0": true,
        "overflow-y-auto": scrollMode === "body",
        "overflow-hidden": scrollMode === "paper",
        "invisible pointer-events-none": isHiddenWhileMounted,
        [get(mergedClasses, "root") ?? ""]: true,
      }),
    });
  });

  const overlayBind = derived(() => {
    return mergePartBind(
      customProps?.overlay,
      {},
      {
        "data-drawer-part": "overlay",
        "data-state": transitionState,
        className: cn({
          "fixed inset-0 bg-black/50": true,
          [blurClass ?? ""]: true,
          [STACK_EFFECT_COVER_OVERLAY_CLASS]: panelPosition.coversEffect,
          [overlayTransitionClass]: transitionEnabled,
          [get(mergedClasses, "overlay") ?? ""]: true,
        }),
      },
    );
  });

  const wrapperBind = derived(() => {
    return mergePartBind(
      customProps?.wrapper,
      {},
      {
        style: getStackEffectStyle(
          panelPosition.depth,
          stackEffectSide,
        ) as CSSProperties,
        className: cn({
          "flex min-h-full w-full transform p-0": true,
          [placementClass ?? ""]: true,
          [STACK_EFFECT_TRANSITION_CLASS]: hasStackEffect,
          [stackEffectClass ?? ""]: panelPosition.depth > 0,
          [get(mergedClasses, "wrapper") ?? ""]: true,
        }),
      },
    );
  });

  const panelBind = derived(() => {
    return mergePartBind(
      customProps?.panel,
      {
        ref: panelRef,
        role: "dialog",
        "aria-modal": true,
        "aria-label": merged.ariaLabel,
        "aria-labelledby": merged.ariaLabelledBy,
        "aria-describedby": merged.ariaDescribedBy,
      },
      {
        "data-drawer-part": "panel",
        "data-state": transitionState,
        className: cn({
          "relative rounded-none": true,
          "touch-pan-y": swipeDirection?.axis === "x",
          [sizeClass ?? ""]: true,
          [placementPanelClass ?? ""]: true,
          "overflow-y-auto bridge-scroll-fade-y bridge-hide-scrollbar":
            scrollMode === "paper",
          [panelTransitionClass]: transitionEnabled,
          [get(mergedClasses, "panel") ?? ""]: true,
        }),
      },
    );
  });

  return {
    merged,
    mounted,
    rootBind,
    panelBind,
    overlayBind,
    wrapperBind,
    closeContext,
    handleOverlayClick,
    handleWrapperClick,
  };
}
