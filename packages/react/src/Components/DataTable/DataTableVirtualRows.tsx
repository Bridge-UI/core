// ** External Imports
import { Fragment, type ReactNode } from "react";

// ** Core Imports
import {
  getDataTableSpacerHeights,
  type DataTableBodyRow,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import {
  useDataTableVirtual,
  type DataTableVirtualOptions,
} from "@/Components/DataTable/hooks/useDataTableVirtual";
import { TableCell, TableRow } from "@/Components/Table";

export type DataTableVirtualRowsProps<View extends { expanded: boolean }> =
  DataTableVirtualOptions<View> & {
    /**
     * Number of columns, for the cell of the spacers.
     */
    columnCount: number;

    /**
     * Renders a row with its `data-index`, which the table needs to measure it.
     */
    renderRow: (row: DataTableBodyRow<View>, index: number) => ReactNode;
  };

/**
 * Rows of a virtual `DataTable`. In its own module so that the virtualization
 * code is only loaded by the tables that use it.
 */
function DataTableVirtualRows<View extends { expanded: boolean }>({
  renderRow,
  columnCount,
  ...options
}: DataTableVirtualRowsProps<View>) {
  const items = useDataTableVirtual(options);

  return items.map((item) => {
    if (item.kind === "spacer") {
      return (
        <Fragment key={item.key}>
          {getDataTableSpacerHeights(item).map((height, index) => {
            if (height === 0) {
              return <tr aria-hidden key={index} />;
            }

            return (
              <TableRow aria-hidden key={index} style={{ height }}>
                <TableCell colSpan={columnCount} classes={{ root: "p-0" }} />
              </TableRow>
            );
          })}
        </Fragment>
      );
    }

    return renderRow(item.row, item.index);
  });
}

export default DataTableVirtualRows;
