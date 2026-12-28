// ** External Imports
import { useContext } from "react";

// ** Local Imports
import {
  ModalCloseContext,
  type ModalCloseApi,
} from "@/Components/Modal/ModalCloseContext";

const outsideModal: ModalCloseApi = {
  requestClose: () => {},
};

/**
 * Closes the nearest `Modal` or `Drawer` from its content, through its
 * `beforeClose`. Also works in components opened by `useModalAction()`.
 */
export function useModalClose(): ModalCloseApi {
  return useContext(ModalCloseContext) ?? outsideModal;
}
