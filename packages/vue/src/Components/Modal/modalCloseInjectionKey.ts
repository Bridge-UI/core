// ** External Imports
import type { InjectionKey } from "vue";

/**
 * What `useModalClose()` returns.
 */
export type ModalCloseApi = {
  /**
   * Asks the nearest `Modal` or `Drawer` to close, through its `beforeClose`,
   * with reason `"request"`. Outside of one, does nothing.
   */
  requestClose: () => void;
};

/**
 * Close request of the nearest `Modal` or `Drawer`.
 */
export const MODAL_CLOSE_INJECTION_KEY = Symbol(
  "bridge-modal-close",
) as InjectionKey<ModalCloseApi>;
