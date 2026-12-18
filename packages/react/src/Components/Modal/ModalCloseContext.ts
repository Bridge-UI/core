// ** External Imports
import { createContext } from "react";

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
export const ModalCloseContext = createContext<null | ModalCloseApi>(null);
