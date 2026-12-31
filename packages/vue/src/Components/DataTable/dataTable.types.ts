// ** External Imports
import type { HTMLAttributes, Slot, VNodeChild } from "vue";

// ** Core Imports
import type {
  DataTableActionContext,
  DataTableActionItemBase,
  DataTableColumnBase,
  DataTableColumnClasses,
  DataTableColumnRanges,
  DataTableColumnSearch,
  DataTableColumnWidths,
  DataTableFilterOption,
  DataTableFilters,
  DataTableItemSlotProps,
  DataTableLoadingVariant,
  DataTablePaginationSlotProps,
  DataTablePerPageSlotProps,
  DataTableResultsSelection,
  DataTableSelectedSlotProps,
  DataTableSelectionMode,
  DataTableSorting,
  DataTableStickyEdge,
  DataTableStickyHeader,
  FieldOverlayMode,
  PaginationCursor,
} from "@bridge-ui/core/Domain";
import type {
  TableAlign,
  TableRounded,
  TableSize,
  TableVariant,
} from "@bridge-ui/core/Tokens";
import type { MergeHtmlProps, MergeProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { IconSource } from "@/Adapters/Icon";
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import type { DataTablePaginationOwnProps } from "@/Components/DataTable/dataTablePagination.types";
import type { PaginationOwnProps } from "@/Components/Pagination/pagination.types";
import type { ProgressOwnProps } from "@/Components/Progress/progress.types";
import type { RadioProps } from "@/Components/Radio/radio.types";
import type { SelectOwnProps } from "@/Components/Select/select.types";
import type {
  TableAlignOverrides,
  TableRoundedOverrides,
  TableSizeOverrides,
  TableVariantOverrides,
} from "@/Components/Table/table.types";
import type { TextFieldOwnProps } from "@/Components/TextField/textField.types";

export type {
  DataTableActionContext,
  DataTableColumnBase,
  DataTableColumnClasses,
  DataTableColumnRanges,
  DataTableColumnSearch,
  DataTableColumnWidths,
  DataTableFilterOption,
  DataTableFilters,
  DataTableItemSlotProps,
  DataTableLoadingVariant,
  DataTablePaginationSlotProps,
  DataTablePerPageSlotProps,
  DataTableResultsSelection,
  DataTableSelectedSlotProps,
  DataTableSelectionMode,
  DataTableSorting,
  DataTableStickyEdge,
  DataTableStickyHeader,
};

/**
 * One action of the actions menu. `onSelect` receives the state of the table.
 */
export type DataTableActionItem =
  DataTableActionItemBase<DataTableActionContext> & {
    /**
     * Leading icon.
     */
    icon?: IconSource;
  };

/**
 * Column definition with Vue renderers.
 */
export type DataTableColumn<T> = Omit<DataTableColumnBase<T>, "align"> & {
  /**
   * Text alignment for the header and cells.
   *
   * @default "start"
   */
  align?: MergeProps<TableAlign, TableAlignOverrides>;

  /**
   * Cell renderer for a data row. Used when no `#item.{id}` slot is set.
   * Defaults to the column accessor (or `row[id]`).
   *
   * @default undefined
   */
  cell?: (row: T) => VNodeChild;

  /**
   * Header content.
   */
  header: VNodeChild;

  /**
   * Footer cell for a summary row. Receives the current (filtered) rows.
   */
  summary?: (rows: T[]) => VNodeChild;
};

export interface DataTableActionGroup {
  /**
   * The actions of the group.
   */
  items: DataTableActionItem[];

  /**
   * Title shown above the actions.
   */
  title?: string;
}

export interface DataTableClasses {
  /**
   * Classes merged onto the active filters row.
   */
  activeFilters?: string;

  /**
   * Classes merged onto the body rowgroup.
   */
  body?: string;

  /**
   * Classes merged onto body cells.
   */
  cell?: string;

  /**
   * Classes merged onto the empty-state region.
   */
  empty?: string;

  /**
   * Classes merged onto the footer region below the table.
   */
  footer?: string;

  /**
   * Classes merged onto the chrome footer container (the size query container
   * that wraps selection, per-page, and pager).
   */
  footerBar?: string;

  /**
   * Classes merged onto header cells.
   */
  head?: string;

  /**
   * Classes merged onto the header rowgroup.
   */
  header?: string;

  /**
   * Classes merged onto the loading region.
   */
  loading?: string;

  /**
   * Classes merged onto the chrome footer (selection, per-page, pager).
   */
  pagination?: string;

  /**
   * Classes merged onto the per-page Select.
   */
  perPage?: string;

  /**
   * Classes merged onto the DataTable root.
   */
  root?: string;

  /**
   * Classes merged onto rows.
   */
  row?: string;

  /**
   * Classes merged onto the toolbar search field.
   */
  search?: string;

  /**
   * Classes merged onto the line above the header that offers to select
   * every result.
   */
  selectAll?: string;

  /**
   * Classes merged onto the selection summary in the chrome footer.
   */
  selected?: string;

  /**
   * Classes merged onto the `<table>` element.
   */
  table?: string;

  /**
   * Classes merged onto the toolbar region.
   */
  toolbar?: string;

  /**
   * Classes merged onto the table wrapper (`Table` root).
   */
  wrapper?: string;
}

export interface DataTableCustomProps {
  /**
   * Props forwarded to the active filters row.
   *
   * @default undefined
   */
  activeFilters?: HTMLAttributes;

  /**
   * Props forwarded to the body rowgroup.
   *
   * @default undefined
   */
  body?: HTMLAttributes;

  /**
   * Props forwarded to body cells.
   *
   * @default undefined
   */
  cell?: HTMLAttributes;

  /**
   * Extra props for selection checkboxes.
   *
   * @default undefined
   */
  checkbox?: Partial<Omit<CheckboxProps, "modelValue" | "indeterminate">>;

  /**
   * Extra props for the built-in cursor pager (`Pagination` in simple mode).
   *
   * @default undefined
   */
  cursorPagination?: Partial<
    Omit<
      PaginationOwnProps,
      | "mode"
      | "cursor"
      | "hasNext"
      | "nextCursor"
      | "prevCursor"
      | "hasPrevious"
    >
  >;

  /**
   * Props forwarded to the empty-state region.
   *
   * @default undefined
   */
  empty?: HTMLAttributes;

  /**
   * Props forwarded to the footer region below the table.
   *
   * @default undefined
   */
  footer?: HTMLAttributes;

  /**
   * Props forwarded to the chrome footer container (the size query container
   * that wraps selection, per-page, and pager).
   *
   * @default undefined
   */
  footerBar?: HTMLAttributes;

  /**
   * Props forwarded to header cells.
   *
   * @default undefined
   */
  head?: HTMLAttributes;

  /**
   * Props forwarded to the header rowgroup.
   *
   * @default undefined
   */
  header?: HTMLAttributes;

  /**
   * Props forwarded to the loading region.
   *
   * @default undefined
   */
  loading?: HTMLAttributes;

  /**
   * Extra props for the built-in chrome pager (first / previous / next / last).
   *
   * @default undefined
   */
  pagination?: Partial<
    Omit<DataTablePaginationOwnProps, "count" | "modelValue">
  >;

  /**
   * Extra props for the built-in per-page `Select`.
   *
   * @default undefined
   */
  perPage?: Partial<Omit<SelectOwnProps, "options">>;

  /**
   * Extra props for the built-in `Progress` (`loadingVariant="bar"`).
   *
   * @default undefined
   */
  progress?: Partial<ProgressOwnProps>;

  /**
   * Extra props for selection radios (`selectionMode="single"`).
   *
   * @default undefined
   */
  radio?: Partial<Omit<RadioProps, "modelValue">>;

  /**
   * Props forwarded to the DataTable root.
   *
   * @default undefined
   */
  root?: HTMLAttributes;

  /**
   * Props forwarded to rows.
   *
   * @default undefined
   */
  row?: HTMLAttributes;

  /**
   * Extra props for the toolbar search field.
   *
   * @default undefined
   */
  search?: Partial<Omit<TextFieldOwnProps, "modelValue">>;

  /**
   * Props forwarded to the line above the header that offers to select every
   * result.
   *
   * @default undefined
   */
  selectAll?: HTMLAttributes;

  /**
   * Props forwarded to the selection summary in the chrome footer.
   *
   * @default undefined
   */
  selected?: HTMLAttributes;

  /**
   * Props forwarded to the `<table>` element.
   *
   * @default undefined
   */
  table?: HTMLAttributes;

  /**
   * Props forwarded to the toolbar region.
   *
   * @default undefined
   */
  toolbar?: HTMLAttributes;

  /**
   * Props forwarded to the table wrapper (`Table` root).
   *
   * @default undefined
   */
  wrapper?: HTMLAttributes;
}

export interface DataTableEmits {
  /**
   * Emitted with the new column order after a column is moved in the Columns
   * panel (`v-model:column-order`).
   */
  "update:columnOrder": [order: string[]];

  /**
   * Emitted when the column ranges should update (`v-model:column-ranges`).
   */
  "update:columnRanges": [ranges: DataTableColumnRanges];

  /**
   * Emitted when per-column text search should update (`v-model:column-search`).
   */
  "update:columnSearch": [search: DataTableColumnSearch];

  /**
   * Emitted with the new widths when a resize ends
   * (`v-model:column-widths`).
   */
  "update:columnWidths": [widths: DataTableColumnWidths];

  /**
   * Emitted with `nextCursor` / `prevCursor` when the cursor pager navigates
   * (`v-model:cursor`). DataTable never resets the cursor.
   */
  "update:cursor": [cursor: PaginationCursor];

  /**
   * Emitted when expanded row ids should update (`v-model:expanded`).
   */
  "update:expanded": [ids: string[]];

  /**
   * Emitted when column filters should update (`v-model:filters`).
   */
  "update:filters": [filters: DataTableFilters];

  /**
   * Emitted when hidden column ids should update (`v-model:hidden-columns`).
   */
  "update:hiddenColumns": [ids: string[]];

  /**
   * Emitted when the numbered page should update (`v-model:page`).
   */
  "update:page": [page: number];

  /**
   * Emitted when the page size should update (`v-model:per-page`).
   * DataTable also resets to page 1.
   */
  "update:perPage": [perPage: number];

  /**
   * Emitted when every result is selected, or when that selection changes or
   * ends (`v-model:resultsSelection`).
   */
  "update:resultsSelection": [resultsSelection: DataTableResultsSelection];

  /**
   * Emitted when the toolbar search query should update (`v-model:search`).
   */
  "update:search": [query: string];

  /**
   * Emitted when selected row ids should update (`v-model:selection`).
   */
  "update:selection": [ids: string[]];

  /**
   * Emitted when sort should update (`v-model:sorting`).
   */
  "update:sorting": [sorting: DataTableSorting];
}

/**
 * Opinionated data table. Compose with `columns` / `rows`.
 */
export interface DataTableOwnProps<T> {
  /**
   * Groups of actions shown in an Actions menu in the toolbar. Each action
   * receives the selection, filters, search and sorting of the table.
   *
   * @default undefined
   */
  actions?: DataTableActionGroup[];

  /**
   * Classes for DataTable regions.
   *
   * @default undefined
   */
  classes?: DataTableClasses;

  /**
   * Controlled column order: column ids. Omit to let the table own it. Ids
   * missing from the list go to the end, in the order of `columns`, and
   * columns move only inside their group (pinned to the start, not pinned,
   * pinned to the end).
   *
   * @default undefined
   */
  columnOrder?: string[];

  /**
   * Controlled column ranges: column id → `{ from, to }`. Set `range` on a
   * column to show the "From" and "To" fields in that header's filter menu.
   *
   * @default undefined
   */
  columnRanges?: DataTableColumnRanges;

  /**
   * Column definitions (Bridge shape).
   *
   * @default []
   */
  columns?: DataTableColumn<T>[];

  /**
   * Controlled per-column text search: column id → query. Set `searchable`
   * on a column to show the field in that header's filter menu and include
   * it in the toolbar search.
   *
   * @default undefined
   */
  columnSearch?: DataTableColumnSearch;

  /**
   * Overlay shell for the column visibility panel. `auto` uses `menu` on
   * desktop and `drawer` on mobile.
   *
   * @default "auto"
   */
  columnsOverlay?: FieldOverlayMode;

  /**
   * Shows Reset / OK on the column visibility overlay. Unset defaults to
   * `true` for `modal` / `drawer` shells (`false` for `menu`). Selection
   * stays draft until OK.
   *
   * @default undefined
   */
  columnsShowFooter?: boolean;

  /**
   * Controlled column widths: column id → width in px. Wins over the `width`
   * of the column. Omit to let the table own them.
   *
   * @default undefined
   */
  columnWidths?: DataTableColumnWidths;

  /**
   * Current cursor, bound with `v-model:cursor`. Binding it (even to `null`)
   * turns on cursor paging: DataTable does not sort, filter, or slice `rows`
   * locally and shows a previous / next pager.
   *
   * @default undefined
   */
  cursor?: PaginationCursor;

  /**
   * Extra props for internal parts (`table`, `wrapper`, checkboxes, …).
   *
   * @default undefined
   */
  customProps?: DataTableCustomProps;

  /**
   * Controlled expanded row ids.
   *
   * @default undefined
   */
  expanded?: string[];

  /**
   * Overlay shell for column filter panels. `auto` uses `menu` on desktop
   * and `drawer` on mobile.
   *
   * @default "auto"
   */
  filterOverlay?: FieldOverlayMode;

  /**
   * Controlled column filters: column id → selected option values.
   *
   * @default undefined
   */
  filters?: DataTableFilters;

  /**
   * Stretch the table to at least the wrapper width. When `false`, the
   * wrapper hugs column content, and pagination / per-page follow that width.
   *
   * @default true
   */
  full?: boolean;

  /**
   * Stable row id. Required for reliable selection.
   *
   * @default undefined
   */
  getRowId?: (row: T) => string;

  /**
   * Controlled hidden column ids. Omit to let the table own visibility.
   *
   * @default undefined
   */
  hiddenColumns?: string[];

  /**
   * Row hover styles on the body.
   *
   * @default false
   */
  hoverable?: boolean;

  /**
   * Show the loading region (`aria-busy` on the table).
   *
   * @default false
   */
  loading?: boolean;

  /**
   * How `loading` is shown. `overlay` dims the table; `bar` dims the table
   * and draws a progress line under the header.
   *
   * @default "overlay"
   */
  loadingVariant?: DataTableLoadingVariant;

  /**
   * Cursor of the next page in cursor paging. `null` disables next.
   *
   * @default undefined
   */
  nextCursor?: PaginationCursor;

  /**
   * Controlled page for the built-in chrome pager (1-based).
   *
   * @default undefined
   */
  page?: number;

  /**
   * Total pages for the built-in chrome pager. Use this or `totalCount`.
   *
   * @default undefined
   */
  pageCount?: number;

  /**
   * Page size. With `page` and no `pageCount`/`totalCount`, slices `rows`
   * locally. With server paging, only drives the per-page Select.
   *
   * @default undefined
   */
  perPage?: number;

  /**
   * Options for the built-in per-page Select.
   *
   * @default [10, 25, 50, 100]
   */
  perPageOptions?: number[];

  /**
   * Cursor of the previous page in cursor paging. `null` disables previous.
   *
   * @default undefined
   */
  prevCursor?: PaginationCursor;

  /**
   * Adds a drag handle to each item of the Columns panel, and turns that
   * panel on. Arrow up and down on the handle move the column too.
   *
   * @default false
   */
  reorderable?: boolean;

  /**
   * Adds a resize handle at the end of each header. Double click, or Enter,
   * on the handle goes back to the original width; arrow keys resize.
   *
   * @default false
   */
  resizable?: boolean;

  /**
   * Every result selected through "Select all results" on server data:
   * `null` for only the ids in `selection`, or every row that matches the
   * current filters and search except the `excluded` ids. Binding it turns
   * on the offer. Changing the filters or the search sets it back to `null`.
   *
   * @default undefined
   */
  resultsSelection?: DataTableResultsSelection;

  /**
   * Corner radius of the table wrapper, header, and footer.
   *
   * @default "lg"
   */
  rounded?: MergeProps<TableRounded, TableRoundedOverrides>;

  /**
   * Current page of data (or the full set when not paging on the server).
   *
   * @default []
   */
  rows?: T[];

  /**
   * Controlled toolbar search query. Omit to let the table own the query.
   * Filters `searchable` columns client-side, or all visible columns when
   * none are `searchable`. Server-paged tables emit only.
   *
   * @default undefined
   */
  search?: string;

  /**
   * Controlled selected row ids. Stays `[]` while every result is selected
   * (see `resultsSelection`).
   *
   * @default undefined
   */
  selection?: string[];

  /**
   * Row selection chrome: radios (`single`) or checkboxes (`multiple`).
   *
   * @default "multiple"
   */
  selectionMode?: DataTableSelectionMode;

  /**
   * Shows a row of chips under the toolbar, one per filtered column, each
   * with a remove button, and "Clear filters" at the end.
   *
   * @default false
   */
  showActiveFilters?: boolean;

  /**
   * Show the column visibility toolbar button without a `hiddenColumns`
   * binding. The table keeps hidden ids internally when `hiddenColumns` is
   * unset. Bind `hiddenColumns` to show the control as controlled.
   *
   * @default false
   */
  showColumnVisibility?: boolean;

  /**
   * Show the toolbar search field without a `search` binding. The table
   * keeps the query internally when `search` is unset. Bind `search` to
   * show the field as controlled.
   *
   * @default false
   */
  showSearch?: boolean;

  /**
   * Cell padding / type scale.
   *
   * @default "md"
   */
  size?: MergeProps<TableSize, TableSizeOverrides>;

  /**
   * Controlled sort: one column, or `null` when unsorted.
   *
   * @default undefined
   */
  sorting?: DataTableSorting;

  /**
   * Stick header cells to the page (`true`) or inside the wrapper (`"boxed"`).
   * For boxed, set a max height on `classes.wrapper` or `classes.root`.
   *
   * @default false
   */
  stickyHeader?: DataTableStickyHeader;

  /**
   * Alternating body row surfaces.
   *
   * @default false
   */
  striped?: boolean;

  /**
   * Total item count when the app owns paging. Derives page count with
   * `perPage`. Use this or `pageCount`, not both (`pageCount` wins).
   *
   * @default undefined
   */
  totalCount?: number;

  /**
   * Chrome treatment (`plain` / `ghost` / `bordered`).
   *
   * @default "plain"
   */
  variant?: MergeProps<TableVariant, TableVariantOverrides>;

  /**
   * Renders only the rows near the visible area, for tables with thousands of
   * rows. The rows scroll inside the wrapper, so `stickyHeader` works as
   * `"boxed"`, and the columns share a fixed layout. The wrapper is 32rem tall
   * at most: change it with a max height on `classes.wrapper` or
   * `classes.root`.
   *
   * @default false
   */
  virtual?: boolean;
}

/**
 * Opinionated data table slots. Per-column cells use `#item.{columnId}`
 * (`row`, `value`) and override `columns[].cell`.
 */
export interface DataTableSlots<T = unknown> {
  /**
   * Shown when `rows` is empty.
   */
  empty?: Slot<undefined>;

  /**
   * Rendered in a spanning row when a row is expanded.
   */
  expanded?: Slot<{ row: T }>;

  /**
   * Region below the table, above the chrome footer.
   */
  footer?: Slot<undefined>;

  /**
   * Catch-all cell slot when `#item.{columnId}` is not set.
   */
  item?: Slot<DataTableItemSlotProps<T>>;

  /**
   * Indicator shown when `loading` is set. Overlay defaults to a spin; bar
   * defaults to `Progress` under the header.
   */
  loading?: Slot<undefined>;

  /**
   * Replaces the built-in chrome pager. Receives `page`, `count`, and
   * `onPageChange`, plus `cursor`, `nextCursor`, `prevCursor`, `hasNext`,
   * `hasPrevious`, `onNext`, and `onPrevious`.
   */
  pagination?: Slot<DataTablePaginationSlotProps>;

  /**
   * Replaces the built-in per-page Select. Receives `perPage`, `options`,
   * and `onPerPageChange`.
   */
  perPage?: Slot<DataTablePerPageSlotProps>;

  /**
   * Replaces the toolbar search field.
   */
  search?: Slot<undefined>;

  /**
   * Replaces the selection summary (`selected of total`). Receives
   * `selectedCount` / `totalCount`.
   */
  selected?: Slot<DataTableSelectedSlotProps>;

  /**
   * Leading toolbar region (left of Columns / Search).
   */
  toolbar?: Slot<undefined>;

  /**
   * Extra controls beside Columns and Search in the toolbar end cluster.
   */
  toolbarActions?: Slot<undefined>;
}

export type DataTableProps<T = unknown> = MergeHtmlProps<
  DataTableOwnProps<T>,
  HTMLAttributes
>;
