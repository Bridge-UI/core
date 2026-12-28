// ** External Imports
import { isNil, isNumber, isString, sumBy } from "es-toolkit/compat";

// ** Local Imports
import {
  DATATABLE_EXPAND_COLUMN_ID,
  DATATABLE_MIN_COLUMN_WIDTH_PX,
  DATATABLE_MIN_WIDTH_VAR,
  DATATABLE_SELECTION_COLUMN_ID,
  DATATABLE_STICKY_WIDTH_PX,
  getDataTableAriaSort,
  getDataTableColumnAccessor,
  getDataTableColumnCssWidth,
  getDataTableColumnFilterValues,
  getDataTableColumnRange,
  getDataTableColumnSearch,
  getDataTableColumnWidthPx,
  getDataTableDefaultCellContent,
  getDataTableSortIcon,
  getDataTableStickyInsets,
  isDataTableColumnFilterable,
  isDataTableColumnFiltered,
  isDataTableColumnRangeSet,
  isDataTableColumnResizable,
  isDataTableColumnSearchable,
  isDataTableColumnSearched,
  isDataTableRangeSet,
  type DataTableAriaSort,
  type DataTableColumnBase,
  type DataTableColumnClasses,
  type DataTableColumnRange,
  type DataTableColumnRanges,
  type DataTableColumnRangeType,
  type DataTableColumnSearch,
  type DataTableFilterOption,
  type DataTableFilters,
  type DataTableSortIcon,
  type DataTableSorting,
  type DataTableStickyEdge,
  type DataTableStickyInset,
} from "@/Domain/dataTable";

/**
 * Column fields read when building header, body, and summary views.
 * `TNode` is the framework's renderable type (`ReactNode`, `VNodeChild`, …);
 * `TAlign` is the column's (possibly extended) alignment token.
 */
export type DataTableViewColumn<
  T = unknown,
  TNode = unknown,
  TAlign extends string = string,
> = Omit<DataTableColumnBase<T>, "align"> & {
  /**
   * Text alignment for the header and cells.
   */
  align?: TAlign;

  /**
   * Cell renderer. Defaults to the accessor value as text.
   */
  cell?: (row: T) => TNode;

  /**
   * Header content.
   */
  header: TNode;

  /**
   * Footer summary renderer, called with every row matching search/filters.
   */
  summary?: (data: T[]) => TNode;
};

/**
 * Layout fields shared by header, body, and summary cell views.
 */
type DataTableColumnLayoutView<TAlign extends string = string> = {
  align?: TAlign;
  classes?: DataTableColumnClasses;
  ellipsis: boolean;
  id: string;
  isExpand: boolean;
  isSelection: boolean;
  sticky?: DataTableStickyEdge;
  stickyEdge: boolean;
  stickyStyle?: DataTableStickyInset["style"];
  width?: number | string;
};

/**
 * Render-ready header cell: sort, filter, search, and sticky state.
 */
export type DataTableHeaderView<
  TNode = unknown,
  TAlign extends string = string,
> = DataTableColumnLayoutView<TAlign> & {
  ariaSort: DataTableAriaSort;
  filterable: boolean;
  filterActive: boolean;
  filterMultiple: boolean;
  filterOptions: DataTableFilterOption[];
  filterValues: string[];
  header: TNode | undefined;
  hideable: boolean;
  label: string;
  maxWidth?: number;
  minWidth: number;
  range?: DataTableColumnRangeType;
  rangeValue: DataTableColumnRange;
  resizable: boolean;
  searchable: boolean;
  searchQuery: string;
  sortable: boolean;
  sortIcon: DataTableSortIcon;
  widthPx?: number;
};

/**
 * Render-ready body or summary cell.
 */
export type DataTableCellView<
  TNode = unknown,
  TAlign extends string = string,
> = DataTableColumnLayoutView<TAlign> & {
  content: null | TNode | string;
  tooltip?: string;
  value?: unknown;
};

/**
 * Item in the column visibility menu.
 */
export type DataTableVisibilityItem = {
  hidden: boolean;
  hideable: boolean;
  id: string;
  label: string;
  sticky?: DataTableStickyEdge;
};

/**
 * One chip in the active filters row.
 */
export type DataTableActiveFilter = {
  /**
   * Column id.
   */
  id: string;

  /**
   * Column label: a string header, or the column id.
   */
  label: string;

  /**
   * What the column is filtered by: option labels, the quoted search and the
   * range, joined by commas.
   */
  value: string;
};

/**
 * Inline style for a header or body cell: width plus sticky offsets.
 */
