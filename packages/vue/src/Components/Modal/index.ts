// ** Exports
export { useModal } from "@/Components/Modal/composables/useModal";
export type { ModalOptions } from "@/Components/Modal/composables/useModal";
export { useModalClose } from "@/Components/Modal/composables/useModalClose";
export type {
  ModalAlignOverrides,
  ModalBlurOverrides,
  ModalClasses,
  ModalCustomProps,
  ModalEmits,
  ModalOwnProps,
  ModalProps,
  ModalSizeOverrides,
  ModalSlots,
  ModalStackEffectOverrides,
} from "@/Components/Modal/modal.types";
export { default as Modal } from "@/Components/Modal/Modal.vue";
export type { ModalCloseApi } from "@/Components/Modal/modalCloseInjectionKey";
export type {
  ModalBeforeClose,
  ModalBeforeCloseContext,
  ModalCloseReason,
} from "@bridge-ui/core/Layer";
