// ** External Imports
import { computed, nextTick, ref } from "vue";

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
  columnRanges: () => DataTableColumnRanges;
  columns: () => DataTableColumn<T>[];
  columnSearch: () => DataTableColumnSearch;
  enabled: () => boolean;
  filters: () => DataTableFilters;
  hiddenColumns: () => string[];
  onClear: () => void;
  onRemove: (columnId: string) => void;
}) {
  const dates = useDateAdapter();
  const resolveMessage = useResolveMessage();

  const rowRef = ref<null | HTMLElement>(null);
  const searchRef = ref<null | HTMLElement>(null);

  const chips = computed(() => {
    if (!enabled()) {
      return EMPTY_CHIPS;
    }

    return resolveDataTableActiveFilters({
      columns: columns(),
      filters: filters(),
      columnRanges: columnRanges(),
      columnSearch: columnSearch(),
      hiddenColumns: hiddenColumns(),
      formatDate: (date) => {
        return dates.value.format(date);
      },
      resolveMessage: (message, params) => {
        return resolveMessage(message, params);
      },
    });
  });

  /**
   * Focuses the remove button of the chip `target`, or the search field when
   * `target` is empty or its chip is gone.
   */
  function focusAfterRemove(target: string) {
    void nextTick(() => {
      const chip = target
        ? rowRef.value?.querySelector<HTMLElement>(
            `[data-filter-id="${CSS.escape(target)}"] [role="button"]`,
          )
        : null;

      (chip ?? searchRef.value?.querySelector<HTMLElement>("input"))?.focus();
    });
  }

  function onRemove(columnId: string) {
    const index = chips.value.findIndex((chip) => chip.id === columnId);
    const next = chips.value[index + 1] ?? chips.value[index - 1];

    onRemoveColumn(columnId);
    focusAfterRemove(next?.id ?? "");
  }

  function onClearAll() {
    onClear();
    focusAfterRemove("");
  }

  return {
    chips,
    rowRef,
    onRemove,
    searchRef,
    onClear: onClearAll,
  };
}
