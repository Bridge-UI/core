// ** External Imports
import { useEffect } from "react";

// ** Core Imports
import {
  getListboxOptionId,
  scrollListboxOptionIntoView,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import type { ListboxVirtualRowsProps } from "@/Components/Listbox/ListboxVirtualRows";

/**
 * Renders every row, for when the virtual rows cannot be loaded.
 */
function ListboxAllRows({
  rows,
  listboxId,
  renderRow,
  highlightedIndex,
}: ListboxVirtualRowsProps) {
  useEffect(() => {
    scrollListboxOptionIntoView(
      getListboxOptionId(listboxId, highlightedIndex),
    );
  }, [listboxId, highlightedIndex]);

  return rows.map((row, index) => renderRow(row, index));
}

/**
 * Loads the rows of a virtual `Listbox`. When the file does not load (offline,
 * or removed by a deploy) the list still works, with every row rendered.
 */
export async function loadListboxVirtualRows() {
  try {
    return await import("@/Components/Listbox/ListboxVirtualRows");
  } catch {
    return { default: ListboxAllRows };
  }
}
