// ** External Imports
import { takeRight } from "es-toolkit/compat";
import { markRaw, shallowRef } from "vue";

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
  type LayerEntriesStore,
  type LayerId,
} from "@bridge-ui/core/Layer";

// ** Local Imports
import type {
  BridgeModalController,
  BridgeModalEntry,
  BridgeModalOpenOptions,
  BridgeModalUpdateOptions,
} from "@/Actions/Modal/bridgeModal.types";

function toEntry(
  id: LayerId,
  options: BridgeModalOpenOptions,
): BridgeModalEntry {
  return createOpenLayerEntry<BridgeModalEntry>(id, {
    modal: options.modal,
    props: options.props,
    onClose: options.onClose,
    onClosed: options.onClosed,
    component: markRaw(options.component),
  });
}

export function createBridgeModalApi(): BridgeModalController {
  const entries = shallowRef<BridgeModalEntry[]>([]);

  const store: LayerEntriesStore<BridgeModalEntry> = {
    get: () => entries.value,
    set: (next) => {
      entries.value = next;
    },
  };

  function open<TProps = Record<string, unknown>>(
    options: BridgeModalOpenOptions<TProps>,
  ): LayerId {
    const id = createLayerId();

    const entry: BridgeModalEntry = toEntry(
      id,
      options as BridgeModalOpenOptions,
    );

    entries.value = [...entries.value, entry];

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

  function update(id: LayerId, options: BridgeModalUpdateOptions) {
    entries.value = updateLayer(entries.value, id, options);
  }

  function syncShow(id: LayerId, show: boolean) {
    entries.value = syncLayerShow(entries.value, id, show);
  }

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
}
