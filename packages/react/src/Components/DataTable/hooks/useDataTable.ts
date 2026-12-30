// ** External Imports
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createSortedRowModel,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type OnChangeFn,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import {
  compact,
  fromPairs,
  get,
  head,
  isEmpty,
  isEqual,
  isFunction,
  isUndefined,
  keyBy,
  map,
  omit,
  once,
} from "es-toolkit/compat";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  type UIEvent,
} from "react";

// ** Core Imports
import {
  applyDataTableColumnWidths,
  arrangeDataTableColumns,
  createDataTableRangeFilter,
  DATATABLE_AMBIGUOUS_PAGING_WARNING,
  DATATABLE_EXPAND_COLUMN_ID,
  DATATABLE_SELECTION_COLUMN_ID,
  filterDataTableRows,
  getDataTableBodyInsets,
  getDataTableBodyRows,
  getDataTableChromeTextClass,
  getDataTableColumnAccessor,
  getDataTableColumnLayoutStyle,
  getDataTableFooterLayout,
  getDataTableFooterTextClass,
  getDataTableMinWidthStyle,
  getDataTablePaginationSlotProps,
  getDataTablePerPageSelectOptions,
  getDataTableResolvedPageCount,
  getDataTableResolvedPerPage,
  getDataTableStickyPing,
  getDataTableViewAlign,
  isDataTableClientPaged,
  isDataTableColumnFilterable,
  isDataTableColumnFiltered,
  isDataTableColumnRanged,
  isDataTableColumnRangeSet,
  isDataTableColumnSearchable,
  isDataTableColumnSearched,
  isDataTableCursorPaged,
  isDataTableExpandEnabled,
  isDataTablePagingAmbiguous,
  isDataTablePerPageEnabled,
  isDataTableSearchEnabled,
  isDataTableSelectionEnabled,
  isDataTableSelectionMultiple,
  isDataTableServerPaged,
  isDataTableStickyHeader,
  isDataTableStickyHeaderBoxed,
  isDataTableVisibilityEnabled,
  matchesDataTableFilterValues,
  resolveDataTableHeaderViews,
  resolveDataTableRowCells,
  resolveDataTableRowId,
  resolveDataTableSummaryCells,
  resolveDataTableVisibilityItems,
  rowSelectionToIds,
  selectionToRowSelection,
  setDataTableColumnFilter,
  setDataTableColumnRange,
  setDataTableColumnSearch,
  sliceDataTablePage,
  toggleDataTableColumnVisibility,
  toggleDataTableRowExpansion,
  toggleDataTableSorting,
  type DataTableCellView as CoreDataTableCellView,
  type DataTableHeaderView as CoreDataTableHeaderView,
  type DataTableColumnRange,
  type DataTablePaginationSlotProps,
  type DataTablePerPageSlotProps,
  type DataTableVisibilityItem,
} from "@bridge-ui/core/Domain";
import { tableVariantProps as variantProps } from "@bridge-ui/core/Tokens";
import {
  cn,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import type {
  DataTableActionContext,
  DataTableActionGroup,
  DataTableColumn,
  DataTableColumnRanges,
  DataTableColumnSearch,
  DataTableColumnWidths,
  DataTableFilters,
  DataTableOwnProps,
  DataTableProps,
  DataTableSorting,
} from "@/Components/DataTable/dataTable.types";
import { useDataTableActiveFilters } from "@/Components/DataTable/hooks/useDataTableActiveFilters";
import { useDataTableColumnResize } from "@/Components/DataTable/hooks/useDataTableColumnResize";
import { useDataTableHeaderWidths } from "@/Components/DataTable/hooks/useDataTableHeaderWidths";
import { useDataTableSelection } from "@/Components/DataTable/hooks/useDataTableSelection";
import { useDataTableValue } from "@/Components/DataTable/hooks/useDataTableValue";
import { useBridgeUI } from "@/Provider/useBridgeUI";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const dataTableBridgeKeys = [
  "full",
  "page",
  "rows",
  "size",
  "slots",
  "cursor",
  "search",
  "actions",
  "classes",
  "columns",
  "filters",
  "loading",
  "perPage",
  "rounded",
  "sorting",
  "striped",
  "variant",
  "virtual",
  "expanded",
  "getRowId",
  "hoverable",
  "pageCount",
  "resizable",
  "selection",
  "nextCursor",
  "prevCursor",
  "showSearch",
  "totalCount",
  "columnOrder",
  "customProps",
  "reorderable",
  "columnRanges",
  "columnSearch",
  "columnWidths",
  "onPageChange",
  "stickyHeader",
  "filterOverlay",
  "hiddenColumns",
  "selectionMode",
  "columnsOverlay",
  "loadingVariant",
  "onCursorChange",
  "onSearchChange",
  "perPageOptions",
  "onFiltersChange",
  "onPerPageChange",
  "onSortingChange",
  "onExpandedChange",
  "resultsSelection",
  "columnsShowFooter",
  "onSelectionChange",
  "showActiveFilters",
  "onColumnOrderChange",
  "onColumnRangesChange",
  "onColumnSearchChange",
  "onColumnWidthsChange",
  "showColumnVisibility",
  "onHiddenColumnsChange",
  "onResultsSelectionChange",
] as const satisfies readonly (
  | "onPageChange"
  | "onCursorChange"
  | "onSearchChange"
  | "onFiltersChange"
  | "onPerPageChange"
  | "onSortingChange"
  | "onExpandedChange"
  | "onSelectionChange"
  | "onColumnOrderChange"
  | "onColumnRangesChange"
  | "onColumnSearchChange"
  | "onColumnWidthsChange"
  | "onHiddenColumnsChange"
  | "onResultsSelectionChange"
  | keyof DataTableOwnProps<unknown>
)[];

type DataTableLibDefaults = LibDefaultsShape<
  DataTableOwnProps<unknown>,
  | "full"
  | "size"
  | "loading"
  | "rounded"
  | "striped"
  | "variant"
  | "hoverable"
  | "stickyHeader"
  | "filterOverlay"
  | "selectionMode"
  | "columnsOverlay"
  | "loadingVariant"
>;

type DataTableMerged<T> = MergeLibDefaults<
  DataTableOwnProps<T>,
  DataTableLibDefaults
> &
  Pick<
    DataTableProps<T>,
    | "onPageChange"
    | "onCursorChange"
    | "onSearchChange"
    | "onFiltersChange"
    | "onPerPageChange"
    | "onSortingChange"
    | "onExpandedChange"
    | "onSelectionChange"
    | "onColumnOrderChange"
    | "onColumnRangesChange"
    | "onColumnSearchChange"
    | "onColumnWidthsChange"
    | "onHiddenColumnsChange"
    | "onResultsSelectionChange"
  >;

type DataTableAlign = NonNullable<DataTableColumn<unknown>["align"]>;

export type DataTableHeaderView = CoreDataTableHeaderView<
  ReactNode,
  DataTableAlign
>;

export type DataTableCellView = CoreDataTableCellView<
  ReactNode,
  DataTableAlign
>;

export type DataTableRowView<T = unknown> = {
  cells: DataTableCellView[];
  expanded: boolean;
  id: string;
  original: T;
  selected: boolean;
};

const chromeColumn = {
  enableHiding: false,
  enableSorting: false,
  cell: () => {
    return null;
  },
  header: () => {
    return null;
  },
};

const EMPTY_ROWS: never[] = [];
const EMPTY_COLUMNS: never[] = [];
const EMPTY_IDS: string[] = [];
const EMPTY_FILTERS: DataTableFilters = {};
const EMPTY_ACTIONS: DataTableActionGroup[] = [];
const EMPTY_COLUMN_SEARCH: DataTableColumnSearch = {};
const EMPTY_COLUMN_RANGES: DataTableColumnRanges = {};
const EMPTY_COLUMN_WIDTHS: DataTableColumnWidths = {};
const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  rowSelectionFeature,
  columnFilteringFeature,
  columnVisibilityFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  sortFns: {
    text: sortFn_text,
    datetime: sortFn_datetime,
    alphanumeric: sortFn_alphanumeric,
  },
});

