// ** External Imports
import { takeRight } from "es-toolkit/compat";
import { useCallback, useMemo, useRef, useState } from "react";

// ** Core Imports
import {
  createDialogPrompts,
  createLayerId,
  createOpenLayerEntry,
  dismissLayers,
  getVisibleLayerIds,
  isLayerMounted,
  removeLayer,
  syncLayerShow,
  updateLayerMerged,
  type LayerId,
} from "@bridge-ui/core/Layer";

// ** Local Imports
import type {
  BridgeDialogConfirmOptions,
  BridgeDialogController,
  BridgeDialogEntry,
  BridgeDialogOpenOptions,
  BridgeDialogUpdateOptions,
} from "@/Actions/Dialog/bridgeDialog.types";
import { useLayerEntries } from "@/Actions/useLayerEntries";
import { useResolveMessage } from "@/Adapters/I18n/useI18nAdapter";

function toEntry(
  id: LayerId,
  options: BridgeDialogOpenOptions,
): BridgeDialogEntry {
  const { modal, onClose, onClosed, ...props } = options;

  return createOpenLayerEntry<BridgeDialogEntry>(id, {
    modal,
    props,
    onClose,
    onClosed,
  });
}

export function useBridgeDialogController(): BridgeDialogController {
  const { store, entries } = useLayerEntries<BridgeDialogEntry>();

  const resolveMessage = useResolveMessage();

  const resolveMessageRef = useRef(resolveMessage);

  resolveMessageRef.current = resolveMessage;

  const open = useCallback(
    (options: BridgeDialogOpenOptions): LayerId => {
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
    (id: LayerId, options: BridgeDialogUpdateOptions) => {
      store.set(
        updateLayerMerged(store.get(), id, options, ["props", "modal"]),
      );
    },
    [store],
  );

  // Created once: it keeps the pending prompts, settled when the host unmounts.
  const [prompts] = useState(() => {
    return createDialogPrompts<BridgeDialogConfirmOptions>(
      (options) => open(options as BridgeDialogOpenOptions),
      (message) => resolveMessageRef.current(message),
    );
  });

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
      alert: prompts.alert,
      confirm: prompts.confirm,
      settlePending: prompts.settlePending,
    };
  }, [
    open,
    close,
    isOpen,
    update,
    prompts,
    entries,
    closeTop,
    syncShow,
    removeEntry,
  ]);
}