export type DataTableColumnLayoutStyle = {
  left?: number;
  maxWidth?: string;
  position?: "sticky";
  right?: number;
  top?: number;
  width?: string;
  zIndex?: number;
};

/**
 * Builds header views for the visible `columnIds` (in render order).
 * Sticky z-index stacks above body cells, and above sticky headers when
 * `stickyHeader` is on.
 */
export function resolveDataTableHeaderViews<
  T,
  TNode,
  TAlign extends string = string,
>({
  filters,
  sorting,
  columnIds,
  resizable,
  columnsById,
  columnRanges,
  columnSearch,
  stickyHeader,
  measuredWidths,
}: {
  columnIds: readonly string[];
  columnRanges?: DataTableColumnRanges;
  columnsById: Readonly<
    Record<string, undefined | DataTableViewColumn<T, TNode, TAlign>>
  >;
  columnSearch?: DataTableColumnSearch;
  filters?: DataTableFilters;
  measuredWidths?: Readonly<Record<string, number>>;
  resizable?: boolean;
  sorting?: DataTableSorting;
  stickyHeader: boolean;
}): DataTableHeaderView<TNode, TAlign>[] {
  const metas = columnIds.map((id) => {
    const column = columnsById[id];

    return {
      id,
      column,
      width: column?.width,
      sticky: column?.sticky,
      widthPx: measuredWidths?.[id],
      isExpand: id === DATATABLE_EXPAND_COLUMN_ID,
      isSelection: id === DATATABLE_SELECTION_COLUMN_ID,
    };
  });
  const insets = getDataTableStickyInsets(metas, stickyHeader ? 20 : 10);

  return metas.map((meta, index) => {
    const inset = insets[meta.id] as undefined | DataTableStickyInset;
    const ariaSort = meta.column?.sortable
      ? getDataTableAriaSort(sorting ?? null, meta.id)
      : "none";

    return {
      ariaSort,
      id: meta.id,
      width: meta.width,
      sticky: inset?.sticky,
      widthPx: meta.widthPx,
      isExpand: meta.isExpand,
      range: meta.column?.range,
      align: meta.column?.align,
      stickyStyle: inset?.style,
      header: meta.column?.header,
      classes: meta.column?.classes,
      isSelection: meta.isSelection,
      maxWidth: meta.column?.maxWidth,
      stickyEdge: inset?.edge === true,
      ellipsis: meta.column?.ellipsis === true,
      sortable: meta.column?.sortable === true,
      sortIcon: getDataTableSortIcon(ariaSort),
      hideable: meta.column?.hideable !== false,
      filterOptions: meta.column?.filters ?? [],
      filterable: isDataTableColumnFilterable(meta.column),
      searchable: isDataTableColumnSearchable(meta.column),
      filterMultiple: meta.column?.filterMultiple !== false,
      rangeValue: getDataTableColumnRange(columnRanges, meta.id),
      searchQuery: getDataTableColumnSearch(columnSearch, meta.id),
      filterValues: getDataTableColumnFilterValues(filters, meta.id),
      minWidth: meta.column?.minWidth ?? DATATABLE_MIN_COLUMN_WIDTH_PX,
      label: meta.column ? getDataTableColumnLabel(meta.column) : meta.id,
      resizable:
        index < metas.length - 1 &&
        isDataTableColumnResizable(resizable, meta.column),
      filterActive:
        isDataTableColumnFiltered(filters, meta.id) ||
        isDataTableColumnSearched(columnSearch, meta.id) ||
        isDataTableColumnRangeSet(columnRanges, meta.id),
    };
  });
}

/**
 * Sticky insets for body cells, derived from the header views (z-index 1).
 */
export function getDataTableBodyInsets(
  headers: readonly DataTableHeaderView<unknown>[],
): Record<string, DataTableStickyInset> {
  return getDataTableStickyInsets(
    headers.map((header) => {
      return {
        id: header.id,
        width: header.width,
        sticky: header.sticky,
        widthPx: header.widthPx,
        isExpand: header.isExpand,
        isSelection: header.isSelection,
      };
    }),
    1,
  );
}

/**
 * Builds the body cells of `row` for the visible `columnIds`. Ellipsis
 * columns get the accessor text as `tooltip`.
 */
export function resolveDataTableRowCells<
  T,
  TNode,
  TAlign extends string = string,
