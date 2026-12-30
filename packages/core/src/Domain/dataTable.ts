// ** External Imports
import {
  clamp,
  compact,
  difference,
  drop,
  findLast,
  findLastIndex,
  fromPairs,
  get,
  intersection,
  isArray,
  isDate,
  isEmpty,
  isNil,
  isNumber,
  isString,
  isUndefined,
  map,
  memoize,
  omit,
  omitBy,
  take,
  union,
  without,
} from "es-toolkit/compat";

// ** Local Imports
import { defaultNativeDateAdapter, type DateAdapter } from "@/Adapters/date";
import type { BridgeUIComponentsConfig } from "@/Config/types";
import type { PaginationCursor } from "@/Domain/pagination";
import { sizeProps as labelSizeProps } from "@/Tokens/Label";
import { sizeProps as tableSizeProps } from "@/Tokens/Table";
import { mergeBridgeUILayeredClasses } from "@/Utils/merge";

/**
 * Internal column id for the row-expand control column.
 */
export const DATATABLE_EXPAND_COLUMN_ID = "__bridge-expand";

/**
 * Internal column id for the selection checkbox column.
 */
export const DATATABLE_SELECTION_COLUMN_ID = "__bridge-selection";

/**
 * Width in px used for expand/selection tracks when computing sticky offsets.
 */
export const DATATABLE_CHROME_COLUMN_WIDTH_PX = 48;

/**
 * Fallback width in px for sticky columns without a parseable `width`.
 */
export const DATATABLE_STICKY_WIDTH_PX = 120;

/**
 * Ringed square controls for DataTablePagination.
 */
export const DATATABLE_PAGINATION_ITEM_CLASS =
  "ring-1 ring-inset ring-dark-300 text-dark-700 hover:bg-dark-500/5 dark:ring-dark-600 dark:text-dark-200 dark:hover:bg-dark-500/10";

/**
 * Isolated icon-button list spacing for DataTablePagination.
 */
export const DATATABLE_PAGINATION_LIST_CLASS = "gap-2";

/** Default page size options for the built-in per-page Select. */
export const DATATABLE_PER_PAGE_OPTIONS = [10, 25, 50, 100] as const;

/** CSS variable with the minimum width of a table with a fixed layout. */
export const DATATABLE_MIN_WIDTH_VAR = "--bridge-data-table-min-width";

/** Minimum width of a resizable column, in px, when it sets no `minWidth`. */
export const DATATABLE_MIN_COLUMN_WIDTH_PX = 64;

/** Width change, in px, of one arrow key on a resize handle. */
export const DATATABLE_RESIZE_STEP_PX = 16;

/** Fallback page size when `perPage` is missing or invalid. */
export const DEFAULT_DATATABLE_PER_PAGE = 10;

/** Development warning for {@link isDataTablePagingAmbiguous}. */
export const DATATABLE_AMBIGUOUS_PAGING_WARNING =
  "[Bridge UI] DataTable received cursor props together with `page` and `pageCount` / `totalCount`. Cursor paging wins; pass one paging mode.";

/**
 * Controlled sort: one column, or `null` when unsorted.
 */
export type DataTableSorting = null | {
  /**
   * Whether the sort is descending.
   */
  desc: boolean;

  /**
   * Sorted column id.
   */
  id: string;
};

/**
 * One option in a column filter menu. `children` render as a nested group.
 */
export type DataTableFilterOption = {
  /**
   * Nested options shown in a submenu.
   */
  children?: DataTableFilterOption[];

  /**
   * Visible label in the filter menu.
   */
  label: string;

  /**
   * Value stored in `filters[columnId]` when selected.
   */
  value: string;
};

/**
 * Controlled column filters: column id → selected option values.
 */
export type DataTableFilters = Record<string, string[]>;

/**
 * Controlled per-column text search: column id → query.
 */
export type DataTableColumnSearch = Record<string, string>;

/**
 * Controlled column widths: column id → width in px. Wins over the `width`
 * of the column.
 */
export type DataTableColumnWidths = Record<string, number>;

/**
 * Kind of range a column filters by: numbers or dates.
 */
export type DataTableColumnRangeType = "date" | "number";

/**
 * Range for one column. Both ends are optional and inclusive; a date `to`
 * includes the whole day.
 */
export type DataTableColumnRange = {
  /**
   * Lower end.
   */
  from?: Date | number;

  /**
   * Upper end.
   */
  to?: Date | number;
};

/**
 * Controlled column ranges: column id → range.
 */
export type DataTableColumnRanges = Record<string, DataTableColumnRange>;

/**
 * Per-column cell slot props (`#item.{id}` / `slots.item[id]`).
 */
export type DataTableItemSlotProps<T> = {
  /**
   * Column id for the current cell.
   */
  id: string;

  /**
   * Current data row.
   */
  row: T;

  /**
   * Column accessor value (`accessor` or `row[id]`).
   */
  value: unknown;
};

/**
 * How `loading` is shown.
 *
 * `overlay` dims the table and centers a spin. `bar` dims the table and draws
 * a progress line under the header.
 */
export type DataTableLoadingVariant = "bar" | "overlay";

/**
 * Row selection chrome: radios (`single`) or checkboxes (`multiple`).
 */
export type DataTableSelectionMode = "single" | "multiple";

/**
 * Pin a column to the inline start or end while the table scrolls.
 */
export type DataTableStickyEdge = "end" | "start";

/**
 * Stick header cells. `true` pins to the page; `"boxed"` pins inside the
 * table wrapper (set a max height on `classes.wrapper`).
 */
export type DataTableStickyHeader = "boxed" | boolean;

/**
 * Whether sticky column edge shadows should show.
 *
 * Start pins sit in their natural place at `scrollLeft === 0`. End pins sit in
 * their natural place when the scrollport is at the end.
 */
export type DataTableStickyPing = {
  /**
   * Shadow on the first end-pinned column (not yet scrolled to the end).
   */
  end: boolean;

  /**
   * Shadow on the last start-pinned column (scrolled away from the start).
   */
  start: boolean;
};

/**
 * Sticky insets for one visible column.
 */
export type DataTableStickyInset = {
  /**
   * Whether this column is the last start pin or the first end pin.
   */
  edge: boolean;

  /**
   * Resolved sticky edge after chrome auto-pin.
   */
  sticky?: DataTableStickyEdge;

  /**
   * `position: sticky` plus `left` / `right` offsets.
   */
  style?: {
    left?: number;
    position: "sticky";
    right?: number;
    zIndex: number;
  };
};

/**
 * Extra classes for a column's header cell and body/footer cells.
 */
export type DataTableColumnClasses = {
  /**
   * Classes merged onto body and footer cells.
   *
   * @default undefined
   */
  cell?: string;

  /**
   * Classes merged onto the header cell.
   *
   * @default undefined
   */
  header?: string;
};

/**
 * Shared column fields. Framework packages add `header` / `cell` renderers.
 */
