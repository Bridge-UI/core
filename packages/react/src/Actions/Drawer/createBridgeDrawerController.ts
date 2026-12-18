// ** External Imports
import { takeRight } from "es-toolkit/compat";
import { useCallback, useMemo } from "react";

// ** Core Imports
import {
  createLayerId,
  createOpenLayerEntry,
  dismissLayers,
  getVisibleLayerIds,
  isLayerMounted,
  removeLayer,
  syncLayerShow,
  updateLayer,
  type LayerId,
} from "@bridge-ui/core/Layer";

// ** Local Imports
import type {
  BridgeDrawerController,
  BridgeDrawerEntry,
  BridgeDrawerOpenOptions,
  BridgeDrawerUpdateOptions,
} from "@/Actions/Drawer/bridgeDrawer.types";
import { useLayerEntries } from "@/Actions/useLayerEntries";

function toEntry<TProps>(
  id: LayerId,
  options: BridgeDrawerOpenOptions<TProps>,
): BridgeDrawerEntry {
  return createOpenLayerEntry<BridgeDrawerEntry>(id, {
    drawer: options.drawer,
    onClose: options.onClose,
    onClosed: options.onClosed,
    props: options.props as undefined | Record<string, unknown>,
    component: options.component as BridgeDrawerEntry["component"],
  });
}

export function useBridgeDrawerController(): BridgeDrawerController {
  const { store, entries } = useLayerEntries<BridgeDrawerEntry>();

  const open = useCallback(
    <TProps>(options: BridgeDrawerOpenOptions<TProps>): LayerId => {
      const id = createLayerId();

      store.set([...store.get(), toEntry(id, options)]);

      return id;
    },
    [store],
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
    (id: LayerId, options: BridgeDrawerUpdateOptions) => {
      store.set(updateLayer(store.get(), id, options));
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
      syncShow,
      removeEntry,
    };
  }, [open, close, isOpen, update, entries, closeTop, syncShow, removeEntry]);
}
