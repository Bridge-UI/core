// ** External Imports
import { get } from "es-toolkit/compat";
import { computed, useAttrs, type Ref } from "vue";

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
import { useModalBase } from "@/Components/Modal/composables/useModalBase";
import type { ModalOwnProps, ModalProps } from "@/Components/Modal/modal.types";
import {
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
   * Whether the modal is visible (`defineModel()` / `v-model`).
   *
   * @default false
   */
  show?: Ref<boolean>;

  /**
   * Pre-assigned stack id (BridgeModalHost). When omitted, the stack generates a UUID.
   */
  stackId?: string;
};

export function useModal(
  props: ModalOwnProps,
  libDefaults: ModalLibDefaults,
  options: ModalOptions = {},
) {
  const attrs = useAttrs();

  const split = computed(() => {
    return splitComponentProps<ModalProps, typeof modalBridgeKeys>({
      bridgeKeys: modalBridgeKeys,
      props: { ...attrs, ...props },
    });
  });

  const { merged, entry: bridgeModal } = useBridgeUIComponent<
    ModalMerged,
    "Modal"
  >({
    libDefaults,
    componentName: "Modal",
    props: () => split.value.componentProps,
  });

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses({
    entry: bridgeModal,
    props: () => split.value.componentProps,
  });

  const effectiveTransition = computed((): keyof ModalTransition => {
    return resolveEffectiveModalTransition(merged.value.transition ?? "none");
  });

  const transitionEnabled = computed(() => {
    return hasModalTransition(effectiveTransition.value);
  });

  const scrollMode = computed(() => {
    return merged.value.scroll ?? "body";
  });

  const alignClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      alignProps,
      bridgeModal.value?.tokens?.align,
    );

    return get(classes, merged.value.align);
  });

  const blurClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      blurProps,
      bridgeModal.value?.tokens?.blur,
    );

    return get(classes, merged.value.blur);
  });

  const sizeClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      sizeProps,
      bridgeModal.value?.tokens?.size,
    );

    return get(classes, merged.value.size);
  });

  const overlayTransitionClass = computed(() => {
    return getModalOverlayTransitionClass(effectiveTransition.value);
  });

  const stackEffectClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      stackEffectProps,
      bridgeModal.value?.tokens?.stackEffect,
    );

    return get(classes, merged.value.stackEffect);
  });

  const hasStackEffect = computed(() => {
    return (
      Boolean(merged.value.stackEffect) && merged.value.stackEffect !== "dim"
    );
  });

  const panelTransitionClass = computed(() => {
    return getModalPanelTransitionClass(effectiveTransition.value);
  });

  const swipeDirection = computed(() => {
    if (merged.value.swipeToClose !== true) {
      return null;
    }

    return getModalSwipeDirection(merged.value.align);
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
    partDataKey: "modalPart",
    onClose: options.onClose,
    onShowChange: options.onShowChange,
    leaveFallbackMs: MODAL_LEAVE_FALLBACK_MS,
    transitionLayers: () => {
      return countModalTransitionLayers(effectiveTransition.value, {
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
        "data-modal-part": "overlay",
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
        style: getStackEffectStyle(panelPosition.value.depth, "center"),
        class: cn({
          "flex min-h-full w-full transform p-4": true,
          [alignClass.value ?? ""]: true,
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
        "data-modal-part": "panel",
        "data-state": transitionState.value,
        class: cn({
          "relative w-full": true,
          [sizeClass.value ?? ""]: true,
          "max-h-[calc(100dvh-2rem)] overflow-y-auto bridge-scroll-fade-y bridge-hide-scrollbar":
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