export type DataTableColumnBase<T> = {
  /**
   * Value used for client-side sorting and filtering. Defaults to `row[id]`.
   */
  accessor?: (row: T) => unknown;

  /**
   * Text alignment for the header and cells.
   */
  align?: "end" | "start" | "center";

  /**
   * Extra classes for this column's header and cells. Use width utilities
   * here for breakpoint-based sizing. Inline `width` still wins over class
   * width when both are set.
   *
   * @default undefined
   */
  classes?: DataTableColumnClasses;

  /**
   * Truncate overflowing cell text and show the full value in a tooltip.
   *
   * @default false
   */
  ellipsis?: boolean;

  /**
   * When false, the filter menu allows only one value. Default is multiple.
   *
   * @default true
   */
  filterMultiple?: boolean;

  /**
   * Filter menu options. Presence enables the header filter trigger.
   */
  filters?: DataTableFilterOption[];

  /**
   * When false, the column cannot be toggled in the columns menu.
   *
   * @default true
   */
  hideable?: boolean;

  /**
   * Stable column id (also the default accessor key).
   */
  id: string;

  /**
   * Largest width, in px, the column can be resized to.
   *
   * @default undefined
   */
  maxWidth?: number;

  /**
   * Smallest width, in px, the column can be resized to.
   *
   * @default 64
   */
  minWidth?: number;

  /**
   * Adds "From" and "To" fields to the filter menu, for numbers or dates. The
   * range is stored in `columnRanges[id]`.
   *
   * @default undefined
   */
  range?: DataTableColumnRangeType;

  /**
   * When false, the column keeps its width while the table is `resizable`.
   *
   * @default true
   */
  resizable?: boolean;

  /**
   * When true, the header filter menu includes a text search for this column,
   * and the toolbar search includes this column. The per-column query is
   * stored in `columnSearch[id]`, not used to filter menu options.
   *
   * @default false
   */
  searchable?: boolean;

  /**
   * Whether the column can be sorted.
   */
  sortable?: boolean;

  /**
   * Pin the column while the grid scrolls horizontally.
   */
  sticky?: DataTableStickyEdge;

  /**
   * Optional column width as a CSS grid track (`px` number or CSS length).
   */
  width?: number | string;
};

/**
 * `aria-sort` value for a header cell.
 */
export type DataTableAriaSort = "none" | "ascending" | "descending";

/**
 * Semantic icon for a sortable header given its `aria-sort`.
 */
export type DataTableSortIcon = "chevronUp" | "chevronDown" | "chevronUpDown";

/**
 * Footer bar layout for selection / per-page / pager clusters.
 */
export type DataTableFooterLayout = {
  /**
   * Footer container size from which stacked clusters share one row:
   * `"compact"` for two clusters, `"wide"` for three. `null` when a single
   * cluster never stacks. Resolved in CSS (container query), so SSR matches
   * the client.
   */
  breakpoint: null | "wide" | "compact";

  /**
   * `justify-*` alignment while clusters share a row.
   */
  justify: "end" | "start" | "between";
};

/**
 * Resolves the size of the chrome controls (toolbar search and buttons,
 * footer pagination, selection checkboxes) from the DataTable `size`.
 */
export function getDataTableControlSize(size: string | undefined): "md" | "sm" {
  return size === "lg" ? "md" : "sm";
}

/**
 * Font-size classes for the chrome text (rows-per-page label, page status,
 * selection summary): the Label scale at {@link getDataTableControlSize}, so
 * it matches the footer Select and Pagination. Follows registry
 * `Label.tokens.size`.
 */
export function getDataTableChromeTextClass(
  size: string | undefined,
  components?: null | BridgeUIComponentsConfig,
): string {
  const classes = mergeBridgeUILayeredClasses(
    labelSizeProps,
    get(components, ["Label", "tokens", "size"]),
  );

  return get(classes, getDataTableControlSize(size)) ?? "";
}

/**
 * Font-size classes for the footer region below the table: the table text
 * size for the DataTable `size`. Follows registry `Table.tokens.size`.
 */
export function getDataTableFooterTextClass(
  size: string | undefined,
  components?: null | BridgeUIComponentsConfig,
): string {
  const classes = mergeBridgeUILayeredClasses(
    tableSizeProps,
    get(components, ["Table", "tokens", "size"]),
  );

  return (
    get(classes, [size ?? "md", "table"]) ?? get(classes, ["md", "table"]) ?? ""
  );
}

/**
 * Resolves flex alignment and the stacking breakpoint for the DataTable
 * chrome footer.
 */
export function getDataTableFooterLayout(input: {
  showPager: boolean;
  showPerPage: boolean;
  showSelected: boolean;
}): DataTableFooterLayout {
  const clusterCount =
    Number(input.showSelected) +
    Number(input.showPerPage) +
    Number(input.showPager);

  if (clusterCount >= 3) {
    return { breakpoint: "wide", justify: "between" };
  }

  if (clusterCount === 2) {
    return { justify: "between", breakpoint: "compact" };
  }

  if (input.showSelected) {
    return { breakpoint: null, justify: "start" };
  }

  return { justify: "end", breakpoint: null };
}

/**
 * Total used in the selection summary (`selected of total`).
 * Prefers `totalCount` (server), otherwise every row in `rows`: the selection
 * keeps rows that a search or a filter hides, so the filtered count could be
 * smaller than the selected one.
 */
export function getDataTableSelectionTotal(input: {
  rowCount: number;
  totalCount?: number;
}): number {
  if (!isNil(input.totalCount)) {
    return input.totalCount;
  }

  return input.rowCount;
}

/**
 * `aria-sort` for `columnId` given the current sort.
 */
export function getDataTableAriaSort(
  sorting: DataTableSorting,
  columnId: string,
): DataTableAriaSort {
  if (!sorting || sorting.id !== columnId) {
    return "none";
  }

  return sorting.desc ? "descending" : "ascending";
}

/**
 * Semantic sort icon for a header cell.
 */
export function getDataTableSortIcon(
  ariaSort: DataTableAriaSort,
): DataTableSortIcon {
  if (ariaSort === "ascending") {
    return "chevronUp";
  }

  if (ariaSort === "descending") {
    return "chevronDown";
  }

  return "chevronUpDown";
}

/**
 * Accessible label for a sort button given its `aria-sort`.
 */
export function getDataTableSortLabel(ariaSort: DataTableAriaSort): string {
  if (ariaSort === "ascending") {
    return "Sort descending";
  }

  if (ariaSort === "descending") {
    return "Cancel sorting";
  }

  return "Sort ascending";
}

/**
 * Cycles sort for `columnId`: unsorted → asc → desc → unsorted.
 */
export function toggleDataTableSorting(
  current: DataTableSorting,
  columnId: string,
): DataTableSorting {
  if (!current || current.id !== columnId) {
    return { desc: false, id: columnId };
  }

  if (!current.desc) {
    return { desc: true, id: columnId };
  }

  return null;
}

/**
 * Whether the app pages with cursors: `cursor` is bound (value or change
 * handler), or `nextCursor` / `prevCursor` are passed (`null` included).
 */
export function isDataTableCursorPaged(input: {
  cursor?: PaginationCursor;
  hasCursorHandler?: boolean;
  nextCursor?: PaginationCursor;
  prevCursor?: PaginationCursor;
}): boolean {
  return (
    input.cursor !== undefined ||
    input.nextCursor !== undefined ||
    input.prevCursor !== undefined ||
    Boolean(input.hasCursorHandler)
  );
}

