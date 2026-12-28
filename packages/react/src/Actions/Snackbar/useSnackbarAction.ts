// ** External Imports
import { useContext, useMemo, useRef } from "react";

// ** Core Imports
import { getLayerCount } from "@bridge-ui/core/Layer";

// ** Local Imports
import { snackbarActionHosts } from "@/Actions/actionHostRegistry";
import type {
  BridgeSnackbarApi,
  BridgeSnackbarPromiseStates,
} from "@/Actions/Snackbar/bridgeSnackbar.types";
import { BridgeSnackbarContext } from "@/Actions/Snackbar/BridgeSnackbarContext";

export class BridgeSnackbarHostMissingError extends Error {
  constructor() {
    super(
      "useSnackbarAction() requires <BridgeSnackbarHost /> in the app tree.",
    );

    this.name = "BridgeSnackbarHostMissingError";
  }
}

export function useSnackbarAction(): BridgeSnackbarApi {
  const api = snackbarActionHosts.resolve(useContext(BridgeSnackbarContext));

  const apiRef = useRef(api);

  apiRef.current = api;

  if (!api) {
    throw new BridgeSnackbarHostMissingError();
  }

  return useMemo((): BridgeSnackbarApi => {
    return {
      close: (id) => apiRef.current!.close(id),
      closeTop: () => apiRef.current!.closeTop(),
      closeAll: () => apiRef.current!.closeAll(),
      info: (...args) => apiRef.current!.info(...args),
      open: (...args) => apiRef.current!.open(...args),
      error: (...args) => apiRef.current!.error(...args),
      isOpen: (id) => apiRef.current?.isOpen(id) ?? false,
      success: (...args) => apiRef.current!.success(...args),
      warning: (...args) => apiRef.current!.warning(...args),
      update: (id, options) => apiRef.current!.update(id, options),
      get stackSize() {
        return getLayerCount(apiRef.current?.entries ?? []);
      },
      promise: <T>(task: Promise<T>, states: BridgeSnackbarPromiseStates<T>) =>
        apiRef.current!.promise(task, states),
    };
  }, []);
}