>({
  row,
  insets,
  columnIds,
  columnsById,
}: {
  columnIds: readonly string[];
  columnsById: Readonly<
    Record<string, undefined | DataTableViewColumn<T, TNode, TAlign>>
  >;
  insets: Readonly<Record<string, DataTableStickyInset>>;
  row: T;
}): DataTableCellView<TNode, TAlign>[] {
  return columnIds.map((id) => {
    const column = columnsById[id];
    const inset = insets[id] as undefined | DataTableStickyInset;
    const accessor = column
      ? getDataTableColumnAccessor(row, column)
      : undefined;
    const tooltip =
      column?.ellipsis === true && !isNil(accessor) && accessor !== ""
        ? String(accessor)
        : undefined;

    return {
      id,
      tooltip,
      value: accessor,
      width: column?.width,
      align: column?.align,
      sticky: inset?.sticky,
      classes: column?.classes,
      stickyStyle: inset?.style,
      stickyEdge: inset?.edge === true,
      ellipsis: column?.ellipsis === true,
      isExpand: id === DATATABLE_EXPAND_COLUMN_ID,
      isSelection: id === DATATABLE_SELECTION_COLUMN_ID,
      content: column?.cell
        ? column.cell(row)
        : getDataTableDefaultCellContent(accessor),
    };
  });
}

/**
 * Builds the footer summary row, or `null` when no column has `summary`.
 * Chrome columns (selection / expand) stay empty.
 */
export function resolveDataTableSummaryCells<
  T,
  TNode,
  TAlign extends string = string,
>({
  data,
  headers,
  columns,
}: {
  columns: readonly DataTableViewColumn<T, TNode, TAlign>[];
  data: T[];
  headers: readonly DataTableHeaderView<TNode, TAlign>[];
}): null | DataTableCellView<TNode, TAlign>[] {
  const hasSummary = columns.some((column) => {
    return column.summary !== undefined;
  });

  if (!hasSummary) {
    return null;
  }

  return headers.map((header) => {
    const column = columns.find((item) => item.id === header.id);

    return {
      id: header.id,
      ellipsis: false,
      value: undefined,
      tooltip: undefined,
      width: header.width,
      align: header.align,
      sticky: header.sticky,
      classes: header.classes,
      isExpand: header.isExpand,
      stickyEdge: header.stickyEdge,
      stickyStyle: header.stickyStyle,
      isSelection: header.isSelection,
      content:
        header.isSelection || header.isExpand
          ? null
          : (column?.summary?.(data) ?? null),
    };
  });
}

/**
 * Items for the column visibility menu. String headers are used as labels;
 * other headers fall back to the column id.
 */
export function resolveDataTableVisibilityItems(
  columns: readonly Pick<
    DataTableViewColumn,
    "id" | "header" | "sticky" | "hideable"
  >[],
  hiddenColumns: readonly string[],
): DataTableVisibilityItem[] {
  return columns.map((column) => {
    return {
      id: column.id,
      sticky: column.sticky,
      hideable: column.hideable !== false,
      label: getDataTableColumnLabel(column),
      hidden: hiddenColumns.includes(column.id),
    };
  });
}

/**
 * Text that names a column: a string header, or the column id.
 */
export function getDataTableColumnLabel(
  column: Pick<DataTableViewColumn, "id" | "header">,
): string {
  return isString(column.header) ? column.header : column.id;
}

/**
 * Label of the option with `value` in a filter option tree, or `value` when
 * no option has it.
 */
function getDataTableFilterOptionLabel(
  options: readonly DataTableFilterOption[],
  value: string,
): string {
  for (const option of options) {
    if (option.children && option.children.length > 0) {
      const label = getDataTableFilterOptionLabel(option.children, value);

      if (label !== value) {
        return label;
      }
    } else if (option.value === value) {
      return option.label;
    }
  }

  return value;
}

/**
 * Text of a range: "100 – 200", or one end through `resolveMessage`
 * ("from {{value}}", "to {{value}}").
 */
function getDataTableRangeText(
  range: DataTableColumnRange,
  format: (value: Date | number) => string,
  resolveMessage: (message: string, params: Record<string, string>) => string,
): string {
  if (!isNil(range.from) && !isNil(range.to)) {
    return `${format(range.from)} – ${format(range.to)}`;
  }

  if (!isNil(range.from)) {
    return resolveMessage("from {{value}}", { value: format(range.from) });
  }

  return resolveMessage("to {{value}}", { value: format(range.to as number) });
}

/**
 * Chips of the active filters row, one per filtered column, in column order.
 * A column search only counts while its column is visible, since a hidden
 * column stops searching. `formatDate` formats the ends of a date range.
 */
