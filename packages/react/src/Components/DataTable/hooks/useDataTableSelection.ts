// ** External Imports
import { isUndefined, union } from "es-toolkit/compat";
import { useCallback, useMemo, useRef } from "react";

// ** Core Imports
import {
  getDataTableResultsSelectAllState,
  getDataTableSelectAllOffer,
  getDataTableSelectAllState,
  getDataTableSelectedCount,
  getDataTableSelectionTotal,
  isDataTableResultsSelectionEnabled,
  isDataTableRowInResults,
  setDataTableRowSelection,
  toggleDataTablePageSelection,
  toggleDataTableResultsPage,
  toggleDataTableResultsRow,
  type DataTableResultsSelection,
  type DataTableSelectedSlotProps,
  type DataTableSelectionMode,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import {
  useDataTableValue,
  type DataTableValue,
} from "@/Components/DataTable/hooks/useDataTableValue";
import { derived } from "@/Utils";

/**
 * Options of {@link useDataTableSelection}.
 */
export type UseDataTableSelectionOptions = {
  /**
   * Whether more than one row can be selected.
   */
  multiple: boolean;

  /**
   * Called when every result is selected, or when that selection changes.
   */
  onResultsSelectionChange?: (value: DataTableResultsSelection) => void;

  /**
   * Ids of the rows on the current page.
   */
  pageIds: string[];

  /**
   * Ids of every row that matches the filters and search (client data).
   */
  resultIds: string[];

  /**
   * The `resultsSelection` prop.
   */
  resultsSelection?: DataTableResultsSelection;

  /**
   * How many rows `rows` holds.
   */
  rowCount: number;

  /**
   * The selected row ids, kept by the table when unbound.
   */
  selection: DataTableValue<string[]>;

  /**
   * The `selectionMode` prop.
   */
  selectionMode?: DataTableSelectionMode;

  /**
   * Whether the app pages, sorts and filters the rows.
   */
  serverPaged: boolean;

  /**
   * The `totalCount` prop.
   */
  totalCount?: number;
};

/**
 * Row selection of DataTable: the header and row checkboxes, the offer to
 * select every result, and the summary counts.
 */
export function useDataTableSelection(options: UseDataTableSelectionOptions) {
  const { pageIds, resultIds, serverPaged } = options;

  const {
    read: readSelection,
    value: selectionIds,
    apply: applySelection,
  } = options.selection;

  const {
    read: readResults,
    apply: applyResults,
    value: resultsValue,
  } = useDataTableValue<DataTableResultsSelection>(
    options.resultsSelection,
    options.onResultsSelectionChange,
    null,
  );

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const resultsEnabled = derived(() => {
    return isDataTableResultsSelectionEnabled(
      options.resultsSelection,
      !isUndefined(options.onResultsSelectionChange),
    );
  });

  const selectionTotal = derived(() => {
    return getDataTableSelectionTotal({
      rowCount: options.rowCount,
      totalCount: options.totalCount,
    });
  });

  const selectedCount = derived(() => {
    return getDataTableSelectedCount({
      selection: selectionIds,
      totalCount: selectionTotal,
      resultsSelection: resultsValue,
    });
  });

  const resultCount = derived(() => {
    return serverPaged ? selectionTotal : resultIds.length;
  });

  const selectAllState = useMemo(() => {
    if (resultsValue !== null) {
      return getDataTableResultsSelectAllState(pageIds, resultsValue);
    }

    return getDataTableSelectAllState(pageIds, selectionIds);
  }, [pageIds, resultsValue, selectionIds]);

  const selectAllOffer = derived(() => {
    return getDataTableSelectAllOffer({
      pageIds,
      resultIds,
      serverPaged,
      resultsEnabled,
      selection: selectionIds,
      totalCount: selectionTotal,
      multiple: options.multiple,
      resultsSelection: resultsValue,
    });
  });

  const isRowSelected = useCallback(
    (rowId: string) => {
      if (resultsValue !== null) {
        return isDataTableRowInResults(resultsValue, rowId);
      }

      return selectionIds.includes(rowId);
    },
    [resultsValue, selectionIds],
  );

  const onToggleRow = useCallback(
    (rowId: string, selected: boolean) => {
      const current = readResults();

      if (current !== null) {
        applyResults(
          toggleDataTableResultsRow(
            current,
            rowId,
            selected,
            getDataTableSelectionTotal(optionsRef.current),
          ),
        );

        return;
      }

      applySelection(
        setDataTableRowSelection(
          readSelection(),
          rowId,
          selected,
          optionsRef.current.selectionMode,
        ),
      );
    },
    [readResults, applyResults, readSelection, applySelection],
  );

  const onTogglePage = useCallback(
    (selectAll: boolean) => {
      const current = readResults();
      const ids = optionsRef.current.pageIds;

      if (current !== null) {
        applyResults(
          toggleDataTableResultsPage(
            current,
            ids,
            selectAll,
            getDataTableSelectionTotal(optionsRef.current),
          ),
        );

        return;
      }

      applySelection(
        toggleDataTablePageSelection(readSelection(), ids, selectAll),
      );
    },
    [readResults, applyResults, readSelection, applySelection],
  );

  const onSelectAllResults = useCallback(() => {
    if (!optionsRef.current.serverPaged) {
      applySelection(union(readSelection(), optionsRef.current.resultIds));

      return;
    }

    if (readSelection().length > 0) {
      applySelection([]);
    }

    applyResults({ excluded: [] });
  }, [readResults, applyResults, readSelection, applySelection]);

  const clearSelection = useCallback(() => {
    if (readResults() !== null) {
      applyResults(null);
    }

    if (readSelection().length > 0) {
      applySelection([]);
    }
  }, [readResults, applyResults, readSelection, applySelection]);

  const resetResultsSelection = useCallback(() => {
    if (readResults() !== null) {
      applyResults(null);
    }
  }, [readResults, applyResults]);

  const selectedSlotProps = useMemo((): DataTableSelectedSlotProps => {
    return { selectedCount, totalCount: selectionTotal };
  }, [selectedCount, selectionTotal]);

  return {
    onToggleRow,
    resultCount,
    readResults,
    onTogglePage,
    isRowSelected,
    selectedCount,
    clearSelection,
    selectAllOffer,
    selectAllState,
    selectedSlotProps,
    onSelectAllResults,
    resetResultsSelection,
    resultsSelection: resultsValue,
  };
}
