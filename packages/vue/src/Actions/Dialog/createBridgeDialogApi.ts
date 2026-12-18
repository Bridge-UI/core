// ** External Imports
import { takeRight } from "es-toolkit/compat";
import { shallowRef } from "vue";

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
  type LayerEntriesStore,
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

/**
 * Creates the dialog controller of a `BridgeDialogHost`. `resolveMessage`
 * translates the default labels of `confirm()` and `alert()`.
 */
export function createBridgeDialogApi(
  resolveMessage?: (message: string) => string,
): BridgeDialogController {
  const entries = shallowRef<BridgeDialogEntry[]>([]);

  const store: LayerEntriesStore<BridgeDialogEntry> = {
    get: () => entries.value,
    set: (next) => {
      entries.value = next;
    },
  };

  function open(options: BridgeDialogOpenOptions): LayerId {
    const id = createLayerId();

    entries.value = [...entries.value, toEntry(id, options)];

    return id;
  }

  function close(id: LayerId) {
    dismissLayers(store, [id]);
  }

  function closeTop() {
    dismissLayers(store, takeRight(getVisibleLayerIds(entries.value)));
  }

  function isOpen(id: LayerId) {
    return isLayerMounted(entries.value, id);
  }

  function removeEntry(id: LayerId) {
    entries.value = removeLayer(entries.value, id);
  }

  function update(id: LayerId, options: BridgeDialogUpdateOptions) {
    entries.value = updateLayerMerged(entries.value, id, options, [
      "props",
      "modal",
    ]);
  }

  function syncShow(id: LayerId, show: boolean) {
    entries.value = syncLayerShow(entries.value, id, show);
  }

  const { alert, confirm, settlePending } =
    createDialogPrompts<BridgeDialogConfirmOptions>(
      (options) => open(options as BridgeDialogOpenOptions),
      resolveMessage,
    );

  return {
    open,
    close,
    alert,
    isOpen,
    update,
    entries,
    confirm,
    closeTop,
    syncShow,
    removeEntry,
    settlePending,
  };
}