/**
 * Whether the app owns paging: cursor paging, or `page` plus `pageCount` or
 * `totalCount`.
 *
 * DataTable does not sort, filter, or slice `rows` locally in this mode.
 */
export function isDataTableServerPaged(
  page: number | undefined,
  pageCount: number | undefined,
  totalCount?: number | undefined,
  cursorPaged = false,
): boolean {
  if (cursorPaged) {
    return true;
  }

  return !isNil(page) && (!isNil(pageCount) || !isNil(totalCount));
}

/**
 * Whether cursor props are mixed with numbered server paging (`page` plus
 * `pageCount` / `totalCount`). DataTable prefers cursor paging in that case.
 */
export function isDataTablePagingAmbiguous(
  page: number | undefined,
  pageCount: number | undefined,
  totalCount: number | undefined,
  cursorPaged: boolean,
): boolean {
  return cursorPaged && isDataTableServerPaged(page, pageCount, totalCount);
}

/**
 * Whether DataTable should slice filtered `rows` locally (`page` + `perPage`,
 * without `pageCount` / `totalCount` and outside cursor paging).
 */
export function isDataTableClientPaged(
  page: number | undefined,
  perPage: number | undefined,
  pageCount: number | undefined,
  totalCount?: number | undefined,
  cursorPaged = false,
): boolean {
  return (
    !isNil(page) &&
    !isNil(perPage) &&
    !isDataTableServerPaged(page, pageCount, totalCount, cursorPaged)
  );
}

/**
 * Whether the per-page Select (or `perPage` slot) should render.
 */
export function isDataTablePerPageEnabled(
  perPage: number | undefined,
  hasChangeHandler: boolean,
  hasSlot: boolean,
): boolean {
  return !isNil(perPage) || hasChangeHandler || hasSlot;
}

/**
 * Positive integer page size, or {@link DEFAULT_DATATABLE_PER_PAGE}.
 */
export function getDataTableResolvedPerPage(
  perPage: number | undefined,
): number {
  if (isNil(perPage) || perPage < 1) {
    return DEFAULT_DATATABLE_PER_PAGE;
  }

  return Math.floor(perPage);
}

/**
 * Options for the per-page Select. Falls back to
 * {@link DATATABLE_PER_PAGE_OPTIONS}.
 */
export function getDataTablePerPageOptions(options?: number[]): number[] {
  const list = (options ?? []).filter((value) => {
    return value >= 1;
  });

  if (list.length === 0) {
    return [...DATATABLE_PER_PAGE_OPTIONS];
  }

  return list;
}

/**
 * Per-page options including the current `perPage` when it is custom.
 */
export function getDataTablePerPageSelectOptions(
  perPage: number,
  options?: number[],
): number[] {
  const list = getDataTablePerPageOptions(options);

  if (list.includes(perPage)) {
    return list;
  }

  return [...list, perPage].sort((left, right) => {
    return left - right;
  });
}

/**
 * Page count for built-in Pagination.
 *
 * `pageCount` wins over `totalCount`. Client paging uses `filteredCount`.
 */
export function getDataTableResolvedPageCount(input: {
  clientPaged?: boolean;
  filteredCount?: number;
  pageCount?: number;
  perPage?: number;
  totalCount?: number;
}): number | undefined {
  if (!isNil(input.pageCount)) {
    return input.pageCount;
  }

  const perPage = getDataTableResolvedPerPage(input.perPage);

  if (!isNil(input.totalCount)) {
    return Math.max(1, Math.ceil(input.totalCount / perPage));
  }

  if (input.clientPaged) {
    return Math.max(1, Math.ceil((input.filteredCount ?? 0) / perPage));
  }

  return undefined;
}

/**
 * One page of already-sorted/filtered rows for client paging.
 */
export function sliceDataTablePage<T>(
  rows: T[],
  page: number,
  perPage: number,
): T[] {
  const size = getDataTableResolvedPerPage(perPage);

  const start = (Math.max(page, 1) - 1) * size;

  return take(drop(rows, start), size);
}

/**
 * Slot props for the built-in chrome pager (or a custom `pagination` slot).
 */
export type DataTablePaginationSlotProps = {
  /**
   * Total pages for the chrome pager (`1` in cursor paging).
   */
  count: number;

  /**
   * Current cursor in cursor paging (`null` on the first page).
   */
  cursor: PaginationCursor;

  /**
   * Whether a next page exists.
   */
  hasNext: boolean;

  /**
   * Whether a previous page exists.
   */
  hasPrevious: boolean;

  /**
   * Cursor of the next page in cursor paging.
   */
  nextCursor: PaginationCursor;

  /**
   * Goes to the next page (sets `cursor` to `nextCursor` in cursor paging).
   */
  onNext: () => void;

  /**
   * Called when the page should change.
   */
  onPageChange: (page: number) => void;

  /**
   * Goes to the previous page (sets `cursor` to `prevCursor` in cursor paging).
   */
  onPrevious: () => void;

  /**
   * Current 1-based page.
   */
  page: number;

  /**
   * Cursor of the previous page in cursor paging.
   */
  prevCursor: PaginationCursor;
};

/**
 * Builds {@link DataTablePaginationSlotProps} for numbered or cursor paging.
 *
 * In cursor paging, `hasNext` / `hasPrevious` follow `nextCursor` /
 * `prevCursor`, and `onNext` / `onPrevious` call `onCursorChange`. Otherwise
 * they step `page` within `count`.
 */
export function getDataTablePaginationSlotProps(input: {
  count?: number;
  cursor?: PaginationCursor;
  cursorPaged: boolean;
  nextCursor?: PaginationCursor;
  onCursorChange: (cursor: PaginationCursor) => void;
  onPageChange: (page: number) => void;
  page?: number;
  prevCursor?: PaginationCursor;
}): DataTablePaginationSlotProps {
  const page = input.page ?? 1;
  const count = input.cursorPaged ? 1 : (input.count ?? 1);
  const nextCursor = input.nextCursor ?? null;
  const prevCursor = input.prevCursor ?? null;

  const hasNext = input.cursorPaged ? nextCursor !== null : page < count;
  const hasPrevious = input.cursorPaged ? prevCursor !== null : page > 1;

  return {
    page,
    count,
    hasNext,
    nextCursor,
    prevCursor,
    hasPrevious,
    cursor: input.cursor ?? null,
    onPageChange: input.onPageChange,
    onNext: () => {
      if (!hasNext) {
        return;
      }

      if (input.cursorPaged) {
        input.onCursorChange(nextCursor);
        return;
      }

      input.onPageChange(page + 1);
    },
    onPrevious: () => {
      if (!hasPrevious) {
        return;
      }

      if (input.cursorPaged) {
        input.onCursorChange(prevCursor);
        return;
      }

      input.onPageChange(page - 1);
    },
  };
}

/**
 * Slot props for the built-in per-page Select (or a custom `perPage` slot).
 */
export type DataTablePerPageSlotProps = {
  /**
   * Called when the page size should change (resets to page 1).
   */
  onPerPageChange: (perPage: number) => void;

  /**
   * Select options.
   */
  options: number[];

  /**
   * Current page size.
   */
  perPage: number;
};

/**
 * Slot props for the built-in selection summary (or a custom `selected` slot).
 */
