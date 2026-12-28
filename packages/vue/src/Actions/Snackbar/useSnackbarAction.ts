// ** External Imports
import { computed, inject } from "vue";

// ** Core Imports
import { getLayerCount } from "@bridge-ui/core/Layer";

// ** Local Imports
import { snackbarActionHosts } from "@/Actions/actionHostRegistry";
import type { BridgeSnackbarApi } from "@/Actions/Snackbar/bridgeSnackbar.types";
import { BRIDGE_SNACKBAR_INJECTION_KEY } from "@/Actions/Snackbar/bridgeSnackbarInjectionKey";

export class BridgeSnackbarHostMissingError extends Error {
  constructor() {
    super(
      "useSnackbarAction() requires <BridgeSnackbarHost /> in the app tree.",
    );

    this.name = "BridgeSnackbarHostMissingError";
  }
}

export function useSnackbarAction(): BridgeSnackbarApi {
  const api = snackbarActionHosts.resolve(
    inject(BRIDGE_SNACKBAR_INJECTION_KEY, null),
  );

  if (!api) {
    throw new BridgeSnackbarHostMissingError();
  }

  const stackSize = computed(() => {
    return getLayerCount(api.entries.value);
  });

  return {
    info: api.info,
    open: api.open,
    error: api.error,
    close: api.close,
    isOpen: api.isOpen,
    update: api.update,
    promise: api.promise,
    success: api.success,
    warning: api.warning,
    closeTop: api.closeTop,
    closeAll: api.closeAll,
    get stackSize() {
      return stackSize.value;
    },
  };
}
