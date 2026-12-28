// ** External Imports
import { useMemo, useRef, useState } from "react";

// ** Core Imports
import type {
  LayerEntriesStore,
  LayerRegistryEntry,
} from "@bridge-ui/core/Layer";

/**
 * Entries of an action host. The store writes to a ref first, so several calls
 * in the same tick see each other, and entry callbacks run once, outside the
 * state updaters that React runs twice in `StrictMode`.
 */
export function useLayerEntries<T extends LayerRegistryEntry>() {
  const [entries, setEntries] = useState<T[]>([]);

  const entriesRef = useRef(entries);

  const store = useMemo((): LayerEntriesStore<T> => {
    return {
      get: () => entriesRef.current,
      set: (next) => {
        entriesRef.current = next;
        setEntries(next);
      },
    };
  }, []);

  return { store, entries };
}
