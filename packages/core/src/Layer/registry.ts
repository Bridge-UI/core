// ** External Imports
import { remove } from "es-toolkit/array";
import { isEmpty, isNil, isPlainObject, take } from "es-toolkit/compat";

// ** Local Imports
import type {
  LayerEntriesStore,
  LayerId,
  LayerPatch,
  LayerRegistryEntry,
  LayerUpdatePatch,
} from "@/Layer/types";

/**
 * RFC 4122 version-4 UUID via `Math.random()` (opaque layer keys, not secrets).
 */
function createRandomUuid(): LayerId {
  const bytes = new Uint8Array(16);

  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Math.floor(Math.random() * 256);
  }

  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) => {
    return byte.toString(16).padStart(2, "0");
  }).join("");

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Creates a layer id (UUID v4).
 * When `assigned` is provided (e.g. BridgeModalHost), that value is used as-is.
 */
export function createLayerId(assigned?: LayerId): LayerId {
  if (!isNil(assigned) && !isEmpty(assigned)) {
    return assigned;
  }

  return createRandomUuid();
}

/**
 * Creates a newly opened registry entry (`show: true`).
 */
export function createOpenLayerEntry<T extends LayerRegistryEntry>(
  id: LayerId,
  fields: Omit<T, "id" | "show">,
): T {
  return { id, show: true, ...fields } as T;
}

/**
 * Hides the visible entries among `ids` and then invokes their `onClose`, one
 * at a time. Entries are read and written through the store on each step, so an
 * `onClose` that opens, closes or updates other layers is not overwritten.
 */
export function dismissLayers<T extends LayerRegistryEntry>(
  store: LayerEntriesStore<T>,
  ids: LayerId[],
): void {
  for (const id of ids) {
    const entry = store.get().find((item) => item.id === id);

    if (!entry?.show) {
      continue;
    }

    store.set(hideLayer(store.get(), id));
    entry.onClose?.();
  }
}

/**
 * Number of mounted layers (visible or animating out).
 */
export function getLayerCount<T extends LayerRegistryEntry>(
  entries: T[],
): number {
  return entries.length;
}

/**
 * Ids of the visible entries, oldest first.
 */
export function getVisibleLayerIds<T extends LayerRegistryEntry>(
  entries: T[],
): LayerId[] {
  return entries
    .filter((entry) => {
      return entry.show;
    })
    .map((entry) => {
      return entry.id;
    });
}

/**
 * Ids of the oldest visible entries to close so a new one fits within `max`.
 * Without a positive `max`, nothing has to close.
 */
export function getLayerIdsOverMax<T extends LayerRegistryEntry>(
  entries: T[],
  max?: number,
): LayerId[] {
  if (isNil(max) || max <= 0) {
    return [];
  }

  const ids = getVisibleLayerIds(entries);

  return take(ids, ids.length - max + 1);
}

/**
 * Hides an entry (starts leave animation). Does not invoke `onClose`.
 */
export function hideLayer<T extends LayerRegistryEntry>(
  entries: T[],
  id: LayerId,
): T[] {
  const index = entries.findIndex((entry) => entry.id === id);

  if (index === -1 || !entries[index]?.show) {
    return entries;
  }

  const next = [...entries];

  next[index] = { ...next[index], show: false };

  return next;
}

/**
 * Whether the entry is still mounted (including during leave animation).
 */
export function isLayerMounted<T extends LayerRegistryEntry>(
  entries: T[],
  id: LayerId,
): boolean {
  return entries.some((entry) => entry.id === id);
}

/**
 * Removes an entry after its leave animation completes.
 */
export function removeLayer<T extends LayerRegistryEntry>(
  entries: T[],
  id: LayerId,
): T[] {
  const next = [...entries];

  remove(next, (entry) => entry.id === id);

  return next;
}

/**
 * Syncs a layer's `show` flag from the shell (e.g. `v-model` / `onShowChange`).
 */
export function syncLayerShow<T extends LayerRegistryEntry>(
  entries: T[],
  id: LayerId,
  show: boolean,
): T[] {
  const entry = entries.find((item) => item.id === id);

  if (!entry || entry.show === show) {
    return entries;
  }

  return show
    ? updateLayer(entries, id, { show: true } as LayerPatch<T>)
    : hideLayer(entries, id);
}

/**
 * Patches an open entry (props, shell options, etc.).
 */
export function updateLayer<T extends LayerRegistryEntry>(
  entries: T[],
  id: LayerId,
  patch: Partial<Omit<T, "id">>,
): T[] {
  const index = entries.findIndex((entry) => entry.id === id);

  if (index === -1) {
    return entries;
  }

  const next = [...entries];

  next[index] = { ...next[index], ...patch };

  return next;
}

/**
 * Patches an entry, shallow-merging the given keys with their current values.
 */
export function updateLayerMerged<T extends LayerRegistryEntry>(
  entries: T[],
  id: LayerId,
  patch: LayerUpdatePatch<T>,
  mergeKeys: (keyof LayerPatch<T>)[] = [],
): T[] {
  const entry = entries.find((item) => item.id === id);

  if (!entry) {
    return entries;
  }

  if (mergeKeys.length === 0) {
    return updateLayer(entries, id, patch as LayerPatch<T>);
  }

  const merged = { ...patch } as LayerPatch<T>;

  for (const key of mergeKeys) {
    const patchValue = patch[key];
    const currentValue = entry[key as keyof T];

    if (
      !isNil(patchValue) &&
      !isNil(currentValue) &&
      isPlainObject(patchValue) &&
      isPlainObject(currentValue)
    ) {
      merged[key] = {
        ...currentValue,
        ...patchValue,
      } as LayerPatch<T>[typeof key];
    }
  }

  return updateLayer(entries, id, merged);
}
