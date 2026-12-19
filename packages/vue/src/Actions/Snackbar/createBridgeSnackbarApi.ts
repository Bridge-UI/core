// ** External Imports
import { isNil, takeRight } from "es-toolkit/compat";
import { shallowRef } from "vue";

// ** Core Imports
import {
  createLayerId,
  createOpenLayerEntry,
  createSnackbarShortcuts,
  dismissLayers,
  findLayerEntry,
  getLayerIdsOverMax,
  getVisibleLayerIds,
  isLayerMounted,
  removeLayer,
  reopenSnackbar,
  syncLayerShow,
  updateLayerMerged,
  type LayerEntriesStore,
  type LayerId,
} from "@bridge-ui/core/Layer";

// ** Local Imports
import type {
  BridgeSnackbarController,
  BridgeSnackbarEntry,
  BridgeSnackbarOpenOptions,
  BridgeSnackbarUpdateOptions,
} from "@/Actions/Snackbar/bridgeSnackbar.types";

function toEntry(
  id: LayerId,
  options: BridgeSnackbarOpenOptions,
): BridgeSnackbarEntry {
  const { id: _id, onClose, onClosed, ...props } = options;

  return createOpenLayerEntry<BridgeSnackbarEntry>(id, {
    props,
    onClose,
    onClosed,
  });
}

export type BridgeSnackbarApiOptions = {
  /**
   * Maximum number of visible snackbars. When exceeded, the oldest closes before opening the new one.
   */
  max?: number;

  /**
   * Default auto-dismiss delay (ms) for `open()`. `false` keeps snackbars open until dismissed.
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

export function createBridgeSnackbarApi(
  options: BridgeSnackbarApiOptions = {},
): BridgeSnackbarController {
  const { max, timeout = 5000 } = options;

  const entries = shallowRef<BridgeSnackbarEntry[]>([]);

  const store: LayerEntriesStore<BridgeSnackbarEntry> = {
    get: () => entries.value,
    set: (next) => {
      entries.value = next;
    },
  };

  function open(openOptions: BridgeSnackbarOpenOptions): LayerId {
    const id = openOptions.id ?? createLayerId();
    const entry = toEntry(id, resolveOpenOptions(openOptions, timeout));

    const current = findLayerEntry(entries.value, id);

    if (current) {
      // One that is leaving shows again, so it counts toward `max`.
      if (!current.show) {
        dismissLayers(store, getLayerIdsOverMax(entries.value, max));
      }

      entries.value = reopenSnackbar(entries.value, entry);

      return id;
    }

    dismissLayers(store, getLayerIdsOverMax(entries.value, max));
    entries.value = [...entries.value, entry];

    return id;
  }

  function close(id: LayerId) {
    dismissLayers(store, [id]);
  }

  function closeTop() {
    dismissLayers(store, takeRight(getVisibleLayerIds(entries.value)));
  }

  function closeAll() {
    dismissLayers(store, getVisibleLayerIds(entries.value));
  }

  function isOpen(id: LayerId) {
    return isLayerMounted(entries.value, id);
  }

  function removeEntry(id: LayerId) {
    entries.value = removeLayer(entries.value, id);
  }

  function update(id: LayerId, options: BridgeSnackbarUpdateOptions) {
    entries.value = updateLayerMerged(entries.value, id, options, ["props"]);
  }

  function syncShow(id: LayerId, show: boolean) {
    entries.value = syncLayerShow(entries.value, id, show);
  }

  return {
    ...createSnackbarShortcuts(open, close),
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
}
