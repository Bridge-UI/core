// ** External Imports
import { isNil, takeRight } from "es-toolkit/compat";
import { useCallback, useMemo } from "react";

// ** Core Imports
import {
  createLayerId,
  createOpenLayerEntry,
  dismissLayers,
  getLayerIdsOverMax,
  getVisibleLayerIds,
  isLayerMounted,
  removeLayer,
  syncLayerShow,
  updateLayerMerged,
  type LayerId,
} from "@bridge-ui/core/Layer";

// ** Local Imports
import type {
  BridgeSnackbarController,
  BridgeSnackbarEntry,
  BridgeSnackbarOpenOptions,
  BridgeSnackbarUpdateOptions,
} from "@/Actions/Snackbar/bridgeSnackbar.types";
import { useLayerEntries } from "@/Actions/useLayerEntries";

function toEntry(
  id: LayerId,
  options: BridgeSnackbarOpenOptions,
): BridgeSnackbarEntry {
  const { onClose, onClosed, ...props } = options;

  return createOpenLayerEntry<BridgeSnackbarEntry>(id, {
    props,
    onClose,
    onClosed,
  });
}

export type BridgeSnackbarControllerOptions = {
  /**
   * Maximum number of visible snackbars. When exceeded, the oldest closes before opening the new one.
   */
  max?: number;

  /**
   * Default auto-dismiss delay (ms) for `open()`. `false` keeps snackbars open until dismissed.
   * Per-call `duration` overrides this.
   *
   * @default 5000
   */
  timeout?: false | number;
};

function resolveOpenOptions(
  openOptions: BridgeSnackbarOpenOptions,
  timeout: false | number | undefined,
): BridgeSnackbarOpenOptions {
  if (!isNil(openOptions.duration)) {
    return openOptions;
  }

  if (isNil(timeout)) {
    return openOptions;
  }

  return { ...openOptions, duration: timeout };
}

export function useBridgeSnackbarController(
  options: BridgeSnackbarControllerOptions = {},
): BridgeSnackbarController {
  const { max, timeout = 5000 } = options;

  const { store, entries } = useLayerEntries<BridgeSnackbarEntry>();

  const open = useCallback(
    (openOptions: BridgeSnackbarOpenOptions): LayerId => {
      const id = createLayerId();

      dismissLayers(store, getLayerIdsOverMax(store.get(), max));

      store.set([
        ...store.get(),
        toEntry(id, resolveOpenOptions(openOptions, timeout)),
      ]);

      return id;
    },
    [max, store, timeout],
  );

  const close = useCallback(
    (id: LayerId) => {
      dismissLayers(store, [id]);
    },
    [store],
  );

  const closeTop = useCallback(() => {
    dismissLayers(store, takeRight(getVisibleLayerIds(store.get())));
  }, [store]);

  const closeAll = useCallback(() => {
    dismissLayers(store, getVisibleLayerIds(store.get()));
  }, [store]);

  const isOpen = useCallback(
    (id: LayerId) => {
      return isLayerMounted(store.get(), id);
    },
    [store],
  );

  const removeEntry = useCallback(
    (id: LayerId) => {
      store.set(removeLayer(store.get(), id));
    },
    [store],
  );

  const update = useCallback(
    (id: LayerId, options: BridgeSnackbarUpdateOptions) => {
      store.set(updateLayerMerged(store.get(), id, options, ["props"]));
    },
    [store],
  );

  const syncShow = useCallback(
    (id: LayerId, show: boolean) => {
      store.set(syncLayerShow(store.get(), id, show));
    },
    [store],
  );

  return useMemo(() => {
    return {
      open,
      close,
      isOpen,
      update,
      entries,
      closeTop,
      closeAll,
      syncShow,
      removeEntry,
    };
  }, [
    open,
    close,
    isOpen,
    update,
    entries,
    closeAll,
    closeTop,
    syncShow,
    removeEntry,
  ]);
}
