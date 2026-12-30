// ** Local Imports
import ListboxAllRows from "@/Components/Listbox/ListboxAllRows.vue";

/**
 * Loads the rows of a virtual `Listbox`. When the file does not load (offline,
 * or removed by a deploy) the list still works, with every row rendered.
 */
export async function loadListboxVirtualRows() {
  try {
    const module = await import("@/Components/Listbox/ListboxVirtualRows.vue");

    return module.default;
  } catch {
    return ListboxAllRows;
  }
}
