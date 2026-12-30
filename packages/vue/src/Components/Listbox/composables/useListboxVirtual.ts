// ** Core Imports
import {
  createListboxVirtual,
  type ListboxVirtualState,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useVirtualRows } from "@/Utils/useVirtualRows";

/**
 * Options for {@link useListboxVirtual}.
 */
export type ListboxVirtualOptions = ListboxVirtualState & {
  /**
   * Id of the list element. Its parent must be the scroll area.
   */
  listboxId: string;
};

/**
 * Entries to render for a virtual listbox: the rows near the visible area, with
 * spacers in the place of the others.
 */
export function useListboxVirtual(options: ListboxVirtualOptions) {
  return useVirtualRows(
    (onChange) => {
      return createListboxVirtual({ onChange, listboxId: options.listboxId });
    },
    () => {
      return {
        rows: options.rows,
        highlightedIndex: options.highlightedIndex,
      };
    },
  );
}