export type DataTableSelectedSlotProps = {
  /**
   * Number of selected row ids.
   */
  selectedCount: number;

  /**
   * Dataset size used in the summary (`totalCount` or filtered rows).
   */
  totalCount: number;
};

/**
 * Whether the header row should stick (`true` / `"boxed"`).
 *
 * Empty string covers Vue boolean attributes on a `boolean | "boxed"` prop.
 */
export function isDataTableStickyHeader(
  stickyHeader: "" | "true" | undefined | DataTableStickyHeader,
): boolean {
  return (
    stickyHeader === true ||
    stickyHeader === "" ||
    stickyHeader === "true" ||
    stickyHeader === "boxed"
  );
}

/**
 * Whether the header sticks inside the wrapper scrollport.
 */
export function isDataTableStickyHeaderBoxed(
  stickyHeader: undefined | DataTableStickyHeader,
): boolean {
  return stickyHeader === "boxed";
}

/**
 * Whether selection chrome should render (controlled ids and/or a change handler).
 */
export function isDataTableSelectionEnabled(
  selection: string[] | undefined,
  hasSelectionHandler: boolean,
): boolean {
  return selection !== undefined || hasSelectionHandler;
}

/**
 * Stable row id from `getRowId`, `row.id`, or the row index.
 */
export function resolveDataTableRowId<T>(
  row: T,
  index: number,
  getRowId?: (row: T) => string,
): string {
  if (getRowId) {
    return getRowId(row);
  }

  const id = get(row, "id");

  if (isString(id) || isNumber(id)) {
    return String(id);
  }

  return String(index);
}

/**
 * Sort value for a column. Uses `accessor` when set, otherwise `row[id]`.
 */
export function getDataTableColumnAccessor<T>(
  row: T,
  column: Pick<DataTableColumnBase<T>, "id" | "accessor">,
): unknown {
  if (column.accessor) {
    return column.accessor(row);
  }

  return get(row, column.id);
}

/**
 * Default cell text when no `cell` renderer is set.
 */
export function getDataTableDefaultCellContent(
  accessor: unknown,
): null | string {
  if (isNil(accessor) || accessor === "") {
    return null;
  }

  return String(accessor);
}

/**
 * Whether the toolbar search control should render.
 * `true` shows it with internal state when `search` is unbound. Otherwise it
 * shows when `search` is bound, a change handler is set, or a search slot is
 * set.
 */
export function isDataTableSearchEnabled(
  search: string | undefined,
  hasChangeHandler: boolean,
  hasSlot: boolean,
  showSearch?: boolean,
): boolean {
  if (hasSlot || showSearch === true) {
    return true;
  }

  return !isNil(search) || hasChangeHandler;
}

/**
 * Whether `value` matches a global search query (case-insensitive contains).
 */
export function matchDataTableSearch(value: unknown, query: string): boolean {
  const needle = query.trim().toLowerCase();

  if (needle.length === 0) {
    return true;
  }

  if (isNil(value) || value === "") {
    return false;
  }

  return String(value).toLowerCase().includes(needle);
}

/**
 * CSS width for a native table column (`th` / `td` / `col`).
 */
export function getDataTableColumnCssWidth(
  width: number | string | undefined,
  isChrome = false,
): string | undefined {
  if (isChrome) {
    return "3rem";
  }

  if (isNumber(width)) {
    return `${width}px`;
  }

  return width;
}

/**
 * CSS grid track for a DataTable column.
 */
export function getDataTableColumnTrack(
  width: number | string | undefined,
  isChrome = false,
  full = true,
): string {
  if (isChrome) {
    return "3rem";
  }

  if (isNumber(width)) {
    return `${width}px`;
  }

  if (width) {
    return width;
  }

  return full ? "minmax(0, 1fr)" : "max-content";
}

/**
 * `grid-template-columns` value for a DataTable row.
 */
export function getDataTableGridTemplate(
  columns: ReadonlyArray<{
    isExpand?: boolean;
    isSelection?: boolean;
    width?: number | string;
  }>,
  full = true,
): string {
  if (columns.length === 0) {
    return full ? "minmax(0, 1fr)" : "max-content";
  }

  return columns
    .map((column) => {
      return getDataTableColumnTrack(
        column.width,
        column.isSelection === true || column.isExpand === true,
        full,
      );
    })
    .join(" ");
}

/**
 * Width in px for sticky offset math.
 */
export function getDataTableColumnWidthPx(
  width: number | string | undefined,
  isChrome = false,
): number {
  if (isChrome) {
    return DATATABLE_CHROME_COLUMN_WIDTH_PX;
  }

  if (isNumber(width)) {
    return width;
  }

  if (isString(width)) {
    const px = /^(\d+(?:\.\d+)?)px$/.exec(width);

    if (px) {
      return Number(px[1]);
    }

    const rem = /^(\d+(?:\.\d+)?)rem$/.exec(width);

    if (rem) {
      return Number(rem[1]) * 16;
    }
  }

  return DATATABLE_STICKY_WIDTH_PX;
}

/**
 * Sticky `left` / `right` insets for visible columns. Chrome columns pin to
 * start when any data column uses `sticky: "start"`.
 */
export function getDataTableStickyInsets(
  columns: ReadonlyArray<{
    id: string;
    isExpand?: boolean;
    isSelection?: boolean;
    sticky?: DataTableStickyEdge;
    width?: number | string;
    widthPx?: number;
  }>,
  zIndex: number,
): Record<string, DataTableStickyInset> {
  const pinChrome = columns.some((column) => {
    return (
      column.sticky === "start" &&
      column.isExpand !== true &&
      column.isSelection !== true
    );
  });

  const resolved = columns.map((column) => {
    const isChrome = column.isExpand === true || column.isSelection === true;
    const sticky =
      column.sticky ?? (isChrome && pinChrome ? "start" : undefined);

    return {
      ...column,
      sticky,
      isChrome,
      widthPx:
        column.widthPx ?? getDataTableColumnWidthPx(column.width, isChrome),
    };
  });

  let startOffset = 0;
  const leftById: Record<string, number> = {};

  for (const column of resolved) {
    if (column.sticky === "start") {
      leftById[column.id] = startOffset;
      startOffset += column.widthPx;
    }
  }

  let endOffset = 0;
  const rightById: Record<string, number> = {};

  for (let index = resolved.length - 1; index >= 0; index -= 1) {
    const column = resolved[index];

    if (column?.sticky === "end") {
      rightById[column.id] = endOffset;
      endOffset += column.widthPx;
    }
  }

  const lastStart = findLast(resolved, (column) => {
    return column.sticky === "start";
  })?.id;
  const firstEnd = resolved.find((column) => {
    return column.sticky === "end";
  })?.id;

  return fromPairs(
    resolved.map((column) => {
      if (!column.sticky) {
        return [column.id, { edge: false }];
      }

      const inset: DataTableStickyInset = {
        sticky: column.sticky,
        edge: column.id === lastStart || column.id === firstEnd,
        style: {
          zIndex,
          position: "sticky",
          ...(column.sticky === "start"
            ? { left: leftById[column.id] }
            : { right: rightById[column.id] }),
        },
      };

      return [column.id, inset];
    }),
  );
}

