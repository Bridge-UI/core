// ** External Imports
import type { RefObject } from "react";

// ** Core Imports
import {
  createDataTableVirtual,
  type DataTableBodyRow,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useVirtualRows } from "@/Utils/useVirtualRows";

/**
 * Options for {@link useDataTableVirtual}.
 */
export type DataTableVirtualOptions<View extends { expanded: boolean }> = {
  /**
   * Element that scrolls, with the `<table>` as its child.
   */
  areaRef: RefObject<null | HTMLElement>;

  /**
   * Every `<tr>` of the body, rendered or not.
   */
  rows: DataTableBodyRow<View>[];
};

/**
 * Entries to render for a virtual DataTable: the rows near the visible area,
 * with spacers in the place of the others.
 */
export function useDataTableVirtual<View extends { expanded: boolean }>({
  rows,
  areaRef,
}: DataTableVirtualOptions<View>) {
  return useVirtualRows((onChange) => {
    return createDataTableVirtual<View>({
      onChange,
      getArea: () => areaRef.current,
    });
  }, rows);
}
