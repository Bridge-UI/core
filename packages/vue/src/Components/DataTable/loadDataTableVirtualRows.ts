// ** Local Imports
import DataTableAllRows from "@/Components/DataTable/DataTableAllRows.vue";

/**
 * Loads the rows of a virtual `DataTable`. When the file does not load (offline,
 * or removed by a deploy) the table still works, with every row rendered.
 */
export async function loadDataTableVirtualRows() {
  try {
    const module =
      await import("@/Components/DataTable/DataTableVirtualRows.vue");

    return module.default;
  } catch {
    return DataTableAllRows;
  }
}
