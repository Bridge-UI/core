// ** External Imports
import { union } from "es-toolkit/compat";
import { computed, toValue, type MaybeRefOrGetter, type Ref } from "vue";

// ** Core Imports
import {
  getDataTableResultsSelectAllState,
  getDataTableSelectAllOffer,
  getDataTableSelectAllState,
  getDataTableSelectedCount,
  getDataTableSelectionTotal,
  isDataTableRowInResults,
  setDataTableRowSelection,
  toggleDataTablePageSelection,
  toggleDataTableResultsPage,
  toggleDataTableResultsRow,
  type DataTableResultsSelection,
  type DataTableSelectedSlotProps,
  type DataTableSelectionMode,
} from "@bridge-ui/core/Domain";

/**
 * Options of {@link useDataTableSelection}.
 */
export type UseDataTableSelectionOptions = {
  /**
   * Whether more than one row can be selected.
   */
  multiple: MaybeRefOrGetter<boolean>;

  /**
   * Ids of the rows on the current page.
   */
  pageIds: MaybeRefOrGetter<string[]>;

  /**
   * Ids of every row that matches the filters and search (client data).
   */
  resultIds: MaybeRefOrGetter<string[]>;

  /**
   * Whether `resultsSelection` or its listener is bound.
   */
  resultsEnabled: MaybeRefOrGetter<boolean>;

  /**
   * The `v-model:resultsSelection` model.
   */
  resultsSelection: Ref<undefined | DataTableResultsSelection>;

  /**
   * How many rows `rows` holds.
   */
  rowCount: MaybeRefOrGetter<number>;

  /**
   * The `v-model:selection` model.
   */
  selection: Ref<string[] | undefined>;

  /**
   * The `selectionMode` prop.
   */
  selectionMode: MaybeRefOrGetter<undefined | DataTableSelectionMode>;

  /**
   * Whether the app pages, sorts and filters the rows.
   */
  serverPaged: MaybeRefOrGetter<boolean>;

  /**
   * The `totalCount` prop.
   */
  totalCount: MaybeRefOrGetter<number | undefined>;
};

/**
 * Row selection of DataTable: the header and row checkboxes, the offer to
 * select every result, and the summary counts.
 */
export function useDataTableSelection(options: UseDataTableSelectionOptions) {
  const selectionIds = computed(() => {
    return options.selection.value ?? [];
  });

  const resultsValue = computed((): DataTableResultsSelection => {
    return options.resultsSelection.value ?? null;
  });

  const selectionTotal = computed(() => {
    return getDataTableSelectionTotal({
      rowCount: toValue(options.rowCount),
      totalCount: toValue(options.totalCount),
    });
  });

  const selectedCount = computed(() => {
    return getDataTableSelectedCount({
      selection: selectionIds.value,
      totalCount: selectionTotal.value,
      resultsSelection: resultsValue.value,
    });
  });

  const resultCount = computed(() => {
    if (toValue(options.serverPaged)) {
      return selectionTotal.value;
    }

    return toValue(options.resultIds).length;
  });

  const selectAllState = computed(() => {
    const pageIds = toValue(options.pageIds);

    if (resultsValue.value !== null) {
      return getDataTableResultsSelectAllState(pageIds, resultsValue.value);
    }

    return getDataTableSelectAllState(pageIds, selectionIds.value);
  });

  const selectAllOffer = computed(() => {
    return getDataTableSelectAllOffer({
      selection: selectionIds.value,
      totalCount: selectionTotal.value,
      pageIds: toValue(options.pageIds),
      multiple: toValue(options.multiple),
      resultsSelection: resultsValue.value,
      resultIds: toValue(options.resultIds),
      serverPaged: toValue(options.serverPaged),
      resultsEnabled: toValue(options.resultsEnabled),
    });
  });

  const selectedSlotProps = computed((): DataTableSelectedSlotProps => {
    return {
      totalCount: selectionTotal.value,
      selectedCount: selectedCount.value,
    };
  });

  function isRowSelected(rowId: string) {
    if (resultsValue.value !== null) {
      return isDataTableRowInResults(resultsValue.value, rowId);
    }

    return selectionIds.value.includes(rowId);
  }

  function onToggleRow(rowId: string, selected: boolean) {
    if (resultsValue.value !== null) {
      options.resultsSelection.value = toggleDataTableResultsRow(
        resultsValue.value,
        rowId,
        selected,
        selectionTotal.value,
      );

      return;
    }

    options.selection.value = setDataTableRowSelection(
      selectionIds.value,
      rowId,
      selected,
      toValue(options.selectionMode),
    );
  }

  function onTogglePage(selectAll: boolean) {
    const pageIds = toValue(options.pageIds);

    if (resultsValue.value !== null) {
      options.resultsSelection.value = toggleDataTableResultsPage(
        resultsValue.value,
        pageIds,
        selectAll,
        selectionTotal.value,
      );

      return;
    }

    options.selection.value = toggleDataTablePageSelection(
      selectionIds.value,
      pageIds,
      selectAll,
    );
  }

  function onSelectAllResults() {
    if (!toValue(options.serverPaged)) {
      options.selection.value = union(
        selectionIds.value,
        toValue(options.resultIds),
      );

      return;
    }

    if (selectionIds.value.length > 0) {
      options.selection.value = [];
    }

    options.resultsSelection.value = { excluded: [] };
  }

  function clearSelection() {
    if (resultsValue.value !== null) {
      options.resultsSelection.value = null;
    }

    if (selectionIds.value.length > 0) {
      options.selection.value = [];
    }
  }

  function resetResultsSelection() {
    if (resultsValue.value !== null) {
      options.resultsSelection.value = null;
    }
  }

  return {
    onToggleRow,
    resultCount,
    onTogglePage,
    resultsValue,
    selectionIds,
    isRowSelected,
    selectedCount,
    clearSelection,
    selectAllOffer,
    selectAllState,
    selectedSlotProps,
    onSelectAllResults,
    resetResultsSelection,
  };
}