/**
 * Whether a column shows a resize handle: the table is `resizable` and the
 * column does not opt out.
 */
export function isDataTableColumnResizable(
  resizable: boolean | undefined,
  column: undefined | Pick<DataTableColumnBase<unknown>, "resizable">,
): boolean {
  return resizable === true && !!column && column.resizable !== false;
}

/**
 * A width inside the limits of a column, rounded to whole px.
 */
export function clampDataTableColumnWidth(
  width: number,
  column: Pick<DataTableColumnBase<unknown>, "maxWidth" | "minWidth">,
): number {
  return clamp(
    Math.round(width),
    column.minWidth ?? DATATABLE_MIN_COLUMN_WIDTH_PX,
    column.maxWidth ?? Number.POSITIVE_INFINITY,
  );
}

/**
 * Sets the width of one column in `columnWidths`, or removes it (`null`) so
 * the column goes back to its own `width`.
 */
export function setDataTableColumnWidth(
  columnWidths: undefined | DataTableColumnWidths,
  columnId: string,
  width: null | number,
): DataTableColumnWidths {
  if (isNil(width)) {
    return omit(columnWidths ?? {}, columnId);
  }

  return { ...(columnWidths ?? {}), [columnId]: width };
}

/**
 * Columns with the widths of `columnWidths` in place of their `width`, or
 * the same list when no width is set.
 */
export function applyDataTableColumnWidths<
  C extends { id: string; width?: number | string },
>(
  columns: readonly C[],
  columnWidths: undefined | DataTableColumnWidths,
): readonly C[] {
  if (isEmpty(columnWidths)) {
    return columns;
  }

  return columns.map((column) => {
    const width = get(columnWidths, column.id);

    return isNil(width) ? column : { ...column, width };
  });
}

/**
 * Group a column moves inside: `0` pinned to the start, `1` not pinned, `2`
 * pinned to the end.
 */
export function getDataTableColumnGroup(column: {
  sticky?: DataTableStickyEdge;
}): number {
  if (column.sticky === "start") {
    return 0;
  }

  return column.sticky === "end" ? 2 : 1;
}

/**
 * Columns in the order of `columnOrder`, kept inside their group (pinned to
 * the start, not pinned, pinned to the end). Ids missing from the list go to
 * the end of their group, in the order of `columns`, so a new column never
 * disappears.
 */
export function resolveDataTableColumnOrder<
  C extends { id: string; sticky?: DataTableStickyEdge },
>(columns: readonly C[], columnOrder: undefined | readonly string[]): C[] {
  const order = columnOrder ?? [];

  const ranked = columns.map((column, index) => {
    const position = order.indexOf(column.id);

    return {
      column,
      group: getDataTableColumnGroup(column),
      rank: position === -1 ? order.length + index : position,
    };
  });

  return ranked
    .sort((a, b) => {
      return a.group - b.group || a.rank - b.rank;
    })
    .map((item) => {
      return item.column;
    });
}

/**
 * Columns in the order the table renders them. Without a `columnOrder`, a
 * table that is not reorderable keeps the order of `columns`, so a pinned
 * column in the middle stays there.
 */
export function arrangeDataTableColumns<
  C extends { id: string; sticky?: DataTableStickyEdge },
>(
  columns: readonly C[],
  columnOrder: undefined | readonly string[],
  reorderable: boolean,
): C[] {
  if (!reorderable && isEmpty(columnOrder)) {
    return [...columns];
  }

  return resolveDataTableColumnOrder(columns, columnOrder);
}

/**
 * Next `columnOrder` after moving a column to `toIndex` of the resolved
 * order. The index is kept inside the group of the column.
 */
export function moveDataTableColumn(
  columns: readonly { id: string; sticky?: DataTableStickyEdge }[],
  columnOrder: undefined | readonly string[],
  columnId: string,
  toIndex: number,
): string[] {
  const ordered = resolveDataTableColumnOrder(columns, columnOrder);
  const from = ordered.findIndex((column) => column.id === columnId);

  if (from === -1) {
    return map(ordered, "id");
  }

  const group = getDataTableColumnGroup(ordered[from]);
  const first = ordered.findIndex((column) => {
    return getDataTableColumnGroup(column) === group;
  });
  const last = findLastIndex(ordered, (column) => {
    return getDataTableColumnGroup(column) === group;
  });
  const ids = map(ordered, "id");
  const [moved] = ids.splice(from, 1);

  ids.splice(clamp(toIndex, first, last), 0, moved);

  return ids;
}

/**
 * Header cells of the table inside `root`, without those of a table nested in
 * one of its rows, which may use the same column ids.
 */
export function getDataTableHeaderCells(root: HTMLElement): HTMLElement[] {
  const table = root.querySelector("table");
  const cells = root.querySelectorAll<HTMLElement>("th[data-column-id]");

  return Array.from(cells).filter((cell) => {
    return cell.closest("table") === table;
  });
}

/** Pixel slack so subpixel scroll does not flicker the edge shadow. */
const DATATABLE_STICKY_PING_EPSILON_PX = 1;

/**
 * Sticky column edge-shadow ping from a scrollport's overflow metrics.
 */
export function getDataTableStickyPing(
  scrollLeft: number,
  scrollWidth: number,
  clientWidth: number,
): DataTableStickyPing {
  const maxScroll = Math.max(0, scrollWidth - clientWidth);

  if (maxScroll <= DATATABLE_STICKY_PING_EPSILON_PX) {
    return { end: false, start: false };
  }

  return {
    start: scrollLeft > DATATABLE_STICKY_PING_EPSILON_PX,
    end: scrollLeft < maxScroll - DATATABLE_STICKY_PING_EPSILON_PX,
  };
}

/**
 * Whether expand chrome should render.
 */
export function isDataTableExpandEnabled(
  expanded: string[] | undefined,
  hasExpandedHandler: boolean,
  hasExpandedSlot: boolean,
): boolean {
  return expanded !== undefined || hasExpandedHandler || hasExpandedSlot;
}

/**
 * Whether the columns menu should render.
 * `true` shows it with internal state when `hiddenColumns` is unbound.
 * Otherwise it shows when `hiddenColumns` is bound or a change handler is set.
 */
export function isDataTableVisibilityEnabled(
  hiddenColumns: string[] | undefined,
  hasVisibilityHandler: boolean,
  showColumnVisibility?: boolean,
): boolean {
  if (showColumnVisibility === true) {
    return true;
  }

  return hiddenColumns !== undefined || hasVisibilityHandler;
}

/**
 * Hidden column ids from visibility items.
 */
export function getDataTableHiddenColumnIds(
  items: { hidden: boolean; id: string }[],
): string[] {
  return items
    .filter((item) => {
      return item.hidden;
    })
    .map((item) => {
      return item.id;
    });
}

/**
 * Hidden ids after Reset: only columns that cannot be shown (`hideable: false`).
 */
export function getDataTableResetHiddenColumnIds(
  items: { hideable: boolean; id: string }[],
): string[] {
  return items
    .filter((item) => {
      return !item.hideable;
    })
    .map((item) => {
      return item.id;
    });
}

/**
 * Adds or removes a hideable column id. Keeps at least one column visible.
 */
