// ** External Imports
import { get, omit } from "es-toolkit/compat";
import { useMemo, type CSSProperties } from "react";

// ** Core Imports
import {
  countModalTransitionLayers,
  getModalOverlayTransitionClass,
  getModalPanelTransitionClass,
  getModalSwipeDirection,
  getStackEffectStyle,
  hasModalTransition,
  MODAL_LEAVE_FALLBACK_MS,
  resolveEffectiveModalTransition,
  STACK_EFFECT_COVER_OVERLAY_CLASS,
  STACK_EFFECT_TRANSITION_CLASS,
} from "@bridge-ui/core/Layer";
import {
  modalAlignProps as alignProps,
  modalBlurProps as blurProps,
  modalSizeProps as sizeProps,
  modalStackEffectProps as stackEffectProps,
  type ModalTransition,
} from "@bridge-ui/core/Tokens";
import {
  cn,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import { useModalBase } from "@/Components/Modal/hooks/useModalBase";
import type { ModalOwnProps, ModalProps } from "@/Components/Modal/modal.types";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const modalBridgeKeys = [
  "blur",
  "size",
  "align",
  "scroll",
  "classes",
  "stackId",
  "ariaLabel",
  "autoFocus",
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
] as const satisfies readonly (keyof ModalOwnProps)[];

type ModalLibDefaults = LibDefaultsShape<
  ModalOwnProps,
  | "blur"
  | "size"
  | "align"
  | "scroll"
  | "autoFocus"
  | "teleportTo"
  | "transition"
  | "stackEffect"
  | "closeOnEscape"
  | "closeOnOverlay"
>;

type ModalMerged = MergeLibDefaults<ModalOwnProps, ModalLibDefaults>;

export type ModalOptions = {
  /**
   * Called when the modal requests to close.
   * Sugar for `onShowChange(false)`.
   */
  onClose?: () => void;

  /**
   * Called when `show` should change (controlled state).
   */
  onShowChange?: (show: boolean) => void;

  /**
   * Whether the modal is visible.
   *
   * @default false
   */
  show?: boolean;

  /**
   * Pre-assigned stack id (BridgeModalHost). When omitted, the stack generates a UUID.
   */
  stackId?: string;
};

export function useModal(
  props: ModalProps,
  libDefaults: ModalLibDefaults,
  options: ModalOptions = {},
) {
  const { onClose, stackId, onShowChange, show = false } = options;

  const { componentProps, inheritedAttrs } = splitComponentProps<
    ModalProps,
    typeof modalBridgeKeys
  >({
    props,
    bridgeKeys: modalBridgeKeys,
  });

  const { merged, entry: bridgeModal } = useBridgeUIComponent<
    ModalMerged,
    "Modal"
  >({
    libDefaults,
    props: componentProps,
    componentName: "Modal",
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
    entry: bridgeModal,
    props: componentProps,
  });

  const effectiveTransition = useMemo((): keyof ModalTransition => {
    return resolveEffectiveModalTransition(merged.transition ?? "none");
  }, [merged.transition]);

  const transitionEnabled = derived(() => {
    return hasModalTransition(effectiveTransition);
  });

  const scrollMode = derived(() => {
    return merged.scroll ?? "body";
  });

  const alignClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      alignProps,
      bridgeModal?.tokens?.align,
    );

    return get(classes, merged.align);
  }, [merged.align, bridgeModal?.tokens?.align]);

  const blurClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      blurProps,
      bridgeModal?.tokens?.blur,
    );

    return get(classes, merged.blur);
  }, [merged.blur, bridgeModal?.tokens?.blur]);

  const sizeClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      sizeProps,
      bridgeModal?.tokens?.size,
    );

    return get(classes, merged.size);
  }, [merged.size, bridgeModal?.tokens?.size]);

  const stackEffectClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      stackEffectProps,
      bridgeModal?.tokens?.stackEffect,
    );

    return get(classes, merged.stackEffect);
  }, [merged.stackEffect, bridgeModal?.tokens?.stackEffect]);

  const hasStackEffect = derived(() => {
    return Boolean(merged.stackEffect) && merged.stackEffect !== "dim";
  });

  const panelTransitionClass =
    getModalPanelTransitionClass(effectiveTransition);

  const overlayTransitionClass =
    getModalOverlayTransitionClass(effectiveTransition);

  const swipeDirection = derived(() => {
    if (merged.swipeToClose !== true) {
      return null;
    }

    return getModalSwipeDirection(merged.align);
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
    partDataKey: "modalPart",
    autoFocus: merged.autoFocus,
    persistent: merged.persistent,
    beforeClose: merged.beforeClose,
    stackEffect: merged.stackEffect,
    keepMounted: merged.keepMounted,
    closeOnEscape: merged.closeOnEscape,
    closeOnOverlay: merged.closeOnOverlay,
    leaveFallbackMs: MODAL_LEAVE_FALLBACK_MS,
    disableScrollLock: merged.disableScrollLock,
    disableEnforceFocus: merged.disableEnforceFocus,
    disableRestoreFocus: merged.disableRestoreFocus,
    transitionLayers: countModalTransitionLayers(effectiveTransition, {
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
        "data-modal-part": "overlay",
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
          "center",
        ) as CSSProperties,
        className: cn({
          "flex min-h-full w-full transform p-4": true,
          [alignClass ?? ""]: true,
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
        "data-modal-part": "panel",
        "data-state": transitionState,
        className: cn({
          "relative w-full": true,
          [sizeClass ?? ""]: true,
          "max-h-[calc(100dvh-2rem)] overflow-y-auto bridge-scroll-fade-y bridge-hide-scrollbar":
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