export function resolveDataTableActiveFilters<T>({
  columns,
  filters,
  formatDate,
  columnRanges,
  columnSearch,
  hiddenColumns,
  resolveMessage,
}: {
  columnRanges?: DataTableColumnRanges;
  columns: readonly Pick<
    DataTableViewColumn<T>,
    "id" | "range" | "header" | "filters"
  >[];
  columnSearch?: DataTableColumnSearch;
  filters?: DataTableFilters;
  formatDate: (date: Date) => string;
  hiddenColumns?: readonly string[];
  resolveMessage: (message: string, params: Record<string, string>) => string;
}): DataTableActiveFilter[] {
  return columns.flatMap((column) => {
    const parts = getDataTableColumnFilterValues(filters, column.id).map(
      (value) => {
        return getDataTableFilterOptionLabel(column.filters ?? [], value);
      },
    );

    if (
      !hiddenColumns?.includes(column.id) &&
      isDataTableColumnSearched(columnSearch, column.id)
    ) {
      parts.push(
        `“${getDataTableColumnSearch(columnSearch, column.id).trim()}”`,
      );
    }

    const range = getDataTableColumnRange(columnRanges, column.id);

    if (column.range && isDataTableRangeSet(range)) {
      const format = (value: Date | number) => {
        return column.range === "date"
          ? formatDate(new Date(value))
          : String(value);
      };

      parts.push(getDataTableRangeText(range, format, resolveMessage));
    }

    if (parts.length === 0) {
      return [];
    }

    return [
      {
        id: column.id,
        value: parts.join(", "),
        label: getDataTableColumnLabel(column),
      },
    ];
  });
}

/**
 * Space in px a column keeps in a fixed layout: its width or, without one, its
 * `minWidth`, never below {@link DATATABLE_STICKY_WIDTH_PX}.
 */
export function getDataTableColumnReservedPx(
  view: Pick<
    DataTableHeaderView<unknown>,
    "width" | "isExpand" | "minWidth" | "isSelection"
  >,
): number {
  const isChrome = view.isExpand || view.isSelection;

  if (isNil(view.width) && !isChrome) {
    return Math.max(view.minWidth, DATATABLE_STICKY_WIDTH_PX);
  }

  return getDataTableColumnWidthPx(view.width, isChrome);
}

/**
 * Minimum width in px of a table with a fixed layout. Below it the table
 * scrolls, instead of squeezing the columns that have no width.
 */
export function getDataTableMinWidthPx(
  headers: readonly DataTableHeaderView<unknown>[],
): number {
  return sumBy(headers, getDataTableColumnReservedPx);
}

/**
 * Inline style with the minimum width of a table with a fixed layout. The
 * value goes in a CSS variable, so a resize drag can change it.
 */
export function getDataTableMinWidthStyle(
  headers: readonly DataTableHeaderView<unknown>[],
): { minWidth: string } {
  return {
    minWidth: `max(100%, var(${DATATABLE_MIN_WIDTH_VAR}))`,
    [DATATABLE_MIN_WIDTH_VAR]: `${getDataTableMinWidthPx(headers)}px`,
  } as { minWidth: string };
}

/**
 * Whether the content of a body cell is plain text in a column that does not
 * grow with it, so the text ends in an ellipsis instead of covering the next
 * column.
 */
export function isDataTableCellClipped(
  cell: Pick<DataTableCellView, "width" | "content">,
  fixedLayout: boolean,
): boolean {
  return (
    (fixedLayout || !isNil(cell.width)) &&
    (isString(cell.content) || isNumber(cell.content))
  );
}

/**
 * Resolved text alignment: chrome columns (selection / expand) are centered.
 */
export function getDataTableViewAlign<TAlign extends string>(view: {
  align?: TAlign;
  isExpand: boolean;
  isSelection: boolean;
}): TAlign | "start" | "center" {
  return view.isSelection || view.isExpand ? "center" : (view.align ?? "start");
}

/**
 * Inline style for a header (`header: true`) or body cell: CSS width, sticky
 * column offsets, and sticky-header positioning.
 */
export function getDataTableColumnLayoutStyle(
  view: {
    isExpand: boolean;
    isSelection: boolean;
    stickyStyle?: DataTableStickyInset["style"];
    width?: number | string;
  },
  stickyHeader: boolean,
  header = false,
): DataTableColumnLayoutStyle {
  const width = getDataTableColumnCssWidth(
    view.width,
    view.isExpand || view.isSelection,
  );
  const headerSticky = header && stickyHeader;

  return {
    ...(width ? { width, maxWidth: width } : {}),
    ...view.stickyStyle,
    ...(header && view.stickyStyle && !headerSticky ? { zIndex: 20 } : {}),
    ...(headerSticky
      ? {
          top: 0,
          position: "sticky",
          zIndex: view.stickyStyle ? 20 : 11,
        }
      : {}),
  };
}