export function toggleDataTableColumnVisibility(
  hiddenIds: string[],
  columnId: string,
  hide: boolean,
  columnIds: string[],
): string[] {
  const next = hide
    ? union(hiddenIds, [columnId])
    : without(hiddenIds, columnId);
  const visible = difference(columnIds, next);

  return visible.length === 0 ? hiddenIds : next;
}

/**
 * Adds or removes an expanded row id.
 */
export function toggleDataTableRowExpansion(
  expandedIds: string[],
  rowId: string,
  expanded: boolean,
): string[] {
  return toggleDataTableRowSelection(expandedIds, rowId, expanded);
}

/**
 * Maps selected ids to a row selection record.
 */
export function selectionToRowSelection(
  ids: string[] | undefined,
): Record<string, true> {
  return fromPairs((ids ?? []).map((id) => [id, true]));
}

/**
 * Maps a row selection record to selected ids.
 */
export function rowSelectionToIds(
  selection: Record<string, boolean>,
): string[] {
  return Object.keys(selection).filter((id) => {
    return selection[id] === true;
  });
}

/**
 * Checked / indeterminate state for the header “select all” checkbox.
 */
export function getDataTableSelectAllState(
  pageIds: string[],
  selectedIds: string[],
): { checked: boolean; indeterminate: boolean } {
  if (pageIds.length === 0) {
    return { checked: false, indeterminate: false };
  }

  const selectedOnPage = intersection(pageIds, selectedIds);

  return {
    checked: selectedOnPage.length === pageIds.length,
    indeterminate:
      selectedOnPage.length > 0 && selectedOnPage.length < pageIds.length,
  };
}

/**
 * Adds or removes `rowId` from the selected ids.
 */
export function toggleDataTableRowSelection(
  selectedIds: string[],
  rowId: string,
  selected: boolean,
): string[] {
  return selected ? union(selectedIds, [rowId]) : without(selectedIds, rowId);
}

/**
 * Updates row selection for `single` (radio) or `multiple` (checkbox) mode.
 */
export function setDataTableRowSelection(
  selectedIds: string[],
  rowId: string,
  selected: boolean,
  mode: DataTableSelectionMode = "multiple",
): string[] {
  if (mode === "single") {
    return selected ? [rowId] : [];
  }

  return toggleDataTableRowSelection(selectedIds, rowId, selected);
}

/**
 * Whether selection chrome uses checkboxes and select-all.
 */
export function isDataTableSelectionMultiple(
  mode: undefined | DataTableSelectionMode,
): boolean {
  return mode !== "single";
}

/**
 * Selects or clears every id on the current page, preserving off-page ids.
 */
export function toggleDataTablePageSelection(
  selectedIds: string[],
  pageIds: string[],
  selectAll: boolean,
): string[] {
  const rest = difference(selectedIds, pageIds);

  return selectAll ? union(rest, pageIds) : rest;
}

/**
 * Whether a column shows a filter trigger (options, search and / or range).
 */
export function isDataTableColumnFilterable(
  column:
    | undefined
    | Pick<DataTableColumnBase<unknown>, "range" | "filters" | "searchable">,
): boolean {
  return (
    column?.searchable === true ||
    isDataTableColumnRanged(column) ||
    Boolean(column?.filters && column.filters.length > 0)
  );
}

/**
 * Whether a column shows the "From" and "To" fields in the filter menu.
 */
export function isDataTableColumnRanged(
  column: undefined | Pick<DataTableColumnBase<unknown>, "range">,
): boolean {
  return column?.range === "date" || column?.range === "number";
}

/**
 * Whether a column shows the text search field in the filter menu.
 */
export function isDataTableColumnSearchable(
  column: undefined | Pick<DataTableColumnBase<unknown>, "searchable">,
): boolean {
  return column?.searchable === true;
}

/**
 * Selected filter values for `columnId`.
 */
export function getDataTableColumnFilterValues(
  filters: undefined | DataTableFilters,
  columnId: string,
): string[] {
  return get(filters, columnId) ?? [];
}

/**
 * Whether `columnId` has at least one selected filter value.
 */
export function isDataTableColumnFiltered(
  filters: undefined | DataTableFilters,
  columnId: string,
): boolean {
  return getDataTableColumnFilterValues(filters, columnId).length > 0;
}

/**
 * Text search query for `columnId`.
 */
export function getDataTableColumnSearch(
  columnSearch: undefined | DataTableColumnSearch,
  columnId: string,
): string {
  return get(columnSearch, columnId) ?? "";
}

/**
 * Whether `columnId` has a non-empty text search query.
 */
export function isDataTableColumnSearched(
  columnSearch: undefined | DataTableColumnSearch,
  columnId: string,
): boolean {
  return getDataTableColumnSearch(columnSearch, columnId).trim().length > 0;
}

/**
 * Whether `row` matches the toolbar search query. Columns with `searchable`
 * are searched when any exist; otherwise every visible column is searched.
 * Hidden columns are skipped.
 */
export function rowMatchesDataTableToolbarSearch<T>(
  row: T,
  columns: Array<
    Pick<DataTableColumnBase<T>, "id" | "accessor" | "searchable">
  >,
  query: string,
  hiddenColumns?: string[],
): boolean {
  if (query.trim().length === 0) {
    return true;
  }

  const hidden = hiddenColumns ?? [];
  const searchableColumns = columns.filter((column) => {
    return isDataTableColumnSearchable(column);
  });
  const pool = searchableColumns.length > 0 ? searchableColumns : columns;

  return pool.some((column) => {
    if (hidden.includes(column.id)) {
      return false;
    }

    return matchDataTableSearch(getDataTableColumnAccessor(row, column), query);
  });
}

/**
 * Whether `row` matches every column text search (empty queries always match).
 * Columns in `hiddenColumns` are skipped so a hidden query cannot keep filtering.
 */
export function rowMatchesDataTableColumnSearch<T>(
  row: T,
  columns: Array<Pick<DataTableColumnBase<T>, "id" | "accessor">>,
  columnSearch: undefined | DataTableColumnSearch,
  hiddenColumns?: string[],
): boolean {
  if (!columnSearch) {
    return true;
  }

  return columns.every((column) => {
    if (hiddenColumns?.includes(column.id)) {
      return true;
    }

    return matchDataTableSearch(
      getDataTableColumnAccessor(row, column),
      getDataTableColumnSearch(columnSearch, column.id),
    );
  });
}

/**
 * Leaf values from a filter option tree, in display order.
 */
export function flattenDataTableFilterOptionValues(
  options: DataTableFilterOption[],
): string[] {
  return options.flatMap((option) => {
    if (option.children && option.children.length > 0) {
      return flattenDataTableFilterOptionValues(option.children);
    }

    return [option.value];
  });
}

/**
 * Filters a filter-option tree by label. Matching groups keep all children.
 */
export function filterDataTableFilterOptions(
  options: DataTableFilterOption[],
  query: string,
): DataTableFilterOption[] {
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return options;
  }

  return compact(
    options.map((option) => {
      const labelMatches = option.label.toLowerCase().includes(normalized);

      if (option.children && option.children.length > 0) {
        if (labelMatches) {
          return option;
        }

        const children = filterDataTableFilterOptions(option.children, query);

        if (children.length === 0) {
          return undefined;
        }

        return { ...option, children };
      }

      return labelMatches ? option : undefined;
    }),
  );
}