type DataTableFeatures = typeof dataTableFeatures;

export function useDataTable<T extends Record<string, unknown>>(
  props: DataTableProps<T>,
  libDefaults: DataTableLibDefaults,
) {
  const { componentProps, inheritedAttrs } = splitComponentProps<
    DataTableProps<T>,
    typeof dataTableBridgeKeys
  >({
    props,
    bridgeKeys: dataTableBridgeKeys,
  });

  const {
    merged,
    components,
    entry: bridgeDataTable,
  } = useBridgeUIComponent<DataTableMerged<T>, "DataTable">({
    libDefaults,
    props: componentProps,
    componentName: "DataTable",
  });

  const customProps = derived(() => {
    return merged.customProps;
  });

  const slots = derived(() => {
    return merged.slots;
  });

  const dates = useDateAdapter();
  const timeZone = useBridgeUI()?.global.timeZone;

  const mergedRef = useRef(merged);
  mergedRef.current = merged;

  const [stickyPing, setStickyPing] = useState({ end: false, start: false });
  const [tableScrollEl, setTableScrollElState] = useState<null | HTMLElement>(
    null,
  );

  const tableScrollElRef = useRef<null | HTMLElement>(null);

  const {
    read: readSorting,
    apply: applySorting,
    value: resolvedSorting,
  } = useDataTableValue<DataTableSorting>(
    merged.sorting,
    merged.onSortingChange,
    null,
  );

  const {
    read: readSearch,
    apply: applySearch,
    value: resolvedSearch,
  } = useDataTableValue(merged.search, merged.onSearchChange, "");

  const {
    value: filters,
    read: readFilters,
    apply: applyFilters,
  } = useDataTableValue(merged.filters, merged.onFiltersChange, EMPTY_FILTERS);

  const {
    value: columnSearch,
    read: readColumnSearch,
    apply: applyColumnSearch,
  } = useDataTableValue(
    merged.columnSearch,
    merged.onColumnSearchChange,
    EMPTY_COLUMN_SEARCH,
  );

  const {
    value: columnRanges,
    read: readColumnRanges,
    apply: applyColumnRanges,
  } = useDataTableValue(
    merged.columnRanges,
    merged.onColumnRangesChange,
    EMPTY_COLUMN_RANGES,
  );

  const {
    value: columnWidths,
    read: readColumnWidths,
    apply: applyColumnWidths,
  } = useDataTableValue(
    merged.columnWidths,
    merged.onColumnWidthsChange,
    EMPTY_COLUMN_WIDTHS,
  );

  const { value: columnOrder, apply: applyColumnOrder } = useDataTableValue(
    merged.columnOrder,
    merged.onColumnOrderChange,
    EMPTY_IDS,
  );

  const {
    value: expandedIds,
    read: readExpanded,
    apply: applyExpanded,
  } = useDataTableValue(merged.expanded, merged.onExpandedChange, EMPTY_IDS);

  const {
    value: selectionIds,
    read: readSelection,
    apply: applySelection,
  } = useDataTableValue(merged.selection, merged.onSelectionChange, EMPTY_IDS);

  const {
    value: hiddenColumns,
    read: readHiddenColumns,
    apply: applyHiddenColumns,
  } = useDataTableValue(
    merged.hiddenColumns,
    merged.onHiddenColumnsChange,
    EMPTY_IDS,
  );

  const rootInheritedAttrs = useMemo(() => {
    return omit(inheritedAttrs, ["children"]);
  }, [inheritedAttrs]);

  const mergedClasses = useBridgeUIMergedRegistryClasses({
    props: componentProps,
    entry: bridgeDataTable,
  });

  const variantClasses = useMemo(() => {
    return mergeBridgeUILayeredClasses(
      variantProps,
      get(components, ["Table", "tokens", "variant"]),
    );
  }, [components]);

  const variantItem = derived(() => {
    return get(variantClasses, merged.variant);
  });

  const baseColumns = derived(() => {
    return merged.columns ?? EMPTY_COLUMNS;
  });

  const columns = useMemo(() => {
    return arrangeDataTableColumns(
      applyDataTableColumnWidths(baseColumns, columnWidths),
      columnOrder,
      merged.reorderable === true,
    );
  }, [baseColumns, columnOrder, columnWidths, merged.reorderable]);

  const defaultColumnOrder = useMemo(() => {
    return map(baseColumns, "id");
  }, [baseColumns]);

  const rows = derived(() => {
    return merged.rows ?? EMPTY_ROWS;
  });

  const columnsById = useMemo(() => {
    return keyBy(columns, "id");
  }, [columns]);

  const selectionEnabled = derived(() => {
    return isDataTableSelectionEnabled(
      merged.selection,
      merged.onSelectionChange !== undefined,
    );
  });

  const expandEnabled = derived(() => {
    return isDataTableExpandEnabled(
      merged.expanded,
      merged.onExpandedChange !== undefined,
      merged.slots?.expanded !== undefined,
    );
  });

  const visibilityEnabled = derived(() => {
    return isDataTableVisibilityEnabled(
      merged.hiddenColumns,
      merged.onHiddenColumnsChange !== undefined,
      merged.showColumnVisibility || merged.reorderable,
    );
  });

  const selectionMultiple = derived(() => {
    return isDataTableSelectionMultiple(merged.selectionMode);
  });

  const cursorPaged = derived(() => {
    return isDataTableCursorPaged({
      cursor: merged.cursor,
      nextCursor: merged.nextCursor,
      prevCursor: merged.prevCursor,
      hasCursorHandler: merged.onCursorChange !== undefined,
    });
  });

  const pagingAmbiguous = derived(() => {
    return isDataTablePagingAmbiguous(
      merged.page,
      merged.pageCount,
      merged.totalCount,
      cursorPaged,
    );
  });

  useEffect(() => {
    if (pagingAmbiguous && process.env.NODE_ENV !== "production") {
      console.warn(DATATABLE_AMBIGUOUS_PAGING_WARNING);
    }
  }, [pagingAmbiguous]);

  const serverPaged = derived(() => {
    return isDataTableServerPaged(
      merged.page,
      merged.pageCount,
      merged.totalCount,
      cursorPaged,
    );
  });

  const clientPaged = derived(() => {
    return isDataTableClientPaged(
      merged.page,
      merged.perPage,
      merged.pageCount,
      merged.totalCount,
      cursorPaged,
    );
  });

  const resolvedPerPage = derived(() => {
    return getDataTableResolvedPerPage(merged.perPage);
  });

  const stickyHeaderEnabled = derived(() => {
    return isDataTableStickyHeader(merged.stickyHeader);
  });

  const stickyHeaderBoxed = derived(() => {
    return isDataTableStickyHeaderBoxed(merged.stickyHeader);
  });

  const isVirtual = derived(() => {
    return merged.virtual === true;
  });

  // Virtual rows need an area to scroll, so the wrapper has to be it.
  const scrollBoxed = derived(() => {
    return stickyHeaderBoxed || isVirtual;
  });

  const sortingState = useMemo((): SortingState => {
    return resolvedSorting
      ? [{ id: resolvedSorting.id, desc: resolvedSorting.desc }]
      : [];
  }, [resolvedSorting]);

  const columnFilters = useMemo((): ColumnFiltersState => {
    return map(filters, (value, id) => {
      return { id, value };
    });
  }, [filters]);

  const rowSelection = useMemo((): RowSelectionState => {
    return selectionToRowSelection(selectionIds);
  }, [selectionIds]);

  const columnVisibility = useMemo((): ColumnVisibilityState => {
    return fromPairs(
      hiddenColumns.map((id) => {
        return [id, false];
      }),
    );
  }, [hiddenColumns]);

  const tableState = useMemo(() => {
    return {
      rowSelection,
      columnFilters,
      columnVisibility,
      sorting: sortingState,
    };
  }, [columnFilters, columnVisibility, rowSelection, sortingState]);

  const columnDefs = useMemo((): ColumnDef<DataTableFeatures, T>[] => {
    const defs: ColumnDef<DataTableFeatures, T>[] = columns.map((column) => {
      return {
        id: column.id,
        enableSorting: column.sortable === true,
        enableHiding: column.hideable !== false,
        enableColumnFilter: isDataTableColumnFilterable(column),
        header: () => {
          return column.header;
        },
        cell: (info) => {
          return column.cell?.(info.row.original) ?? null;
        },
        accessorFn: (row) => {
          return getDataTableColumnAccessor(row, column);
        },
        filterFn: (row, columnId, filterValue) => {
          return matchesDataTableFilterValues(
            row.getValue(columnId),
            filterValue,
          );
        },
      };
    });

    return compact([
      selectionEnabled
        ? { ...chromeColumn, id: DATATABLE_SELECTION_COLUMN_ID }
        : undefined,
      expandEnabled
        ? { ...chromeColumn, id: DATATABLE_EXPAND_COLUMN_ID }
        : undefined,
      ...defs,
    ]);
  }, [columns, expandEnabled, selectionEnabled]);

  const getRowId = useCallback((row: T, index: number) => {
    return resolveDataTableRowId(row, index, mergedRef.current.getRowId);
  }, []);

  const onRowSelectionChange = useCallback<OnChangeFn<RowSelectionState>>(
    (updater) => {
      const current = selectionToRowSelection(readSelection());
      const next = isFunction(updater) ? updater(current) : updater;

      applySelection(rowSelectionToIds(next));
    },
    [readSelection, applySelection],
  );

  const onSortingChange = useCallback<OnChangeFn<SortingState>>(
    (updater) => {
      const currentSorting = readSorting();
      const current = currentSorting
        ? [{ id: currentSorting.id, desc: currentSorting.desc }]
        : [];
      const next = isFunction(updater) ? updater(current) : updater;
      const first = head(next);

      applySorting(first ? { id: first.id, desc: first.desc } : null);
    },
    [readSorting, applySorting],
  );

  const table = useTable({
    getRowId,
    data: rows,
    onSortingChange,
    state: tableState,
    columns: columnDefs,
    onRowSelectionChange,
    manualSorting: serverPaged,
    enableSortingRemoval: true,
    features: dataTableFeatures,
    manualFiltering: serverPaged,
    enableHiding: visibilityEnabled,
    enableRowSelection: selectionEnabled,
    enableMultiRowSelection: selectionMultiple,
  });

  const tableRowModelRows = table.getRowModel().rows;

  // The adapter keeps its identity when the time zone changes, so the zone is
  // a dependency too.
  const matchesRanges = useMemo(() => {
    return createDataTableRangeFilter(columns, columnRanges, dates);
  }, [dates, columns, timeZone, columnRanges]);

  const searchedRows = useMemo(() => {
    if (serverPaged) {
      return tableRowModelRows;
    }

    return filterDataTableRows(tableRowModelRows, {
      columns,
      columnSearch,
      hiddenColumns,
      matchesRanges,
      query: resolvedSearch,
    });
  }, [
    columns,
    serverPaged,
    columnSearch,
    hiddenColumns,
    matchesRanges,
    resolvedSearch,
    tableRowModelRows,
  ]);

  const pagedRows = useMemo(() => {
    if (!clientPaged) {
      return searchedRows;
    }

    return sliceDataTablePage(searchedRows, merged.page ?? 1, resolvedPerPage);
  }, [clientPaged, merged.page, resolvedPerPage, searchedRows]);

  const pageIds = useMemo(() => {
    return map(pagedRows, "id");
  }, [pagedRows]);

  const resultIds = useMemo(() => {
    return map(searchedRows, "id");
  }, [searchedRows]);

  const {
    onToggleRow,
    readResults,
    resultCount,
    onTogglePage,
    isRowSelected,
    selectedCount,
    clearSelection,
    selectAllOffer,
    selectAllState,
    selectedSlotProps,
    onSelectAllResults,
    resetResultsSelection,
  } = useDataTableSelection({
    pageIds,
    resultIds,
    serverPaged,
    rowCount: rows.length,
    multiple: selectionMultiple,
    totalCount: merged.totalCount,
    selectionMode: merged.selectionMode,
    resultsSelection: merged.resultsSelection,
    onResultsSelectionChange: merged.onResultsSelectionChange,
    selection: {
      read: readSelection,
      value: selectionIds,
      apply: applySelection,
    },
  });

  const { resizingRef, getResizeHandleBind } = useDataTableColumnResize({
    readWidths: readColumnWidths,
    applyWidths: applyColumnWidths,
  });

  const measuredWidths = useDataTableHeaderWidths({
    resizingRef,
    el: tableScrollEl,
    columnIds: map(head(table.getHeaderGroups())?.headers, "column.id"),
    enabled:
      merged.resizable === true ||
      columns.some((column) => {
        return !isUndefined(column.sticky);
      }),
  });

  const headerViews = useMemo((): DataTableHeaderView[] => {
    const headerGroup = head(table.getHeaderGroups());

    return resolveDataTableHeaderViews({
      filters,
      columnRanges,
      columnSearch,
      measuredWidths,
      sorting: resolvedSorting,
      columnsById: columnsById,
      resizable: merged.resizable,
      stickyHeader: stickyHeaderEnabled,
      columnIds: (headerGroup?.headers ?? []).map((header) => {
        return header.column.id;
      }),
    });
  }, [
    filters,
    columnDefs,
    columnsById,
    columnRanges,
    columnSearch,
    sortingState,
    measuredWidths,
    resolvedSorting,
    merged.resizable,
    columnVisibility,
    tableRowModelRows,
    stickyHeaderEnabled,
  ]);

  const rowViews = useMemo((): DataTableRowView<T>[] => {
    const insets = getDataTableBodyInsets(headerViews);

    return pagedRows.map((row) => {
      // Only the rendered rows need their cells.
      const getCells = once(() => {
        return resolveDataTableRowCells({
          insets,
          row: row.original,
          columnsById: columnsById,
          columnIds: row.getVisibleCells().map((cell) => {
            return cell.column.id;
          }),
        });
      });

      return {
        id: row.id,
        original: row.original,
        selected: isRowSelected(row.id),
        expanded: expandedIds.includes(row.id),
        get cells() {
          return getCells();
        },
      };
    });
  }, [pagedRows, columnsById, expandedIds, headerViews, isRowSelected]);

  const bodyRows = useMemo(() => {
    return getDataTableBodyRows(rowViews, expandEnabled);
  }, [rowViews, expandEnabled]);

  const columnCount = derived(() => {
    return headerViews.length;
  });

  const showSelected = derived(() => {
    return selectionEnabled;
  });

  const showPerPage = derived(() => {
    return isDataTablePerPageEnabled(
      merged.perPage,
      merged.onPerPageChange !== undefined,
      slots?.perPage !== undefined,
    );
  });

  const resolvedPageCount = useMemo(() => {
    if (cursorPaged) {
      return undefined;
    }

    return getDataTableResolvedPageCount({
      clientPaged,
      perPage: merged.perPage,
      pageCount: merged.pageCount,
      totalCount: merged.totalCount,
      filteredCount: searchedRows.length,
    });
  }, [
    clientPaged,
    cursorPaged,
    merged.perPage,
    merged.pageCount,
    merged.totalCount,
    searchedRows.length,
  ]);

  const showPager = derived(() => {
    return (
      Boolean(slots?.pagination) ||
      cursorPaged ||
      resolvedPageCount !== undefined
    );
  });

  const showFooterBar = derived(() => {
    return showSelected || showPager || showPerPage;
  });

  const showEmpty = derived(() => {
    return rowViews.length === 0;
  });

  const rootBind = useMemo(() => {
    return mergePartBind(customProps?.root, rootInheritedAttrs, {
      className: cn({
        [!scrollBoxed ? (get(mergedClasses, "root") ?? "") : ""]: true,
      }),
    });
  }, [scrollBoxed, customProps?.root, mergedClasses, rootInheritedAttrs]);

  const wrapperPropsRef = useRef(customProps?.wrapper);
  wrapperPropsRef.current = customProps?.wrapper;

  const applyStickyPing = useCallback((el: null | HTMLElement) => {
    setStickyPing((prev) => {
      const next = el
        ? getDataTableStickyPing(el.scrollLeft, el.scrollWidth, el.clientWidth)
        : { end: false, start: false };

      if (prev.end === next.end && prev.start === next.start) {
        return prev;
      }

      return next;
    });
  }, []);

  const setTableScrollEl = useCallback(
    (el: null | HTMLElement) => {
      tableScrollElRef.current = el;
      setTableScrollElState((prev) => {
        return prev === el ? prev : el;
      });
      applyStickyPing(el);

      const wrapper = wrapperPropsRef.current as
        | undefined
        | (HTMLAttributes<HTMLDivElement> & {
            ref?: Ref<null | HTMLDivElement>;
          });
      const userRef = wrapper?.ref;

      if (isFunction(userRef)) {
        userRef(el as null | HTMLDivElement);
      } else if (userRef) {
        userRef.current = el as null | HTMLDivElement;
      }
    },
    [applyStickyPing],
  );

  const onTableScroll = useCallback(
    (event: UIEvent<HTMLDivElement>) => {
      wrapperPropsRef.current?.onScroll?.(event);
      applyStickyPing(event.currentTarget);
    },
    [applyStickyPing],
  );

  useEffect(() => {
    if (!tableScrollEl || typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(() => {
      applyStickyPing(tableScrollEl);
    });
    observer.observe(tableScrollEl);

    return () => {
      observer.disconnect();
    };
  }, [tableScrollEl, applyStickyPing]);

  const fixedLayout = derived(() => {
    return (
      isVirtual ||
      merged.resizable === true ||
      headerViews.some((header) => header.ellipsis)
    );
  });

  const summaryCells = useMemo((): null | DataTableCellView[] => {
    return resolveDataTableSummaryCells({
      columns: columns,
      headers: headerViews,
      data: map(searchedRows, "original"),
    });
  }, [columns, columnsById, headerViews, searchedRows]);

  // The header row, the body rows and the summary row. Only a virtual table
  // needs it, because its rows are not all in the page.
  const ariaRowCount = derived(() => {
    if (!isVirtual || showEmpty) {
      return undefined;
    }

    return 1 + bodyRows.length + (summaryCells ? 1 : 0);
  });

  const tableProps = useMemo(() => {
    const hasStickyColumns = headerViews.some((header) => {
      return Boolean(header.stickyStyle);
    });

    return {
      size: merged.size,
      variant: merged.variant,
      rounded: merged.rounded,
      full: merged.full !== false,
      striped: merged.striped === true,
      stickyHeader: stickyHeaderEnabled,
      hoverable: merged.hoverable === true,
      customProps: {
        root: {
          ...customProps?.wrapper,
          ref: setTableScrollEl,
          onScroll: onTableScroll,
        },
        table: {
          ...customProps?.table,
          "aria-rowcount": ariaRowCount,
          "aria-busy": merged.loading || undefined,
          style: {
            ...(fixedLayout ? getDataTableMinWidthStyle(headerViews) : {}),
            ...customProps?.table?.style,
          },
        },
      },
      classes: {
        row: get(mergedClasses, "row"),
        body: get(mergedClasses, "body"),
        cell: get(mergedClasses, "cell"),
        head: get(mergedClasses, "head"),
        header: cn({
          "relative z-40": merged.loading && merged.loadingVariant === "bar",
          [get(mergedClasses, "header") ?? ""]: true,
        }),
        table: cn({
          "w-full table-fixed": fixedLayout,
          "border-separate border-spacing-0":
            hasStickyColumns && !stickyHeaderEnabled,
          [get(mergedClasses, "table") ?? ""]: true,
        }),
        root: cn({
          "overflow-auto": scrollBoxed,
          "max-h-[32rem]": isVirtual,
          [get(mergedClasses, "wrapper") ?? ""]: true,
          [scrollBoxed ? (get(mergedClasses, "root") ?? "") : ""]: true,
        }),
      },
    };
  }, [
    headerViews,
    fixedLayout,
    merged.full,
    merged.size,
    mergedClasses,
    onTableScroll,
    merged.loading,
    merged.rounded,
    merged.striped,
    merged.variant,
    merged.hoverable,
    setTableScrollEl,
    isVirtual,
    scrollBoxed,
    ariaRowCount,
    customProps?.table,
    stickyHeaderEnabled,
    customProps?.wrapper,
    merged.loadingVariant,
  ]);

  const getHeadAlign = getDataTableViewAlign<DataTableAlign>;
  const getCellAlign = getDataTableViewAlign<DataTableAlign>;

  const getHeadBind = useCallback(
    (header: DataTableHeaderView) => {
      const isChrome = header.isSelection || header.isExpand;

      return mergePartBind(
        customProps?.head,
        {},
        {
          "data-column-id": header.id,
          "aria-sort": header.sortable ? header.ariaSort : undefined,
          style: getDataTableColumnLayoutStyle(
            header,
            stickyHeaderEnabled,
            true,
          ),
          className: cn({
            "min-w-0": true,
            "border-e-0": isChrome,
            "sticky z-20": Boolean(header.stickyStyle),
            relative: header.resizable && !header.stickyStyle,
            "after:hidden": isChrome,
            [get(variantItem, "cellStickyEdgeStart") ?? ""]:
              header.sticky === "start" &&
              header.stickyEdge &&
              stickyPing.start,
            [get(variantItem, "cellStickyEdgeEnd") ?? ""]:
              header.sticky === "end" && header.stickyEdge && stickyPing.end,
            [header.classes?.header ?? ""]: true,
          }),
        },
      );
    },
    [
      merged.size,
      variantItem,
      merged.loading,
      merged.rounded,
      merged.striped,
      merged.variant,
      stickyPing.end,
      merged.hoverable,
      stickyPing.start,
      customProps?.head,
      merged.stickyHeader,
      stickyHeaderEnabled,
      merged.loadingVariant,
    ],
  );

  const getCellBind = useCallback(
    (cell: DataTableCellView) => {
      const isChrome = cell.isSelection || cell.isExpand;

      return mergePartBind(
        customProps?.cell,
        {},
        {
          style: getDataTableColumnLayoutStyle(cell, stickyHeaderEnabled),
          className: cn({
            "min-w-0": true,
            "overflow-hidden": cell.ellipsis,
            "border-e-0": isChrome,
            "after:hidden": isChrome,
            [get(variantItem, "cellSticky") ?? ""]: Boolean(cell.stickyStyle),
            [get(variantItem, "cellStickyEdgeStart") ?? ""]:
              cell.sticky === "start" && cell.stickyEdge && stickyPing.start,
            [get(variantItem, "cellStickyEdgeEnd") ?? ""]:
              cell.sticky === "end" && cell.stickyEdge && stickyPing.end,
            [cell.classes?.cell ?? ""]: true,
          }),
        },
      );
    },
    [
      merged.size,
      variantItem,
      merged.loading,
      merged.rounded,
      merged.striped,
      merged.variant,
      stickyPing.end,
      merged.hoverable,
      stickyPing.start,
      customProps?.cell,
      merged.stickyHeader,
      stickyHeaderEnabled,
      merged.loadingVariant,
    ],
  );

  const toolbarBind = useMemo(() => {
    return mergePartBind(
      customProps?.toolbar,
      {},
      {
        className: cn({
          "@container/toolbar flex items-center justify-between gap-3 pb-3": true,
          [get(mergedClasses, "toolbar") ?? ""]: true,
        }),
      },
    );
  }, [customProps?.toolbar, mergedClasses]);

  const emptyBind = useMemo(() => {
    return mergePartBind(
      customProps?.empty,
      {},
      {
        className: cn({
          "w-full": true,
          [get(mergedClasses, "empty") ?? ""]: true,
        }),
      },
    );
  }, [customProps?.empty, mergedClasses]);

  const loadingBind = useMemo(() => {
    return mergePartBind(
      customProps?.loading,
      {},
      {
        className: cn({
          "absolute inset-0 z-30 bg-white/50 dark:bg-dark-800/50": true,
          "flex items-center justify-center": merged.loadingVariant !== "bar",
          [get(mergedClasses, "loading") ?? ""]: true,
        }),
      },
    );
  }, [customProps?.loading, merged.loadingVariant, mergedClasses]);

  const loadingBarBind = useMemo(() => {
    return mergePartBind(
      {},
      {},
      {
        className: cn({
          "pointer-events-none absolute inset-x-0 top-0 z-40": true,
        }),
      },
    );
  }, []);

  const frameBind = useMemo(() => {
    return mergePartBind(
      {},
      {},
      {
        className: cn({
          "w-fit min-w-0 max-w-full": merged.full === false,
        }),
      },
    );
  }, [merged.full]);

  const chromeTextClass = useMemo(() => {
    return getDataTableChromeTextClass(merged.size, components);
  }, [components, merged.size]);

  const footerBind = useMemo(() => {
    return mergePartBind(
      customProps?.footer,
      {},
      {
        className: cn({
          "w-0 min-w-full": merged.full === false,
          "border-t border-dark-200 bg-dark-50 px-3 py-2.5 text-dark-600 dark:border-dark-700 dark:bg-dark-700/50 dark:text-dark-300": true,
          [getDataTableFooterTextClass(merged.size, components)]: true,
          [get(mergedClasses, "footer") ?? ""]: true,
        }),
      },
    );
  }, [
    components,
    merged.full,
    merged.size,
    mergedClasses,
    customProps?.footer,
  ]);

  const footerLayout = useMemo(() => {
    return getDataTableFooterLayout({
      showPager,
      showPerPage,
      showSelected,
    });
  }, [showPager, showPerPage, showSelected]);

  const perPageLabelBind = useMemo(() => {
    return mergePartBind(
      {},
      {},
      cn({
        "whitespace-nowrap": true,
        [chromeTextClass]: true,
      }),
    );
  }, [chromeTextClass]);

  const pageStatusBind = useMemo(() => {
    return mergePartBind(
      {},
      {},
      cn({
        "font-medium whitespace-nowrap": true,
        [chromeTextClass]: true,
      }),
    );
  }, [chromeTextClass]);

  const selectedBind = useMemo(() => {
    return mergePartBind(
      customProps?.selected,
      {},
      {
        className: cn({
          grow: footerLayout.breakpoint === null,
          "@lg/footer:grow": footerLayout.breakpoint === "compact",
          "@2xl/footer:grow": footerLayout.breakpoint === "wide",
          "whitespace-nowrap text-dark-500 dark:text-dark-400": true,
          [chromeTextClass]: true,
          [get(mergedClasses, "selected") ?? ""]: true,
        }),
      },
    );
  }, [
    mergedClasses,
    chromeTextClass,
    customProps?.selected,
    footerLayout.breakpoint,
  ]);

  const selectAllBind = useMemo(() => {
    return mergePartBind(
      customProps?.selectAll,
      {},
      {
        className: cn({
          "mb-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-lg bg-dark-50 px-3 py-1.5 text-dark-600 dark:bg-dark-800/60 dark:text-dark-300": true,
          [chromeTextClass]: true,
          [get(mergedClasses, "selectAll") ?? ""]: true,
        }),
      },
    );
  }, [mergedClasses, chromeTextClass, customProps?.selectAll]);

  const footerBarBind = useMemo(() => {
    return mergePartBind(
      customProps?.footerBar,
      {},
      {
        className: cn({
          "@container/footer": true,
          "w-full": merged.full !== false,
          "w-0 min-w-full": merged.full === false,
          [get(mergedClasses, "footerBar") ?? ""]: true,
        }),
      },
    );
  }, [merged.full, mergedClasses, customProps?.footerBar]);

  const paginationBind = useMemo(() => {
    return mergePartBind(
      {},
      {},
      {
        className: cn({
          "flex w-full items-center gap-3 py-3 [&>*]:shrink-0": true,
          "flex-row": footerLayout.breakpoint === null,
          "flex-col justify-center": footerLayout.breakpoint !== null,
          "@lg/footer:flex-row @lg/footer:flex-wrap @lg/footer:justify-between @lg/footer:[&>:last-child]:ml-auto":
            footerLayout.breakpoint === "compact",
          "@2xl/footer:flex-row @2xl/footer:flex-wrap @2xl/footer:justify-between @2xl/footer:[&>:last-child]:ml-auto":
            footerLayout.breakpoint === "wide",
          "justify-end": footerLayout.justify === "end",
          "justify-start": footerLayout.justify === "start",
          [get(mergedClasses, "pagination") ?? ""]: true,
        }),
      },
    );
  }, [footerLayout, mergedClasses]);

  const visibilityItems = useMemo((): DataTableVisibilityItem[] => {
    return resolveDataTableVisibilityItems(columns, hiddenColumns);
  }, [columns, hiddenColumns]);

  const showSearch = derived(() => {
    return isDataTableSearchEnabled(
      merged.search,
      merged.onSearchChange !== undefined,
      slots?.search !== undefined,
      merged.showSearch,
    );
  });

  const actionGroups = derived(() => {
    return merged.actions ?? EMPTY_ACTIONS;
  });

  const showActions = derived(() => {
    return actionGroups.length > 0;
  });

  const showToolbar = derived(() => {
    return (
      showSearch ||
      showActions ||
      visibilityEnabled ||
      Boolean(slots?.toolbar) ||
      Boolean(slots?.toolbarActions)
    );
  });

  const onToggleSort = useCallback(
    (columnId: string) => {
      applySorting(toggleDataTableSorting(readSorting(), columnId));
    },
    [readSorting, applySorting],
  );

  const onChangePerPage = useCallback((next: number) => {
    mergedRef.current.onPerPageChange?.(next);

    if (mergedRef.current.page !== 1) {
      mergedRef.current.onPageChange?.(1);
    }
  }, []);

  const onFiltersChanged = useCallback(() => {
    resetResultsSelection();

    if (mergedRef.current.page !== 1) {
      mergedRef.current.onPageChange?.(1);
    }
  }, [resetResultsSelection]);

  const onChangeSearch = useCallback(
    (query: string) => {
      applySearch(query);
      onFiltersChanged();
    },
    [applySearch, onFiltersChanged],
  );

  const paginationSlotProps = useMemo((): DataTablePaginationSlotProps => {
    return getDataTablePaginationSlotProps({
      cursorPaged,
      page: merged.page,
      cursor: merged.cursor,
      count: resolvedPageCount,
      nextCursor: merged.nextCursor,
      prevCursor: merged.prevCursor,
      onPageChange: (page) => {
        mergedRef.current.onPageChange?.(page);
      },
      onCursorChange: (cursor) => {
        mergedRef.current.onCursorChange?.(cursor);
      },
    });
  }, [
    cursorPaged,
    merged.page,
    merged.cursor,
    merged.nextCursor,
    merged.prevCursor,
    resolvedPageCount,
  ]);

  const perPageSlotProps = useMemo((): DataTablePerPageSlotProps => {
    return {
      perPage: resolvedPerPage,
      onPerPageChange: onChangePerPage,
      options: getDataTablePerPageSelectOptions(
        resolvedPerPage,
        merged.perPageOptions,
      ),
    };
  }, [merged.perPageOptions, onChangePerPage, resolvedPerPage]);

  const onCommitColumnFilter = useCallback(
    (
      columnId: string,
      values: string[],
      query: string,
      range: DataTableColumnRange,
    ) => {
      const column = get(columnsById, columnId) as
        undefined | DataTableColumn<T>;

      // Apply with nothing changed keeps the page and "every result".
      let changed = false;

      if (column?.filters && column.filters.length > 0) {
        const filters = readFilters();
        const next = setDataTableColumnFilter(filters, columnId, values);

        if (!isEqual(next, filters ?? {})) {
          changed = true;
          applyFilters(next);
        }
      }

      if (isDataTableColumnSearchable(column)) {
        const columnSearch = readColumnSearch();
        const next = setDataTableColumnSearch(columnSearch, columnId, query);

        if (!isEqual(next, columnSearch ?? {})) {
          changed = true;
          applyColumnSearch(next);
        }
      }

      if (isDataTableColumnRanged(column)) {
        const columnRanges = readColumnRanges();
        const next = setDataTableColumnRange(columnRanges, columnId, range);

        if (!isEqual(next, columnRanges ?? {})) {
          changed = true;
          applyColumnRanges(next);
        }
      }

      if (changed) {
        onFiltersChanged();
      }
    },
    [
      columnsById,
      readFilters,
      applyFilters,
      onFiltersChanged,
      readColumnRanges,
      readColumnSearch,
      applyColumnRanges,
      applyColumnSearch,
    ],
  );

  const onRemoveColumnFilter = useCallback(
    (columnId: string) => {
      if (isDataTableColumnFiltered(readFilters(), columnId)) {
        applyFilters(setDataTableColumnFilter(readFilters(), columnId, []));
      }

      if (isDataTableColumnSearched(readColumnSearch(), columnId)) {
        applyColumnSearch(
          setDataTableColumnSearch(readColumnSearch(), columnId, ""),
        );
      }

      if (isDataTableColumnRangeSet(readColumnRanges(), columnId)) {
        applyColumnRanges(
          setDataTableColumnRange(readColumnRanges(), columnId, {}),
        );
      }

      onFiltersChanged();
    },
    [
      readFilters,
      applyFilters,
      onFiltersChanged,
      readColumnRanges,
      readColumnSearch,
      applyColumnRanges,
      applyColumnSearch,
    ],
  );

  const onClearColumnFilters = useCallback(() => {
    if (!isEmpty(readFilters())) {
      applyFilters({});
    }

    if (!isEmpty(readColumnSearch())) {
      applyColumnSearch({});
    }

    if (!isEmpty(readColumnRanges())) {
      applyColumnRanges({});
    }

    onFiltersChanged();
  }, [
    readFilters,
    applyFilters,
    onFiltersChanged,
    readColumnRanges,
    readColumnSearch,
    applyColumnRanges,
    applyColumnSearch,
  ]);

  const {
    chips: activeFilters,
    rowRef: activeFiltersRef,
    searchRef: toolbarSearchRef,
    onClear: onClearActiveFilters,
    onRemove: onRemoveActiveFilter,
  } = useDataTableActiveFilters({
    columns,
    filters,
    columnRanges,
    columnSearch,
    hiddenColumns,
    onClear: onClearColumnFilters,
    onRemove: onRemoveColumnFilter,
    enabled: merged.showActiveFilters === true,
  });

  const activeFiltersBind = useMemo(() => {
    return mergePartBind(
      customProps?.activeFilters,
      {},
      {
        className: cn({
          "flex flex-wrap items-center gap-2 pb-3": true,
          [get(mergedClasses, "activeFilters") ?? ""]: true,
        }),
      },
    );
  }, [customProps?.activeFilters, mergedClasses]);

  const onToggleExpand = useCallback(
    (rowId: string, expanded: boolean) => {
      applyExpanded(
        toggleDataTableRowExpansion(readExpanded(), rowId, expanded),
      );
    },
    [readExpanded, applyExpanded],
  );

  const getActionContext = useCallback((): DataTableActionContext => {
    return {
      clearSelection,
      search: readSearch(),
      filters: readFilters(),
      sorting: readSorting(),
      selection: readSelection(),
      resultsSelection: readResults(),
      columnSearch: readColumnSearch(),
      columnRanges: readColumnRanges(),
    };
  }, [
    readSearch,
    readFilters,
    readResults,
    readSorting,
    readSelection,
    clearSelection,
    readColumnRanges,
    readColumnSearch,
  ]);

  const onToggleColumnVisibility = useCallback(
    (columnId: string, hide: boolean) => {
      applyHiddenColumns(
        toggleDataTableColumnVisibility(
          readHiddenColumns(),
          columnId,
          hide,
          map(columns, "id"),
        ),
      );
    },
    [columns, readHiddenColumns, applyHiddenColumns],
  );

  const onHiddenColumnsChange = useCallback(
    (ids: string[]) => {
      applyHiddenColumns(ids);
    },
    [applyHiddenColumns],
  );

  return {
    slots,
    merged,
    pageIds,
    bodyRows,
    rowViews,
    rootBind,
    isVirtual,
    emptyBind,
    showEmpty,
    frameBind,
    showPager,
    tableProps,
    footerBind,
    showSearch,
    fixedLayout,
    getHeadBind,
    headerViews,
    loadingBind,
    onToggleRow,
    resultCount,
    showActions,
    toolbarBind,
    getCellBind,
    columnCount,
    clientPaged,
    cursorPaged,
    serverPaged,
    showPerPage,
    showToolbar,
    ariaRowCount,
    actionGroups,
    selectedBind,
    showSelected,
    getHeadAlign,
    getCellAlign,
    onTogglePage,
    onToggleSort,
    summaryCells,
    activeFilters,
    selectAllBind,
    selectedCount,
    showFooterBar,
    expandEnabled,
    footerBarBind,
    clearSelection,
    onChangeSearch,
    loadingBarBind,
    paginationBind,
    pageStatusBind,
    selectAllOffer,
    selectAllState,
    onToggleExpand,
    visibilityItems,
    onChangePerPage,
    resolvedPerPage,
    tableScrollElRef,
    activeFiltersRef,
    getActionContext,
    selectionEnabled,
    perPageLabelBind,
    perPageSlotProps,
    toolbarSearchRef,
    selectedSlotProps,
    resolvedPageCount,
    selectionMultiple,
    visibilityEnabled,
    activeFiltersBind,
    defaultColumnOrder,
    onSelectAllResults,
    getResizeHandleBind,
    paginationSlotProps,
    onCommitColumnFilter,
    onClearActiveFilters,
    onRemoveActiveFilter,
    onHiddenColumnsChange,
    onToggleColumnVisibility,
    searchValue: resolvedSearch,
    onColumnOrderChange: applyColumnOrder,
    loadingBar: merged.loadingVariant === "bar",
  };
}
