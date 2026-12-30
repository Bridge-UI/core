// ** External Imports
import type { ReactNode } from "react";

// ** Core Imports
import { getListboxSpacerStyle, type ListboxRow } from "@bridge-ui/core/Domain";

// ** Local Imports
import {
  useListboxVirtual,
  type ListboxVirtualOptions,
} from "@/Components/Listbox/hooks/useListboxVirtual";

export type ListboxVirtualRowsProps = ListboxVirtualOptions & {
  /**
   * Renders a row with its `data-index`, which the list needs to measure it.
   */
  renderRow: (row: ListboxRow, index: number) => ReactNode;
};

/**
 * Rows of a virtual `Listbox`. In its own module so that the virtualization
 * code is only loaded by the lists that use it.
 */
function ListboxVirtualRows({
  renderRow,
  ...options
}: ListboxVirtualRowsProps) {
  const items = useListboxVirtual(options);

  return items.map((item) => {
    if (item.kind === "spacer") {
      return (
        <li
          aria-hidden
          key={item.key}
          role="presentation"
          className="shrink-0"
          style={getListboxSpacerStyle(item.size)}
        />
      );
    }

    return renderRow(item.row, item.index);
  });
}

export default ListboxVirtualRows;