/**
 * Selects or clears every value in `values` on the filter draft.
 */
export function setDataTableFilterDraftAll(
  draft: string[],
  values: string[],
  selected: boolean,
): string[] {
  return selected ? union(draft, values) : difference(draft, values);
}

/**
 * Toggles a draft filter value. Single-select replaces the draft.
 */
export function toggleDataTableFilterDraft(
  draft: string[],
  value: string,
  selected: boolean,
  multiple = true,
): string[] {
  if (!multiple) {
    return selected ? [value] : [];
  }

  return selected ? union(draft, [value]) : without(draft, value);
}

/**
 * Sets or clears the selected values for one column in `filters`.
 */
export function setDataTableColumnFilter(
  filters: undefined | DataTableFilters,
  columnId: string,
  values: string[],
): DataTableFilters {
  if (values.length === 0) {
    return omit(filters ?? {}, columnId);
  }

  return { ...(filters ?? {}), [columnId]: values };
}

/**
 * Sets or clears the text query for one column in `columnSearch`.
 */
export function setDataTableColumnSearch(
  columnSearch: undefined | DataTableColumnSearch,
  columnId: string,
  query: string,
): DataTableColumnSearch {
  if (query.trim().length === 0) {
    return omit(columnSearch ?? {}, columnId);
  }

  return { ...(columnSearch ?? {}), [columnId]: query };
}

/**
 * Range for `columnId`: an empty object when none is set.
 */
export function getDataTableColumnRange(
  columnRanges: undefined | DataTableColumnRanges,
  columnId: string,
): DataTableColumnRange {
  return get(columnRanges, columnId) ?? {};
}

/**
 * Whether a range has at least one end.
 */
export function isDataTableRangeSet(range: DataTableColumnRange): boolean {
  return !isNil(range.from) || !isNil(range.to);
}

/**
 * Whether `columnId` has a range with at least one end.
 */
export function isDataTableColumnRangeSet(
  columnRanges: undefined | DataTableColumnRanges,
  columnId: string,
): boolean {
  return isDataTableRangeSet(getDataTableColumnRange(columnRanges, columnId));
}

/**
 * Sets or clears the range for one column in `columnRanges`. Only the ends
 * that are set are kept.
 */
export function setDataTableColumnRange(
  columnRanges: undefined | DataTableColumnRanges,
  columnId: string,
  range: DataTableColumnRange,
): DataTableColumnRanges {
  if (!isDataTableRangeSet(range)) {
    return omit(columnRanges ?? {}, columnId);
  }

  return {
    ...(columnRanges ?? {}),
    [columnId]: omitBy(range, isNil),
  };
}

/**
 * Cell value as a number for a range: numbers, numeric strings and dates
 * (as their time). `undefined` when it is not a number.
 */
function toDataTableRangeNumber(value: unknown): number | undefined {
  if (isDate(value)) {
    return value.getTime();
  }

  if (isNumber(value) || (isString(value) && value.trim().length > 0)) {
    const parsed = Number(value);

    return Number.isNaN(parsed) ? undefined : parsed;
  }

  return undefined;
}

/**
 * Date string without a time (`2026-03-15`).
 */
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * The date adapter methods a date range needs, so its days follow the time
 * zone of the app and not the one of the browser.
 */
export type DataTableRangeDates = Pick<
  DateAdapter,
  "parse" | "addDays" | "startOfDay"
>;

/**
 * Cell value as a time for a date range: dates, timestamps and date strings.
 * A string without a time goes through `parseDay`, to be that day in the zone
 * of the range and not in UTC. `undefined` when it is not a valid date.
 */
function toDataTableRangeTime(
  value: unknown,
  parseDay: (day: string) => number | undefined,
): number | undefined {
  if (!isDate(value) && !isNumber(value) && !isString(value)) {
    return undefined;
  }

  if (isString(value) && DATE_ONLY.test(value)) {
    return parseDay(value);
  }

  const time = new Date(value).getTime();

  return Number.isNaN(time) ? undefined : time;
}

/**
 * First instant after the day of `date`, so a date `to` includes the whole
 * day. `NaN` for an invalid date.
 */
function getDataTableDayEnd(
  date: Date | number,
  dates: DataTableRangeDates,
): number {
  const day = new Date(date);

  if (Number.isNaN(day.getTime())) {
    return Number.NaN;
  }

  // The next day may start later than midnight, or this one may have.
  const next = dates.addDays(dates.startOfDay(day), 1);

  return dates.startOfDay(next).getTime();
}

/**
 * End of a date range as a `Date` for the date field, which takes no
 * timestamp. `null` when the end is not set.
 */
export function toDataTableRangeDate(
  value: DataTableColumnRange["to"],
): Date | null {
  return isNil(value) ? null : new Date(value);
}

/**
 * Builds the check of one range. The limits are read once, so a table checks
 * every row without converting them again.
 */
function createDataTableRangeCheck(
  range: DataTableColumnRange,
  type: DataTableColumnRangeType,
  dates: DataTableRangeDates,
): (value: unknown) => boolean {
  const { to, from } = range;

  if (!isDataTableRangeSet(range)) {
    return () => true;
  }

  if (type === "date") {
    const end = isNil(to) ? undefined : getDataTableDayEnd(to, dates);

    // Rows share their days, and reading one in a time zone is slow.
    const parseDay = memoize((day: string) => {
      return dates.parse(day)?.getTime();
    });

    return (value) => {
      const time = toDataTableRangeTime(value, parseDay);

      if (isNil(time) || (!isNil(from) && time < Number(from))) {
        return false;
      }

      return isUndefined(end) || time < end;
    };
  }

  return (value) => {
    const current = toDataTableRangeNumber(value);

    if (isNil(current) || (!isNil(from) && current < Number(from))) {
      return false;
    }

    return isNil(to) || current <= Number(to);
  };
}

/**
 * Whether a cell value is inside a range. Both ends are inclusive; a date
 * `to` includes the whole day. Values that are not a number or a date only
 * match an empty range.
 */
export function isDataTableValueInRange(
  value: unknown,
  range: DataTableColumnRange,
  type: DataTableColumnRangeType,
  dates: DataTableRangeDates = defaultNativeDateAdapter,
): boolean {
  return createDataTableRangeCheck(range, type, dates)(value);
}

/**
 * Builds the filter that keeps the rows inside the range of every column that
 * has one. Unlike the column search, a range keeps filtering while its column
 * is hidden, as the option filters do.
 */
export function createDataTableRangeFilter<T>(
  columns: Array<Pick<DataTableColumnBase<T>, "id" | "range" | "accessor">>,
  columnRanges: undefined | DataTableColumnRanges,
  dates: DataTableRangeDates = defaultNativeDateAdapter,
): (row: T) => boolean {
  const checks = columns.flatMap((column) => {
    const range = getDataTableColumnRange(columnRanges, column.id);

    if (!column.range || !isDataTableRangeSet(range)) {
      return [];
    }

    return [
      { column, check: createDataTableRangeCheck(range, column.range, dates) },
    ];
  });

  return (row) => {
    return checks.every(({ check, column }) => {
      return check(getDataTableColumnAccessor(row, column));
    });
  };
}

