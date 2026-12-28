// ** External Imports
import { useCallback, useEffect, useMemo, useRef } from "react";

// ** Core Imports
import {
  resolveDataTableActiveFilters,
  type DataTableActiveFilter,
  type DataTableColumnRanges,
  type DataTableColumnSearch,
  type DataTableFilters,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import { useResolveMessage } from "@/Adapters/I18n";
import type { DataTableColumn } from "@/Components/DataTable/dataTable.types";

const EMPTY_CHIPS: DataTableActiveFilter[] = [];

/**
 * Chips of the active filters row. After a chip is removed, the focus goes to
 * the next chip, the previous one, or the toolbar search field.
 */
export function useDataTableActiveFilters<T>({
  columns,
  enabled,
  filters,
  onClear,
  columnRanges,
  columnSearch,
  hiddenColumns,
  onRemove: onRemoveColumn,
}: {
  columnRanges: DataTableColumnRanges;
  columns: DataTableColumn<T>[];
  columnSearch: DataTableColumnSearch;
  enabled: boolean;
  filters: DataTableFilters;
  hiddenColumns: string[];
  onClear: () => void;
  onRemove: (columnId: string) => void;
}) {
  const dates = useDateAdapter();
  const resolveMessage = useResolveMessage();

  const rowRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  /**
   * Chip to focus after the next render: a column id, `""` for the search
   * field, or `null` when nothing was removed.
   */
  const pendingFocusRef = useRef<null | string>(null);

  const chips = useMemo(() => {
    if (!enabled) {
      return EMPTY_CHIPS;
    }

    return resolveDataTableActiveFilters({
      columns,
      filters,
      columnRanges,
      columnSearch,
      hiddenColumns,
      formatDate: (date) => {
        return dates.format(date);
      },
      resolveMessage: (message, params) => {
        return resolveMessage(message, params);
      },
    });
  }, [
    dates,
    columns,
    enabled,
    filters,
    columnRanges,
    columnSearch,
    hiddenColumns,
    resolveMessage,
  ]);

  useEffect(() => {
    const target = pendingFocusRef.current;

    if (target === null) {
      return;
    }

    pendingFocusRef.current = null;

    const chip = target
      ? rowRef.current?.querySelector<HTMLElement>(
          `[data-filter-id="${CSS.escape(target)}"] [role="button"]`,
        )
      : null;

    (chip ?? searchRef.current?.querySelector<HTMLElement>("input"))?.focus();
  }, [chips]);

  const onRemove = useCallback(
    (columnId: string) => {
      const index = chips.findIndex((chip) => chip.id === columnId);
      const next = chips[index + 1] ?? chips[index - 1];

      pendingFocusRef.current = next?.id ?? "";
      onRemoveColumn(columnId);
    },
    [chips, onRemoveColumn],
  );

  const onClearAll = useCallback(() => {
    pendingFocusRef.current = "";
    onClear();
  }, [onClear]);

  return {
    chips,
    rowRef,
    onRemove,
    searchRef,
    onClear: onClearAll,
  };
}
