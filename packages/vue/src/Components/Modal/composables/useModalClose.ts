// ** External Imports
import { inject } from "vue";

// ** Local Imports
import {
  MODAL_CLOSE_INJECTION_KEY,
  type ModalCloseApi,
} from "@/Components/Modal/modalCloseInjectionKey";

const outsideModal: ModalCloseApi = {
  requestClose: () => {},
};

/**
 * Closes the nearest `Modal` or `Drawer` from its content, through its
 * `beforeClose`. Also works in components opened by `useModalAction()`.
 */
export function useModalClose(): ModalCloseApi {
  return inject(MODAL_CLOSE_INJECTION_KEY, outsideModal);
}