/**
 * Every result selected through "Select all results" on server data: `null`
 * for only the ids in `selection`, or every row that matches the current
 * filters and search except the `excluded` ids.
 */
export type DataTableResultsSelection = null | { excluded: string[] };

/**
 * What the offer above the header shows: nothing, the offer to select every
 * result, or the note that every result is selected.
 */
export type DataTableSelectAllOffer = "none" | "offer" | "selected";

/**
 * Whether the table may select every result on server data: when
 * `resultsSelection` or its handler is bound.
 */
export function isDataTableResultsSelectionEnabled(
  resultsSelection: undefined | DataTableResultsSelection,
  hasResultsSelectionHandler: boolean,
): boolean {
  return !isUndefined(resultsSelection) || hasResultsSelectionHandler;
}

/**
 * Whether a row is selected while every result is.
 */
export function isDataTableRowInResults(
  resultsSelection: DataTableResultsSelection,
  rowId: string,
): boolean {
  return (
    resultsSelection !== null && !resultsSelection.excluded.includes(rowId)
  );
}

/**
 * Next `resultsSelection` after checking or unchecking one row while every
 * result is selected. `null` once every result is unchecked.
 */
export function toggleDataTableResultsRow(
  resultsSelection: DataTableResultsSelection,
  rowId: string,
  selected: boolean,
  totalCount: number,
): DataTableResultsSelection {
  return toggleDataTableResultsPage(
    resultsSelection,
    [rowId],
    selected,
    totalCount,
  );
}

/**
 * Next `resultsSelection` after the header checkbox, while every result is
 * selected: it checks or unchecks the rows of the page. `null` once every
 * result is unchecked.
 */
export function toggleDataTableResultsPage(
  resultsSelection: DataTableResultsSelection,
  pageIds: string[],
  selected: boolean,
  totalCount: number,
): DataTableResultsSelection {
  if (resultsSelection === null) {
    return null;
  }

  const excluded = selected
    ? difference(resultsSelection.excluded, pageIds)
    : union(resultsSelection.excluded, pageIds);

  if (excluded.length >= totalCount) {
    return null;
  }

  return { excluded };
}

/**
 * How many rows are selected: the ids in `selection`, or every result but
 * the excluded ones.
 */
export function getDataTableSelectedCount(input: {
  resultsSelection: DataTableResultsSelection;
  selection: string[];
  totalCount: number;
}): number {
  if (input.resultsSelection !== null) {
    return Math.max(
      0,
      input.totalCount - input.resultsSelection.excluded.length,
    );
  }

  return input.selection.length;
}

/**
 * Header checkbox state while every result is selected: the page rows that
 * are not excluded count as selected.
 */
export function getDataTableResultsSelectAllState(
  pageIds: string[],
  resultsSelection: DataTableResultsSelection,
): { checked: boolean; indeterminate: boolean } {
  if (resultsSelection === null) {
    return { checked: false, indeterminate: false };
  }

  return getDataTableSelectAllState(
    pageIds,
    difference(pageIds, resultsSelection.excluded),
  );
}

/**
 * Whether to offer selecting every result, after the header checkbox selected
 * the whole page. On client data every filtered row is known (`resultIds`).
 * On server data the offer needs `resultsSelection` to be enabled.
 */
export function getDataTableSelectAllOffer(input: {
  multiple: boolean;
  pageIds: string[];
  resultIds?: string[];
  resultsEnabled: boolean;
  resultsSelection: DataTableResultsSelection;
  selection: string[];
  serverPaged: boolean;
  totalCount: number;
}): DataTableSelectAllOffer {
  if (!input.multiple || input.pageIds.length === 0) {
    return "none";
  }

  if (input.serverPaged) {
    if (!input.resultsEnabled) {
      return "none";
    }

    if (input.resultsSelection !== null) {
      return "selected";
    }

    const pageSelected = getDataTableSelectAllState(
      input.pageIds,
      input.selection,
    ).checked;

    return pageSelected && input.totalCount > input.pageIds.length
      ? "offer"
      : "none";
  }

  const resultIds = input.resultIds ?? [];

  if (resultIds.length <= input.pageIds.length) {
    return "none";
  }

  if (difference(resultIds, input.selection).length === 0) {
    return "selected";
  }

  return getDataTableSelectAllState(input.pageIds, input.selection).checked
    ? "offer"
    : "none";
}

/**
 * Fields of an action in the actions menu, shared by React and Vue.
 */
export type DataTableActionItemBase<C> = {
  /**
   * `"error"` for destructive actions.
   */
  color?: "error";

  /**
   * Always disabled.
   */
  disabled?: boolean;

  /**
   * Menu label.
   */
  label: string;

  /**
   * Disabled while nothing is selected.
   */
  needsSelection?: boolean;

  /**
   * Runs the action with the state of the table.
   */
  onSelect?: (context: C) => void;
};

/**
 * What an action receives: the state the app sends to its endpoint, and a
 * way to clear the selection afterwards.
 */
export type DataTableActionContext = {
  clearSelection: () => void;
  columnRanges: DataTableColumnRanges;
  columnSearch: DataTableColumnSearch;
  filters: DataTableFilters;
  resultsSelection: DataTableResultsSelection;
  search: string;
  selection: string[];
  sorting: DataTableSorting;
};

/**
 * Whether an action is disabled: always, or while nothing is selected.
 */
export function isDataTableActionDisabled(
  item: Pick<DataTableActionItemBase<unknown>, "disabled" | "needsSelection">,
  selectedCount: number,
): boolean {
  return (
    item.disabled === true ||
    (item.needsSelection === true && selectedCount === 0)
  );
}

/**
 * Whether any action depends on the selection, so the actions button shows
 * the selected count.
 */
export function hasDataTableSelectionActions(
  groups: {
    items: Pick<DataTableActionItemBase<unknown>, "needsSelection">[];
  }[],
): boolean {
  return groups.some((group) => {
    return group.items.some((item) => item.needsSelection === true);
  });
}

/**
 * Whether a cell `value` is one of the checked filter values. An empty filter
 * matches every row.
 */
export function matchesDataTableFilterValues(
  value: unknown,
  filterValues: unknown,
): boolean {
  if (!isArray(filterValues) || filterValues.length === 0) {
    return true;
  }

  return filterValues.includes(String(value ?? ""));
}

/**
 * Rows that pass the column ranges, the column searches and the toolbar
 * search.
 */
export function filterDataTableRows<T, TRow extends { original: T }>(
  rows: TRow[],
  {
    query,
    columns,
    columnSearch,
    hiddenColumns,
    matchesRanges,
  }: {
    columns: Array<
      Pick<DataTableColumnBase<T>, "id" | "accessor" | "searchable">
    >;
    columnSearch?: DataTableColumnSearch;
    hiddenColumns?: string[];
    matchesRanges: (row: T) => boolean;
    query: string;
  },
): TRow[] {
  return rows.filter(({ original }) => {
    return (
      matchesRanges(original) &&
      rowMatchesDataTableColumnSearch(
        original,
        columns,
        columnSearch,
        hiddenColumns,
      ) &&
      rowMatchesDataTableToolbarSearch(original, columns, query, hiddenColumns)
    );
  });
}
