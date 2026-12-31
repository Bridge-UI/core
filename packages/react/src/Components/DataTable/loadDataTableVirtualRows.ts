// ** Local Imports
import type { DataTableVirtualRowsProps } from "@/Components/DataTable/DataTableVirtualRows";

/**
 * Renders every row, for when the virtual rows cannot be loaded.
 */
function DataTableAllRows<View extends { expanded: boolean }>({
  rows,
  renderRow,
}: DataTableVirtualRowsProps<View>) {
  return rows.map((row, index) => renderRow(row, index));
}

/**
 * Loads the rows of a virtual `DataTable`. When the file does not load (offline,
 * or removed by a deploy) the table still works, with every row rendered.
 */
export async function loadDataTableVirtualRows() {
  try {
    return await import("@/Components/DataTable/DataTableVirtualRows");
  } catch {
    return { default: DataTableAllRows };
  }
}
