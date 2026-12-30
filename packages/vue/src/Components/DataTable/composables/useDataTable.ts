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
  type RowSelectionState,
  type SortingState,
} from "@tanstack/vue-table";
import {
  compact,
  fromPairs,
  get,
  head,
  isEmpty,
  isEqual,
  isFunction,
  isNumber,
  isUndefined,
  keyBy,
  map,
  mapValues,
  omit,
} from "es-toolkit/compat";
import {
  computed,
  getCurrentInstance,
  onBeforeUnmount,
  ref,
  useAttrs,
  useSlots,
  watch,
  type Ref,
  type VNode,
  type VNodeChild,
} from "vue";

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
  isDataTableResultsSelectionEnabled,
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
  type DataTableColumnRanges,
  type DataTableColumnSearch,
  type DataTableColumnWidths,
  type DataTableFilters,
  type DataTablePaginationSlotProps,
  type DataTablePerPageSlotProps,
  type DataTableResultsSelection,
  type DataTableSorting,
  type DataTableVisibilityItem,
  type PaginationCursor,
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
import { useDataTableActiveFilters } from "@/Components/DataTable/composables/useDataTableActiveFilters";
import { useDataTableColumnResize } from "@/Components/DataTable/composables/useDataTableColumnResize";
import { useDataTableHeaderWidths } from "@/Components/DataTable/composables/useDataTableHeaderWidths";
import { useDataTableSelection } from "@/Components/DataTable/composables/useDataTableSelection";
import type {
  DataTableActionContext,
  DataTableActionGroup,
  DataTableColumn,
  DataTableOwnProps,
  DataTableProps,
} from "@/Components/DataTable/dataTable.types";
import { useBridgeUI } from "@/Provider/useBridgeUI";
import {
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const dataTableBridgeKeys = [
  "full",
  "page",
  "rows",
  "size",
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
  "stickyHeader",
  "filterOverlay",
  "hiddenColumns",
  "selectionMode",
  "columnsOverlay",
  "loadingVariant",
  "perPageOptions",
  "resultsSelection",
  "columnsShowFooter",
  "showActiveFilters",
  "showColumnVisibility",
] as const satisfies readonly (keyof DataTableOwnProps<unknown>)[];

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
>;

type DataTableAlign = NonNullable<DataTableColumn<unknown>["align"]>;

export type DataTableHeaderView = CoreDataTableHeaderView<
  VNodeChild,
  DataTableAlign
>;

export type DataTableCellView = CoreDataTableCellView<
  VNodeChild,
  DataTableAlign
>;

export type DataTableRowView<T = unknown> = {
  cells: DataTableCellView[];
  expanded: boolean;
  id: string;
  original: T;
  selected: boolean;
};

export type DataTableModels = {
  columnOrder?: Ref<string[] | undefined>;
  columnRanges?: Ref<undefined | DataTableColumnRanges>;
  columnSearch: Ref<undefined | DataTableColumnSearch>;
  columnWidths?: Ref<undefined | DataTableColumnWidths>;
  cursor?: Ref<undefined | PaginationCursor>;
  expanded: Ref<string[] | undefined>;
  filters: Ref<undefined | DataTableFilters>;
  hiddenColumns: Ref<string[] | undefined>;
  page: Ref<number | undefined>;
  perPage: Ref<number | undefined>;
  resultsSelection?: Ref<undefined | DataTableResultsSelection>;
  search: Ref<string | undefined>;
  selection: Ref<string[] | undefined>;
  sorting: Ref<undefined | DataTableSorting>;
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
const EMPTY_ACTIONS: DataTableActionGroup[] = [];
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
  props: DataTableOwnProps<T>,
  libDefaults: DataTableLibDefaults,
  models: DataTableModels,
) {
  const attrs = useAttrs();
  const vueSlots = useSlots();
  const instance = getCurrentInstance();

  const resultsSelectionModel =
    models.resultsSelection ?? ref<undefined | DataTableResultsSelection>();
  const columnRangesModel =
    models.columnRanges ?? ref<undefined | DataTableColumnRanges>();
  const columnOrderModel = models.columnOrder ?? ref<string[] | undefined>();
  const columnWidthsModel =
    models.columnWidths ?? ref<undefined | DataTableColumnWidths>();

  const tableScrollEl = ref<null | HTMLElement>(null);

  const split = computed(() => {
    return splitComponentProps<DataTableProps<T>, typeof dataTableBridgeKeys>({
      bridgeKeys: dataTableBridgeKeys,
      props: {
        ...attrs,
        ...props,
        page: models.page.value,
        cursor: models.cursor?.value,
        perPage: models.perPage.value,
        filters: models.filters.value,
        sorting: models.sorting.value,
        expanded: models.expanded.value,
        selection: models.selection.value,
        columnOrder: columnOrderModel.value,
        columnRanges: columnRangesModel.value,
        columnWidths: columnWidthsModel.value,
        columnSearch: models.columnSearch.value,
        hiddenColumns: models.hiddenColumns.value,
        resultsSelection: resultsSelectionModel.value,
      },
    });
  });

  const {
    merged,
    components,
    entry: bridgeDataTable,
  } = useBridgeUIComponent<DataTableMerged<T>, "DataTable">({
    libDefaults,
    componentName: "DataTable",
    props: () => split.value.componentProps,
  });

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const rootInheritedAttrs = computed(() => {
    return omit(split.value.inheritedAttrs, ["children"]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses({
    entry: bridgeDataTable,
    props: () => split.value.componentProps,
  });

  const variantClasses = computed(() => {
    return mergeBridgeUILayeredClasses(
      variantProps,
      get(components.value, ["Table", "tokens", "variant"]),
    );
  });

  const variantItem = computed(() => {
    return get(variantClasses.value, merged.value.variant);
  });

  const dates = useDateAdapter();
  const bridge = useBridgeUI();

  const baseColumns = computed(() => {
    return merged.value.columns ?? EMPTY_COLUMNS;
  });

  const columns = computed(() => {
    return arrangeDataTableColumns(
      applyDataTableColumnWidths(baseColumns.value, columnWidthsModel.value),
      columnOrderModel.value,
      merged.value.reorderable === true,
    );
  });

  const defaultColumnOrder = computed(() => {
    return map(baseColumns.value, "id");
  });

  const columnsById = computed(() => {
    return keyBy(columns.value, "id");
  });

  const rows = computed(() => {
    return merged.value.rows ?? EMPTY_ROWS;
  });

  const selectionEnabled = computed(() => {
    return isDataTableSelectionEnabled(
      models.selection.value,
      !isUndefined(instance?.vnode.props?.["onUpdate:selection"]),
    );
  });

  const expandEnabled = computed(() => {
    return isDataTableExpandEnabled(
      models.expanded.value,
      !isUndefined(instance?.vnode.props?.["onUpdate:expanded"]),
      !isUndefined(vueSlots.expanded),
    );
  });

  const visibilityEnabled = computed(() => {
    return isDataTableVisibilityEnabled(
      models.hiddenColumns.value,
      !isUndefined(instance?.vnode.props?.["onUpdate:hiddenColumns"]),
      merged.value.showColumnVisibility || merged.value.reorderable,
    );
  });

  const selectionMultiple = computed(() => {
    return isDataTableSelectionMultiple(merged.value.selectionMode);
  });

  const cursorPaged = computed(() => {
    return isDataTableCursorPaged({
      cursor: models.cursor?.value,
      nextCursor: merged.value.nextCursor,
      prevCursor: merged.value.prevCursor,
      hasCursorHandler:
        instance?.vnode.props?.["onUpdate:cursor"] !== undefined,
    });
  });

  watch(
    () => {
      return isDataTablePagingAmbiguous(
        models.page.value,
        merged.value.pageCount,
        merged.value.totalCount,
        cursorPaged.value,
      );
    },
    (ambiguous) => {
      if (ambiguous && process.env.NODE_ENV !== "production") {
        console.warn(DATATABLE_AMBIGUOUS_PAGING_WARNING);
      }
    },
    { immediate: true },
  );

  const serverPaged = computed(() => {
    return isDataTableServerPaged(
      models.page.value,
      merged.value.pageCount,
      merged.value.totalCount,
      cursorPaged.value,
    );
  });

  const clientPaged = computed(() => {
    return isDataTableClientPaged(
      models.page.value,
      models.perPage.value,
      merged.value.pageCount,
      merged.value.totalCount,
      cursorPaged.value,
    );
  });

  const resolvedPerPage = computed(() => {
    return getDataTableResolvedPerPage(models.perPage.value);
  });

  const stickyHeaderEnabled = computed(() => {
    return isDataTableStickyHeader(merged.value.stickyHeader);
  });

  const stickyHeaderBoxed = computed(() => {
    return isDataTableStickyHeaderBoxed(merged.value.stickyHeader);
  });

  const isVirtual = computed(() => {
    return merged.value.virtual === true;
  });

  // Virtual rows need an area to scroll, so the wrapper has to be it.
  const scrollBoxed = computed(() => {
    return stickyHeaderBoxed.value || isVirtual.value;
  });

  const sortingState = computed((): SortingState => {
    return models.sorting.value
      ? [{ id: models.sorting.value.id, desc: models.sorting.value.desc }]
      : [];
  });

  const columnFilters = computed((): ColumnFiltersState => {
    return map(models.filters.value ?? {}, (value, id) => {
      return { id, value };
    });
  });

  const rowSelection = computed((): RowSelectionState => {
    return selectionToRowSelection(models.selection.value);
  });

  const hiddenColumns = computed(() => {
    return models.hiddenColumns.value ?? EMPTY_IDS;
  });

  const columnVisibility = computed((): ColumnVisibilityState => {
    return fromPairs(
      hiddenColumns.value.map((id) => {
        return [id, false];
      }),
    );
  });

  const columnDefs = computed((): ColumnDef<DataTableFeatures, T>[] => {
    const defs: ColumnDef<DataTableFeatures, T>[] = columns.value.map(
      (column) => {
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
      },
    );

    return compact([
      selectionEnabled.value
        ? { ...chromeColumn, id: DATATABLE_SELECTION_COLUMN_ID }
        : undefined,
      expandEnabled.value
        ? { ...chromeColumn, id: DATATABLE_EXPAND_COLUMN_ID }
        : undefined,
      ...defs,
    ]);
  });

  const table = useTable({
    data: rows,
    enableSortingRemoval: true,
    features: dataTableFeatures,
    get columns() {
      return columnDefs.value;
    },
    get manualSorting() {
      return serverPaged.value;
    },
    get manualFiltering() {
      return serverPaged.value;
    },
    get enableHiding() {
      return visibilityEnabled.value;
    },
    get enableRowSelection() {
      return selectionEnabled.value;
    },
    get enableMultiRowSelection() {
      return selectionMultiple.value;
    },
    getRowId: (row: T, index: number) => {
      return resolveDataTableRowId(row, index, merged.value.getRowId);
    },
    onRowSelectionChange: (updater) => {
      const next = isFunction(updater) ? updater(rowSelection.value) : updater;

      models.selection.value = rowSelectionToIds(next);
    },
    onSortingChange: (updater) => {
      const next = isFunction(updater) ? updater(sortingState.value) : updater;
      const first = head(next);

      models.sorting.value = first ? { id: first.id, desc: first.desc } : null;
    },
    state: {
      get sorting() {
        return sortingState.value;
      },
      get rowSelection() {
        return rowSelection.value;
      },
      get columnFilters() {
        return columnFilters.value;
      },
      get columnVisibility() {
        return columnVisibility.value;
      },
    },
  });

  const matchesRanges = computed(() => {
    // The adapter keeps its identity when the time zone changes, so the zone
    // is read here to build the filter again.
    void bridge?.global.value.timeZone;

    return createDataTableRangeFilter(
      columns.value,
      columnRangesModel.value,
      dates.value,
    );
  });

  const searchedRows = computed(() => {
    const source = table.getRowModel().rows;

    if (serverPaged.value) {
      return source;
    }

    return filterDataTableRows(source, {
      columns: columns.value,
      query: models.search.value ?? "",
      hiddenColumns: hiddenColumns.value,
      matchesRanges: matchesRanges.value,
      columnSearch: models.columnSearch.value,
    });
  });

  const pagedRows = computed(() => {
    if (!clientPaged.value) {
      return searchedRows.value;
    }

    return sliceDataTablePage(
      searchedRows.value,
      models.page.value ?? 1,
      resolvedPerPage.value,
    );
  });

  const pageIds = computed(() => {
    return map(pagedRows.value, "id");
  });

  const resultIds = computed(() => {
    return map(searchedRows.value, "id");
  });

  const resultsEnabled = computed(() => {
    return isDataTableResultsSelectionEnabled(
      resultsSelectionModel.value,
      !isUndefined(instance?.vnode.props?.["onUpdate:resultsSelection"]),
    );
  });

  const {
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
  } = useDataTableSelection({
    pageIds,
    resultIds,
    serverPaged,
    resultsEnabled,
    selection: models.selection,
    rowCount: () => rows.value.length,
    resultsSelection: resultsSelectionModel,
    multiple: () => selectionMultiple.value,
    totalCount: () => merged.value.totalCount,
    selectionMode: () => merged.value.selectionMode,
  });

  const { resizing, getResizeHandleBind } = useDataTableColumnResize({
    readWidths: () => columnWidthsModel.value ?? {},
    applyWidths: (widths) => {
      columnWidthsModel.value = widths;
    },
  });

  const measuredWidths = useDataTableHeaderWidths({
    resizing,
    el: tableScrollEl,
    columnIds: () => {
      return map(head(table.getHeaderGroups())?.headers, "column.id");
    },
    enabled: () => {
      return (
        merged.value.resizable === true ||
        columns.value.some((column) => {
          return !isUndefined(column.sticky);
        })
      );
    },
  });

  const headerViews = computed((): DataTableHeaderView[] => {
    const headerGroup = head(table.getHeaderGroups());

    return resolveDataTableHeaderViews({
      filters: models.filters.value,
      sorting: models.sorting.value,
      columnsById: columnsById.value,
      resizable: merged.value.resizable,
      measuredWidths: measuredWidths.value,
      columnRanges: columnRangesModel.value,
      columnSearch: models.columnSearch.value,
      stickyHeader: stickyHeaderEnabled.value,
      columnIds: (headerGroup?.headers ?? []).map((header) => {
        return header.column.id;
      }),
    });
  });

  const rowViews = computed((): DataTableRowView<T>[] => {
    const insets = getDataTableBodyInsets(headerViews.value);

    return pagedRows.value.map((row) => {
      // Only the rendered rows need their cells. A computed also builds them
      // again when a column reads reactive state.
      const cells = computed(() => {
        return resolveDataTableRowCells({
          insets,
          row: row.original,
          columnsById: columnsById.value,
          columnIds: row.getVisibleCells().map((cell) => {
            return cell.column.id;
          }),
        });
      });

      return {
        id: row.id,
        original: row.original,
        selected: isRowSelected(row.id),
        get cells() {
          return cells.value;
        },
        expanded: (models.expanded.value ?? []).includes(row.id),
      };
    });
  });

  const bodyRows = computed(() => {
    return getDataTableBodyRows(rowViews.value, expandEnabled.value);
  });

  const columnCount = computed(() => {
    return headerViews.value.length;
  });

  const showPerPage = computed(() => {
    return isDataTablePerPageEnabled(
      models.perPage.value,
      instance?.vnode.props?.["onUpdate:perPage"] !== undefined,
      Boolean(vueSlots.perPage),
    );
  });

  const resolvedPageCount = computed(() => {
    if (cursorPaged.value) {
      return undefined;
    }

    return getDataTableResolvedPageCount({
      perPage: models.perPage.value,
      clientPaged: clientPaged.value,
      pageCount: merged.value.pageCount,
      totalCount: merged.value.totalCount,
      filteredCount: searchedRows.value.length,
    });
  });

  const showSelected = computed(() => {
    return selectionEnabled.value;
  });

  const showPager = computed(() => {
    return (
      Boolean(vueSlots.pagination) ||
      cursorPaged.value ||
      resolvedPageCount.value !== undefined
    );
  });

  const showFooterBar = computed(() => {
    return showSelected.value || showPager.value || showPerPage.value;
  });

  const showEmpty = computed(() => {
    return rowViews.value.length === 0;
  });

  const rootBind = computed(() => {
    return mergePartBind(customProps.value?.root, rootInheritedAttrs.value, {
      class: cn({
        [!scrollBoxed.value ? (get(mergedClasses.value, "root") ?? "") : ""]:
          true,
      }),
    });
  });

  const hasEllipsisColumn = computed(() => {
    return headerViews.value.some((header) => header.ellipsis);
  });

  const fixedLayout = computed(() => {
    return (
      isVirtual.value ||
      hasEllipsisColumn.value ||
      merged.value.resizable === true
    );
  });

  const hasStickyColumns = computed(() => {
    return headerViews.value.some((header) => {
      return Boolean(header.stickyStyle);
    });
  });

  const stickyPing = ref({ end: false, start: false });

  let tableScrollObserver: undefined | ResizeObserver;

  function applyStickyPing(el: null | HTMLElement) {
    const next = el
      ? getDataTableStickyPing(el.scrollLeft, el.scrollWidth, el.clientWidth)
      : { end: false, start: false };

    if (
      stickyPing.value.end !== next.end ||
      stickyPing.value.start !== next.start
    ) {
      stickyPing.value = next;
    }
  }

  function bindTableScrollEl(el: null | HTMLElement) {
    tableScrollEl.value = el;
    tableScrollObserver?.disconnect();
    tableScrollObserver = undefined;
    applyStickyPing(el);

    if (!el || typeof ResizeObserver === "undefined") {
      return;
    }

    tableScrollObserver = new ResizeObserver(() => {
      applyStickyPing(el);
    });
    tableScrollObserver.observe(el);
  }

  function onTableScroll(event: Event) {
    const userOnScroll = customProps.value?.wrapper?.onScroll;

    if (isFunction(userOnScroll)) {
      userOnScroll(event);
    }

    const target = event.currentTarget;

    if (target instanceof HTMLElement) {
      applyStickyPing(target);
    }
  }

  function callWrapperVnodeHook(
    key: "onVnodeMounted" | "onVnodeUnmounted",
    vnode: VNode,
  ) {
    const hook = (
      customProps.value?.wrapper as
        undefined | Record<string, (vnode: VNode) => void>
    )?.[key];

    if (isFunction(hook)) {
      hook(vnode);
    }
  }

  function onTableRootMounted(vnode: VNode) {
    callWrapperVnodeHook("onVnodeMounted", vnode);

    const el = vnode.el;
    bindTableScrollEl(el instanceof HTMLElement ? el : null);
  }

  function onTableRootUnmounted(vnode: VNode) {
    callWrapperVnodeHook("onVnodeUnmounted", vnode);
    bindTableScrollEl(null);
  }

  onBeforeUnmount(() => {
    bindTableScrollEl(null);
  });

  const summaryCells = computed((): null | DataTableCellView[] => {
    return resolveDataTableSummaryCells({
      columns: columns.value,
      headers: headerViews.value,
      data: map(searchedRows.value, "original"),
    });
  });

  // The header row, the body rows and the summary row. Only a virtual table
  // needs it, because its rows are not all in the page.
  const ariaRowCount = computed(() => {
    if (!isVirtual.value || showEmpty.value) {
      return undefined;
    }

    return 1 + bodyRows.value.length + (summaryCells.value ? 1 : 0);
  });

  const tableProps = computed(() => {
    return {
      size: merged.value.size,
      variant: merged.value.variant,
      rounded: merged.value.rounded,
      full: merged.value.full !== false,
      striped: merged.value.striped === true,
      stickyHeader: stickyHeaderEnabled.value,
      hoverable: merged.value.hoverable === true,
      customProps: {
        root: {
          ...customProps.value?.wrapper,
          onScroll: onTableScroll,
          onVnodeMounted: onTableRootMounted,
          onVnodeUnmounted: onTableRootUnmounted,
        },
        table: {
          ...customProps.value?.table,
          "aria-rowcount": ariaRowCount.value,
          "aria-busy": merged.value.loading || undefined,
          style: [
            fixedLayout.value
              ? getDataTableMinWidthStyle(headerViews.value)
              : {},
            customProps.value?.table?.style,
          ],
        },
      },
      classes: {
        row: get(mergedClasses.value, "row"),
        body: get(mergedClasses.value, "body"),
        cell: get(mergedClasses.value, "cell"),
        head: get(mergedClasses.value, "head"),
        header: cn({
          "relative z-40":
            merged.value.loading && merged.value.loadingVariant === "bar",
          [get(mergedClasses.value, "header") ?? ""]: true,
        }),
        table: cn({
          "w-full table-fixed": fixedLayout.value,
          "border-separate border-spacing-0":
            hasStickyColumns.value && !stickyHeaderEnabled.value,
          [get(mergedClasses.value, "table") ?? ""]: true,
        }),
        root: cn({
          "overflow-auto": scrollBoxed.value,
          "max-h-[32rem]": isVirtual.value,
          [get(mergedClasses.value, "wrapper") ?? ""]: true,
          [scrollBoxed.value ? (get(mergedClasses.value, "root") ?? "") : ""]:
            true,
        }),
      },
    };
  });

  /**
   * Vue sets a number in `style` as it is, so the sticky offsets get their
   * `px` unit here.
   */
  function getColumnLayoutStyle(
    view: DataTableCellView | DataTableHeaderView,
    header = false,
  ) {
    const style = getDataTableColumnLayoutStyle(
      view,
      stickyHeaderEnabled.value,
      header,
    );

    return mapValues(style, (value, key) => {
      if ((key === "left" || key === "right") && isNumber(value)) {
        return `${value}px`;
      }

      return value;
    });
  }

  function getHeadAlign(header: DataTableHeaderView) {
    return getDataTableViewAlign(header);
  }

  function getCellAlign(cell: DataTableCellView) {
    return getDataTableViewAlign(cell);
  }

  function getHeadBind(header: DataTableHeaderView) {
    const isChrome = header.isSelection || header.isExpand;

    return mergePartBind(
      customProps.value?.head,
      {},
      {
        "data-column-id": header.id,
        style: getColumnLayoutStyle(header, true),
        "aria-sort": header.sortable ? header.ariaSort : undefined,
        class: cn({
          "min-w-0": true,
          "border-e-0": isChrome,
          "sticky z-20": Boolean(header.stickyStyle),
          relative: header.resizable && !header.stickyStyle,
          "after:hidden": isChrome,
          [get(variantItem.value, "cellStickyEdgeStart") ?? ""]:
            header.sticky === "start" &&
            header.stickyEdge &&
            stickyPing.value.start,
          [get(variantItem.value, "cellStickyEdgeEnd") ?? ""]:
            header.sticky === "end" &&
            header.stickyEdge &&
            stickyPing.value.end,
          [header.classes?.header ?? ""]: true,
        }),
      },
    );
  }

  function getCellBind(cell: DataTableCellView) {
    const isChrome = cell.isSelection || cell.isExpand;

    return mergePartBind(
      customProps.value?.cell,
      {},
      {
        style: getColumnLayoutStyle(cell),
        class: cn({
          "min-w-0": true,
          "overflow-hidden": cell.ellipsis,
          "border-e-0": isChrome,
          "after:hidden": isChrome,
          [get(variantItem.value, "cellSticky") ?? ""]: Boolean(
            cell.stickyStyle,
          ),
          [get(variantItem.value, "cellStickyEdgeStart") ?? ""]:
            cell.sticky === "start" &&
            cell.stickyEdge &&
            stickyPing.value.start,
          [get(variantItem.value, "cellStickyEdgeEnd") ?? ""]:
            cell.sticky === "end" && cell.stickyEdge && stickyPing.value.end,
          [cell.classes?.cell ?? ""]: true,
        }),
      },
    );
  }

  const toolbarBind = computed(() => {
    return mergePartBind(
      customProps.value?.toolbar,
      {},
      {
        class: cn({
          "@container/toolbar flex items-center justify-between gap-3 pb-3": true,
          [get(mergedClasses.value, "toolbar") ?? ""]: true,
        }),
      },
    );
  });

  const emptyBind = computed(() => {
    return mergePartBind(
      customProps.value?.empty,
      {},
      {
        class: cn({
          "w-full": true,
          [get(mergedClasses.value, "empty") ?? ""]: true,
        }),
      },
    );
  });

  const loadingBind = computed(() => {
    return mergePartBind(
      customProps.value?.loading,
      {},
      {
        class: cn({
          "absolute inset-0 z-30 bg-white/50 dark:bg-dark-800/50": true,
          "flex items-center justify-center":
            merged.value.loadingVariant !== "bar",
          [get(mergedClasses.value, "loading") ?? ""]: true,
        }),
      },
    );
  });

  const loadingBarBind = computed(() => {
    return mergePartBind(
      {},
      {},
      {
        class: cn({
          "pointer-events-none absolute inset-x-0 top-0 z-40": true,
        }),
      },
    );
  });

  const frameBind = computed(() => {
    return mergePartBind(
      {},
      {},
      {
        class: cn({
          "w-fit min-w-0 max-w-full": merged.value.full === false,
        }),
      },
    );
  });

  const chromeTextClass = computed(() => {
    return getDataTableChromeTextClass(merged.value.size, components.value);
  });

  const footerBind = computed(() => {
    return mergePartBind(
      customProps.value?.footer,
      {},
      {
        class: cn({
          "w-0 min-w-full": merged.value.full === false,
          "border-t border-dark-200 bg-dark-50 px-3 py-2.5 text-dark-600 dark:border-dark-700 dark:bg-dark-700/50 dark:text-dark-300": true,
          [getDataTableFooterTextClass(merged.value.size, components.value)]:
            true,
          [get(mergedClasses.value, "footer") ?? ""]: true,
        }),
      },
    );
  });

  const footerLayout = computed(() => {
    return getDataTableFooterLayout({
      showPager: showPager.value,
      showPerPage: showPerPage.value,
      showSelected: showSelected.value,
    });
  });

  const perPageLabelBind = computed(() => {
    return mergePartBind(
      {},
      {},
      cn({
        "whitespace-nowrap": true,
        [chromeTextClass.value]: true,
      }),
    );
  });

  const pageStatusBind = computed(() => {
    return mergePartBind(
      {},
      {},
      cn({
        "font-medium whitespace-nowrap": true,
        [chromeTextClass.value]: true,
      }),
    );
  });

  const selectedBind = computed(() => {
    return mergePartBind(
      customProps.value?.selected,
      {},
      {
        class: cn({
          grow: footerLayout.value.breakpoint === null,
          "@lg/footer:grow": footerLayout.value.breakpoint === "compact",
          "@2xl/footer:grow": footerLayout.value.breakpoint === "wide",
          "whitespace-nowrap text-dark-500 dark:text-dark-400": true,
          [chromeTextClass.value]: true,
          [get(mergedClasses.value, "selected") ?? ""]: true,
        }),
      },
    );
  });

  const selectAllBind = computed(() => {
    return mergePartBind(
      customProps.value?.selectAll,
      {},
      {
        class: cn({
          "mb-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-lg bg-dark-50 px-3 py-1.5 text-dark-600 dark:bg-dark-800/60 dark:text-dark-300": true,
          [chromeTextClass.value]: true,
          [get(mergedClasses.value, "selectAll") ?? ""]: true,
        }),
      },
    );
  });

  const footerBarBind = computed(() => {
    return mergePartBind(
      customProps.value?.footerBar,
      {},
      {
        class: cn({
          "@container/footer": true,
          "w-full": merged.value.full !== false,
          "w-0 min-w-full": merged.value.full === false,
          [get(mergedClasses.value, "footerBar") ?? ""]: true,
        }),
      },
    );
  });

  const paginationBind = computed(() => {
    return mergePartBind(
      {},
      {},
      {
        class: cn({
          "flex w-full items-center gap-3 py-3 [&>*]:shrink-0": true,
          "flex-row": footerLayout.value.breakpoint === null,
          "flex-col justify-center": footerLayout.value.breakpoint !== null,
          "@lg/footer:flex-row @lg/footer:flex-wrap @lg/footer:justify-between @lg/footer:[&>:last-child]:ml-auto":
            footerLayout.value.breakpoint === "compact",
          "@2xl/footer:flex-row @2xl/footer:flex-wrap @2xl/footer:justify-between @2xl/footer:[&>:last-child]:ml-auto":
            footerLayout.value.breakpoint === "wide",
          "justify-end": footerLayout.value.justify === "end",
          "justify-start": footerLayout.value.justify === "start",
          [get(mergedClasses.value, "pagination") ?? ""]: true,
        }),
      },
    );
  });

  function onToggleSort(columnId: string) {
    models.sorting.value = toggleDataTableSorting(
      models.sorting.value ?? null,
      columnId,
    );
  }

  function onChangePerPage(next: number) {
    models.perPage.value = next;

    if (models.page.value !== 1) {
      models.page.value = 1;
    }
  }

  function onFiltersChanged() {
    resetResultsSelection();

    if (models.page.value !== 1) {
      models.page.value = 1;
    }
  }

  function onChangeSearch(query: string) {
    models.search.value = query;
    onFiltersChanged();
  }

  const paginationSlotProps = computed((): DataTablePaginationSlotProps => {
    return getDataTablePaginationSlotProps({
      page: models.page.value,
      cursor: models.cursor?.value,
      cursorPaged: cursorPaged.value,
      count: resolvedPageCount.value,
      nextCursor: merged.value.nextCursor,
      prevCursor: merged.value.prevCursor,
      onPageChange: (nextPage) => {
        models.page.value = nextPage;
      },
      onCursorChange: (nextCursor) => {
        if (models.cursor) {
          models.cursor.value = nextCursor;
        }
      },
    });
  });

  const perPageSlotProps = computed((): DataTablePerPageSlotProps => {
    return {
      perPage: resolvedPerPage.value,
      onPerPageChange: onChangePerPage,
      options: getDataTablePerPageSelectOptions(
        resolvedPerPage.value,
        merged.value.perPageOptions,
      ),
    };
  });

  function onCommitColumnFilter(
    columnId: string,
    values: string[],
    query: string,
    range: DataTableColumnRange,
  ) {
    const column = get(columnsById.value, columnId) as
      undefined | DataTableColumn<T>;

    // Apply with nothing changed keeps the page and "every result".
    let changed = false;

    if (column?.filters && column.filters.length > 0) {
      const filters = models.filters.value;
      const next = setDataTableColumnFilter(filters, columnId, values);

      if (!isEqual(next, filters ?? {})) {
        changed = true;
        models.filters.value = next;
      }
    }

    if (isDataTableColumnSearchable(column)) {
      const columnSearch = models.columnSearch.value;
      const next = setDataTableColumnSearch(columnSearch, columnId, query);

      if (!isEqual(next, columnSearch ?? {})) {
        changed = true;
        models.columnSearch.value = next;
      }
    }

    if (isDataTableColumnRanged(column)) {
      const columnRanges = columnRangesModel.value;
      const next = setDataTableColumnRange(columnRanges, columnId, range);

      if (!isEqual(next, columnRanges ?? {})) {
        changed = true;
        columnRangesModel.value = next;
      }
    }

    if (changed) {
      onFiltersChanged();
    }
  }

  function onRemoveColumnFilter(columnId: string) {
    if (isDataTableColumnFiltered(models.filters.value, columnId)) {
      models.filters.value = setDataTableColumnFilter(
        models.filters.value,
        columnId,
        [],
      );
    }

    if (isDataTableColumnSearched(models.columnSearch.value, columnId)) {
      models.columnSearch.value = setDataTableColumnSearch(
        models.columnSearch.value,
        columnId,
        "",
      );
    }

    if (isDataTableColumnRangeSet(columnRangesModel.value, columnId)) {
      columnRangesModel.value = setDataTableColumnRange(
        columnRangesModel.value,
        columnId,
        {},
      );
    }

    onFiltersChanged();
  }

  function onClearColumnFilters() {
    if (!isEmpty(models.filters.value)) {
      models.filters.value = {};
    }

    if (!isEmpty(models.columnSearch.value)) {
      models.columnSearch.value = {};
    }

    if (!isEmpty(columnRangesModel.value)) {
      columnRangesModel.value = {};
    }

    onFiltersChanged();
  }

  const {
    chips: activeFilters,
    rowRef: activeFiltersRef,
    searchRef: toolbarSearchRef,
    onClear: onClearActiveFilters,
    onRemove: onRemoveActiveFilter,
  } = useDataTableActiveFilters({
    columns: () => columns.value,
    onClear: onClearColumnFilters,
    onRemove: onRemoveColumnFilter,
    hiddenColumns: () => hiddenColumns.value,
    filters: () => models.filters.value ?? {},
    columnRanges: () => columnRangesModel.value ?? {},
    columnSearch: () => models.columnSearch.value ?? {},
    enabled: () => merged.value.showActiveFilters === true,
  });

  const activeFiltersBind = computed(() => {
    return mergePartBind(
      customProps.value?.activeFilters,
      {},
      {
        class: cn({
          "flex flex-wrap items-center gap-2 pb-3": true,
          [get(mergedClasses.value, "activeFilters") ?? ""]: true,
        }),
      },
    );
  });

  function onToggleExpand(rowId: string, expanded: boolean) {
    models.expanded.value = toggleDataTableRowExpansion(
      models.expanded.value ?? [],
      rowId,
      expanded,
    );
  }

  function onToggleColumnVisibility(columnId: string, hide: boolean) {
    models.hiddenColumns.value = toggleDataTableColumnVisibility(
      models.hiddenColumns.value ?? [],
      columnId,
      hide,
      map(columns.value, "id"),
    );
  }

  function onHiddenColumnsChange(ids: string[]) {
    models.hiddenColumns.value = ids;
  }

  const visibilityItems = computed((): DataTableVisibilityItem[] => {
    return resolveDataTableVisibilityItems(columns.value, hiddenColumns.value);
  });

  const showSearch = computed(() => {
    return isDataTableSearchEnabled(
      models.search.value,
      instance?.vnode.props?.["onUpdate:search"] !== undefined,
      vueSlots.search !== undefined,
      merged.value.showSearch,
    );
  });

  const actionGroups = computed(() => {
    return merged.value.actions ?? EMPTY_ACTIONS;
  });

  const showActions = computed(() => {
    return actionGroups.value.length > 0;
  });

  const showToolbar = computed(() => {
    return (
      showSearch.value ||
      showActions.value ||
      visibilityEnabled.value ||
      Boolean(vueSlots.toolbar) ||
      Boolean(vueSlots.toolbarActions)
    );
  });

  function getActionContext(): DataTableActionContext {
    return {
      clearSelection,
      selection: selectionIds.value,
      search: models.search.value ?? "",
      filters: models.filters.value ?? {},
      resultsSelection: resultsValue.value,
      sorting: models.sorting.value ?? null,
      columnRanges: columnRangesModel.value ?? {},
      columnSearch: models.columnSearch.value ?? {},
    };
  }

  return {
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
    tableScrollEl,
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
    onColumnOrderChange: (order: string[]) => {
      columnOrderModel.value = order;
    },
    loadingBar: computed(() => {
      return merged.value.loadingVariant === "bar";
    }),
  };
}
