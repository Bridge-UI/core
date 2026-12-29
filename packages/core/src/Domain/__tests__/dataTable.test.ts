// @vitest-environment happy-dom

// ** External Imports
import { describe, expect, test, vi } from "vitest";

// ** Local Imports
import { createNativeDateAdapter } from "@/Adapters/date";
import {
  DATATABLE_CHROME_COLUMN_WIDTH_PX,
  DATATABLE_EXPAND_COLUMN_ID,
  DATATABLE_PER_PAGE_OPTIONS,
  DATATABLE_SELECTION_COLUMN_ID,
  DATATABLE_STICKY_WIDTH_PX,
  DEFAULT_DATATABLE_PER_PAGE,
  applyDataTableColumnWidths,
  arrangeDataTableColumns,
  clampDataTableColumnWidth,
  createDataTableRangeFilter,
  filterDataTableFilterOptions,
  filterDataTableRows,
  flattenDataTableFilterOptionValues,
  getDataTableAriaSort,
  getDataTableChromeTextClass,
  getDataTableColumnAccessor,
  getDataTableColumnCssWidth,
  getDataTableColumnFilterValues,
  getDataTableColumnGroup,
  getDataTableColumnRange,
  getDataTableColumnSearch,
  getDataTableColumnTrack,
  getDataTableColumnWidthPx,
  getDataTableControlSize,
  getDataTableDefaultCellContent,
  getDataTableFooterLayout,
  getDataTableFooterTextClass,
  getDataTableGridTemplate,
  getDataTableHeaderCells,
  getDataTableHiddenColumnIds,
  getDataTablePaginationSlotProps,
  getDataTablePerPageOptions,
  getDataTablePerPageSelectOptions,
  getDataTableResetHiddenColumnIds,
  getDataTableResolvedPageCount,
  getDataTableResolvedPerPage,
  getDataTableResultsSelectAllState,
  getDataTableSelectAllOffer,
  getDataTableSelectAllState,
  getDataTableSelectedCount,
  getDataTableSelectionTotal,
  getDataTableSortIcon,
  getDataTableSortLabel,
  getDataTableStickyInsets,
  getDataTableStickyPing,
  hasDataTableSelectionActions,
  isDataTableActionDisabled,
  isDataTableClientPaged,
  isDataTableColumnFilterable,
  isDataTableColumnFiltered,
  isDataTableColumnRangeSet,
  isDataTableColumnRanged,
  isDataTableColumnResizable,
  isDataTableColumnSearchable,
  isDataTableColumnSearched,
  isDataTableCursorPaged,
  isDataTableExpandEnabled,
  isDataTablePagingAmbiguous,
  isDataTablePerPageEnabled,
  isDataTableResultsSelectionEnabled,
  isDataTableRowInResults,
  isDataTableSearchEnabled,
  isDataTableSelectionEnabled,
  isDataTableSelectionMultiple,
  isDataTableServerPaged,
  isDataTableStickyHeader,
  isDataTableStickyHeaderBoxed,
  isDataTableValueInRange,
  isDataTableVisibilityEnabled,
  matchDataTableSearch,
  matchesDataTableFilterValues,
  moveDataTableColumn,
  resolveDataTableColumnOrder,
  resolveDataTableRowId,
  rowMatchesDataTableColumnSearch,
  rowMatchesDataTableToolbarSearch,
  rowSelectionToIds,
  selectionToRowSelection,
  setDataTableColumnFilter,
  setDataTableColumnRange,
  setDataTableColumnSearch,
  setDataTableColumnWidth,
  setDataTableFilterDraftAll,
  setDataTableRowSelection,
  sliceDataTablePage,
  toDataTableRangeDate,
  toggleDataTableColumnVisibility,
  toggleDataTableFilterDraft,
  toggleDataTablePageSelection,
  toggleDataTableResultsPage,
  toggleDataTableResultsRow,
  toggleDataTableRowExpansion,
  toggleDataTableRowSelection,
  toggleDataTableSorting,
  type DataTableColumnRanges,
} from "@/Domain/dataTable";

describe("getDataTableControlSize", () => {
  test("it should use sm controls for sm and md tables", () => {
    expect(getDataTableControlSize("sm")).toBe("sm");
    expect(getDataTableControlSize("md")).toBe("sm");
    expect(getDataTableControlSize(undefined)).toBe("sm");
  });

  test("it should use md controls for lg tables", () => {
    expect(getDataTableControlSize("lg")).toBe("md");
  });
});

describe("getDataTableChromeTextClass", () => {
  test("it should match the chrome control size", () => {
    expect(getDataTableChromeTextClass("sm")).toBe("text-xs");
    expect(getDataTableChromeTextClass("md")).toBe("text-xs");
    expect(getDataTableChromeTextClass("lg")).toBe("text-sm");
  });

  test("it should follow the Label size tokens from the registry", () => {
    expect(
      getDataTableChromeTextClass("md", {
        Label: { tokens: { size: { sm: "text-[11px]" } } },
      }),
    ).toBe("text-[11px]");
  });
});

describe("getDataTableFooterTextClass", () => {
  test("it should match the table text size", () => {
    expect(getDataTableFooterTextClass("sm")).toBe("text-xs");
    expect(getDataTableFooterTextClass(undefined)).toBe("text-sm");
    expect(getDataTableFooterTextClass("lg")).toBe("text-base");
  });

  test("it should follow the Table size tokens from the registry", () => {
    expect(
      getDataTableFooterTextClass("md", {
        Table: { tokens: { size: { md: { table: "text-[13px]" } } } },
      }),
    ).toBe("text-[13px]");
  });
});

describe("getDataTableFooterLayout", () => {
  test("it should use the wide breakpoint for three clusters", () => {
    expect(
      getDataTableFooterLayout({
        showPager: true,
        showPerPage: true,
        showSelected: true,
      }),
    ).toEqual({ breakpoint: "wide", justify: "between" });
  });

  test("it should use the compact breakpoint for two clusters", () => {
    expect(
      getDataTableFooterLayout({
        showPager: true,
        showPerPage: true,
        showSelected: false,
      }),
    ).toEqual({ justify: "between", breakpoint: "compact" });
  });

  test("it should pin a single pager cluster to the end", () => {
    expect(
      getDataTableFooterLayout({
        showPager: true,
        showPerPage: false,
        showSelected: false,
      }),
    ).toEqual({ justify: "end", breakpoint: null });
  });

  test("it should pin a single selection summary to the start", () => {
    expect(
      getDataTableFooterLayout({
        showPager: false,
        showPerPage: false,
        showSelected: true,
      }),
    ).toEqual({ breakpoint: null, justify: "start" });
  });
});

describe("getDataTableSelectionTotal", () => {
  test("it should prefer totalCount over the row count", () => {
    expect(getDataTableSelectionTotal({ rowCount: 10 })).toBe(10);
    expect(getDataTableSelectionTotal({ rowCount: 10, totalCount: 68 })).toBe(
      68,
    );
  });
});

describe("getDataTableAriaSort", () => {
  test("it should return none when unsorted or another column is active", () => {
    expect(getDataTableAriaSort(null, "name")).toBe("none");
    expect(getDataTableAriaSort({ id: "role", desc: false }, "name")).toBe(
      "none",
    );
  });

  test("it should return ascending or descending for the active column", () => {
    expect(getDataTableAriaSort({ id: "name", desc: true }, "name")).toBe(
      "descending",
    );
    expect(getDataTableAriaSort({ id: "name", desc: false }, "name")).toBe(
      "ascending",
    );
  });
});

describe("getDataTableSortIcon", () => {
  test("it should map aria-sort to a chevron icon", () => {
    expect(getDataTableSortIcon("none")).toBe("chevronUpDown");
    expect(getDataTableSortIcon("ascending")).toBe("chevronUp");
    expect(getDataTableSortIcon("descending")).toBe("chevronDown");
  });
});

describe("getDataTableSortLabel", () => {
  test("it should map aria-sort to the next sort action", () => {
    expect(getDataTableSortLabel("none")).toBe("Sort ascending");
    expect(getDataTableSortLabel("ascending")).toBe("Sort descending");
    expect(getDataTableSortLabel("descending")).toBe("Cancel sorting");
  });
});

describe("toggleDataTableSorting", () => {
  test("it should cycle unsorted to asc to desc to unsorted", () => {
    expect(toggleDataTableSorting(null, "name")).toEqual({
      id: "name",
      desc: false,
    });
    expect(toggleDataTableSorting({ id: "role", desc: true }, "name")).toEqual({
      id: "name",
      desc: false,
    });
    expect(toggleDataTableSorting({ id: "name", desc: false }, "name")).toEqual(
      { id: "name", desc: true },
    );
    expect(toggleDataTableSorting({ id: "name", desc: true }, "name")).toBe(
      null,
    );
  });
});

describe("isDataTableServerPaged", () => {
  test("it should require page plus pageCount or totalCount", () => {
    expect(isDataTableServerPaged(1, 4)).toBe(true);
    expect(isDataTableServerPaged(1, undefined, 40)).toBe(true);
    expect(isDataTableServerPaged(1, undefined)).toBe(false);
    expect(isDataTableServerPaged(undefined, 4)).toBe(false);
  });

  test("it should be server-paged in cursor paging", () => {
    expect(isDataTableServerPaged(1, undefined, undefined, true)).toBe(true);
    expect(isDataTableServerPaged(undefined, undefined, undefined, true)).toBe(
      true,
    );
  });
});

describe("isDataTableCursorPaged", () => {
  test("it should detect a bound cursor or cursor props", () => {
    expect(isDataTableCursorPaged({})).toBe(false);
    expect(isDataTableCursorPaged({ cursor: null })).toBe(true);
    expect(isDataTableCursorPaged({ prevCursor: "a" })).toBe(true);
    expect(isDataTableCursorPaged({ nextCursor: null })).toBe(true);
    expect(isDataTableCursorPaged({ hasCursorHandler: true })).toBe(true);
    expect(isDataTableCursorPaged({ hasCursorHandler: false })).toBe(false);
  });
});

describe("isDataTablePagingAmbiguous", () => {
  test("it should flag cursor props mixed with numbered server paging", () => {
    expect(isDataTablePagingAmbiguous(1, 4, undefined, true)).toBe(true);
    expect(isDataTablePagingAmbiguous(1, undefined, 40, true)).toBe(true);
    expect(isDataTablePagingAmbiguous(1, undefined, undefined, true)).toBe(
      false,
    );
    expect(isDataTablePagingAmbiguous(1, 4, undefined, false)).toBe(false);
  });
});

describe("isDataTableClientPaged", () => {
  test("it should slice locally when page and perPage are set without totals", () => {
    expect(isDataTableClientPaged(1, 10, undefined)).toBe(true);
    expect(isDataTableClientPaged(1, 10, 4)).toBe(false);
    expect(isDataTableClientPaged(1, 10, undefined, 40)).toBe(false);
    expect(isDataTableClientPaged(1, undefined, undefined)).toBe(false);
  });

  test("it should not slice locally in cursor paging", () => {
    expect(isDataTableClientPaged(1, 10, undefined, undefined, true)).toBe(
      false,
    );
  });
});

describe("getDataTablePaginationSlotProps", () => {
  test("it should step the page within count in numbered paging", () => {
    const onPageChange = vi.fn();
    const onCursorChange = vi.fn();

    const props = getDataTablePaginationSlotProps({
      page: 2,
      count: 3,
      onPageChange,
      onCursorChange,
      cursorPaged: false,
    });

    expect(props).toMatchObject({
      page: 2,
      count: 3,
      cursor: null,
      hasNext: true,
      nextCursor: null,
      prevCursor: null,
      hasPrevious: true,
    });

    props.onNext();
    props.onPrevious();

    expect(onPageChange.mock.calls).toEqual([[3], [1]]);
    expect(onCursorChange).not.toHaveBeenCalled();
  });

  test("it should set the cursor to the next or previous cursor", () => {
    const onPageChange = vi.fn();
    const onCursorChange = vi.fn();

    const props = getDataTablePaginationSlotProps({
      cursor: "b",
      onPageChange,
      onCursorChange,
      nextCursor: "c",
      prevCursor: "a",
      cursorPaged: true,
    });

    expect(props).toMatchObject({
      count: 1,
      cursor: "b",
      hasNext: true,
      hasPrevious: true,
    });

    props.onNext();
    props.onPrevious();

    expect(onCursorChange.mock.calls).toEqual([["c"], ["a"]]);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  test("it should disable controls when a cursor is null", () => {
    const onCursorChange = vi.fn();

    const props = getDataTablePaginationSlotProps({
      onCursorChange,
      prevCursor: null,
      nextCursor: null,
      cursorPaged: true,
      onPageChange: vi.fn(),
    });

    expect(props.hasNext).toBe(false);
    expect(props.hasPrevious).toBe(false);

    props.onNext();
    props.onPrevious();

    expect(onCursorChange).not.toHaveBeenCalled();
  });
});

describe("isDataTablePerPageEnabled", () => {
  test("it should enable when perPage, a handler, or a slot is present", () => {
    expect(isDataTablePerPageEnabled(10, false, false)).toBe(true);
    expect(isDataTablePerPageEnabled(undefined, true, false)).toBe(true);
    expect(isDataTablePerPageEnabled(undefined, false, true)).toBe(true);
    expect(isDataTablePerPageEnabled(undefined, false, false)).toBe(false);
  });
});

describe("getDataTableResolvedPerPage", () => {
  test("it should fall back to the default for missing or invalid sizes", () => {
    expect(getDataTableResolvedPerPage(25)).toBe(25);
    expect(getDataTableResolvedPerPage(undefined)).toBe(
      DEFAULT_DATATABLE_PER_PAGE,
    );
    expect(getDataTableResolvedPerPage(0)).toBe(DEFAULT_DATATABLE_PER_PAGE);
  });
});

describe("getDataTableResolvedPageCount", () => {
  test("it should prefer pageCount then totalCount then filtered rows", () => {
    expect(
      getDataTableResolvedPageCount({ pageCount: 4, totalCount: 40 }),
    ).toBe(4);
    expect(getDataTableResolvedPageCount({ perPage: 10, totalCount: 40 })).toBe(
      4,
    );
    expect(
      getDataTableResolvedPageCount({
        perPage: 10,
        clientPaged: true,
        filteredCount: 23,
      }),
    ).toBe(3);
    expect(getDataTableResolvedPageCount({})).toBe(undefined);
  });
});

describe("getDataTablePerPageSelectOptions", () => {
  test("it should insert a custom perPage into the option list", () => {
    expect(getDataTablePerPageOptions()).toEqual([10, 25, 50, 100]);
    expect(DATATABLE_PER_PAGE_OPTIONS).toEqual([10, 25, 50, 100]);
    expect(getDataTablePerPageSelectOptions(15, [10, 25])).toEqual([
      10, 15, 25,
    ]);
  });
});

describe("sliceDataTablePage", () => {
  test("it should return the requested page of rows", () => {
    expect(sliceDataTablePage(["a", "b", "c", "d"], 2, 2)).toEqual(["c", "d"]);
    expect(sliceDataTablePage(["a", "b"], 1, 10)).toEqual(["a", "b"]);
  });
});

describe("isDataTableStickyHeader", () => {
  test("it should enable page and boxed sticky headers", () => {
    expect(isDataTableStickyHeader(true)).toBe(true);
    expect(isDataTableStickyHeader("")).toBe(true);
    expect(isDataTableStickyHeader("true")).toBe(true);
    expect(isDataTableStickyHeader("boxed")).toBe(true);
    expect(isDataTableStickyHeader(false)).toBe(false);
    expect(isDataTableStickyHeaderBoxed("boxed")).toBe(true);
    expect(isDataTableStickyHeaderBoxed(true)).toBe(false);
  });
});

describe("isDataTableSelectionEnabled", () => {
  test("it should enable when ids or a handler are present", () => {
    expect(isDataTableSelectionEnabled([], false)).toBe(true);
    expect(isDataTableSelectionEnabled(undefined, true)).toBe(true);
    expect(isDataTableSelectionEnabled(undefined, false)).toBe(false);
  });
});

describe("resolveDataTableRowId", () => {
  test("it should prefer getRowId then row.id then the index", () => {
    expect(resolveDataTableRowId({ id: 7 }, 3)).toBe("7");
    expect(resolveDataTableRowId({ name: "Ada" }, 3)).toBe("3");
    expect(resolveDataTableRowId({ id: "a" }, 0, (row) => row.id)).toBe("a");
  });
});

describe("getDataTableColumnAccessor", () => {
  test("it should use accessor or the column id", () => {
    expect(getDataTableColumnAccessor({ name: "Ada" }, { id: "name" })).toBe(
      "Ada",
    );
    expect(
      getDataTableColumnAccessor(
        { user: { name: "Ada" } },
        { id: "name", accessor: (row) => row.user.name },
      ),
    ).toBe("Ada");
  });
});

describe("getDataTableDefaultCellContent", () => {
  test("it should stringify accessors and skip empty values", () => {
    expect(getDataTableDefaultCellContent(0)).toBe("0");
    expect(getDataTableDefaultCellContent("")).toBe(null);
    expect(getDataTableDefaultCellContent(null)).toBe(null);
    expect(getDataTableDefaultCellContent("Ada")).toBe("Ada");
  });
});

describe("matchDataTableSearch", () => {
  test("it should match case-insensitive contains and ignore empty queries", () => {
    expect(matchDataTableSearch("Ada", "")).toBe(true);
    expect(matchDataTableSearch("Ada", "ad")).toBe(true);
    expect(matchDataTableSearch(null, "ad")).toBe(false);
    expect(matchDataTableSearch("Ada", "xyz")).toBe(false);
  });
});

describe("rowMatchesDataTableToolbarSearch", () => {
  const row = { name: "Ada", role: "Engineer" };
  const columns = [{ id: "name", searchable: true }, { id: "role" }];

  test("it should search searchable columns when any exist", () => {
    expect(rowMatchesDataTableToolbarSearch(row, columns, "Ada")).toBe(true);
    expect(rowMatchesDataTableToolbarSearch(row, columns, "Engineer")).toBe(
      false,
    );
  });

  test("it should search all visible columns when none are searchable", () => {
    expect(
      rowMatchesDataTableToolbarSearch(
        row,
        [{ id: "name" }, { id: "role" }],
        "Engineer",
      ),
    ).toBe(true);
  });

  test("it should skip hidden columns", () => {
    expect(
      rowMatchesDataTableToolbarSearch(row, columns, "Ada", ["name"]),
    ).toBe(false);
  });
});

describe("isDataTableSearchEnabled", () => {
  test("it should enable when search, a handler, a slot, or showSearch is set", () => {
    expect(isDataTableSearchEnabled("", false, false)).toBe(true);
    expect(isDataTableSearchEnabled(undefined, true, false)).toBe(true);
    expect(isDataTableSearchEnabled(undefined, false, true)).toBe(true);
    expect(isDataTableSearchEnabled(undefined, false, false)).toBe(false);
    expect(isDataTableSearchEnabled(undefined, false, false, true)).toBe(true);
    expect(isDataTableSearchEnabled("", false, false, false)).toBe(true);
  });
});

describe("getDataTableColumnTrack", () => {
  test("it should map width and the selection column to grid tracks", () => {
    expect(getDataTableColumnTrack(120)).toBe("120px");
    expect(getDataTableColumnTrack("8rem")).toBe("8rem");
    expect(getDataTableColumnTrack(undefined, true)).toBe("3rem");
    expect(getDataTableColumnTrack(undefined)).toBe("minmax(0, 1fr)");
    expect(getDataTableColumnTrack(undefined, false, false)).toBe(
      "max-content",
    );
  });
});

describe("getDataTableGridTemplate", () => {
  test("it should join column tracks for a row", () => {
    expect(getDataTableGridTemplate([])).toBe("minmax(0, 1fr)");
    expect(getDataTableGridTemplate([], false)).toBe("max-content");
    expect(
      getDataTableGridTemplate([{ isSelection: true }, {}, { width: 160 }]),
    ).toBe("3rem minmax(0, 1fr) 160px");
    expect(
      getDataTableGridTemplate(
        [{ isSelection: true }, {}, { width: 160 }],
        false,
      ),
    ).toBe("3rem max-content 160px");
    expect(getDataTableGridTemplate([{ isExpand: true }])).toBe("3rem");
  });
});

describe("getDataTableColumnWidthPx", () => {
  test("it should parse px rem and chrome widths", () => {
    expect(getDataTableColumnWidthPx(120)).toBe(120);
    expect(getDataTableColumnWidthPx("8rem")).toBe(128);
    expect(getDataTableColumnWidthPx("100px")).toBe(100);
    expect(getDataTableColumnWidthPx(undefined)).toBe(
      DATATABLE_STICKY_WIDTH_PX,
    );
    expect(getDataTableColumnWidthPx(undefined, true)).toBe(
      DATATABLE_CHROME_COLUMN_WIDTH_PX,
    );
  });
});

describe("getDataTableStickyInsets", () => {
  test("it should pin start and end columns with offsets", () => {
    const insets = getDataTableStickyInsets(
      [
        { isSelection: true, id: DATATABLE_SELECTION_COLUMN_ID },
        { id: "name", width: 120, sticky: "start" },
        { id: "role" },
        { width: 80, id: "actions", sticky: "end" },
      ],
      1,
    );

    expect(insets.name?.edge).toBe(true);
    expect(insets.name?.style?.left).toBe(48);
    expect(insets.role?.style).toBeUndefined();
    expect(insets.actions?.style?.right).toBe(0);
    expect(insets[DATATABLE_SELECTION_COLUMN_ID]?.style?.left).toBe(0);
  });
});

describe("getDataTableStickyPing", () => {
  test("it should hide both shadows when the grid does not overflow", () => {
    expect(getDataTableStickyPing(0, 400, 400)).toEqual({
      end: false,
      start: false,
    });
  });

  test("it should ping start after scrolling and end before the last pixel", () => {
    expect(getDataTableStickyPing(0, 800, 400)).toEqual({
      end: true,
      start: false,
    });
    expect(getDataTableStickyPing(200, 800, 400)).toEqual({
      end: true,
      start: true,
    });
    expect(getDataTableStickyPing(400, 800, 400)).toEqual({
      end: false,
      start: true,
    });
  });
});

describe("getDataTableHiddenColumnIds", () => {
  test("it should collect hidden column ids", () => {
    expect(
      getDataTableHiddenColumnIds([
        { id: "name", hidden: false },
        { id: "role", hidden: true },
      ]),
    ).toEqual(["role"]);
  });
});

describe("getDataTableResetHiddenColumnIds", () => {
  test("it should keep only columns that cannot be shown", () => {
    expect(
      getDataTableResetHiddenColumnIds([
        { id: "name", hideable: false },
        { id: "role", hideable: true },
      ]),
    ).toEqual(["name"]);
  });
});

describe("toggleDataTableColumnVisibility", () => {
  test("it should hide a column and keep one visible", () => {
    expect(DATATABLE_EXPAND_COLUMN_ID).toBe("__bridge-expand");
    expect(isDataTableVisibilityEnabled([], true)).toBe(true);
    expect(isDataTableVisibilityEnabled(undefined, false)).toBe(false);
    expect(isDataTableVisibilityEnabled(undefined, false, true)).toBe(true);
    expect(isDataTableVisibilityEnabled([], true, false)).toBe(true);
    expect(isDataTableExpandEnabled(undefined, false, true)).toBe(true);
    expect(
      toggleDataTableColumnVisibility([], "role", true, ["name", "role"]),
    ).toEqual(["role"]);
    expect(toggleDataTableColumnVisibility([], "name", true, ["name"])).toEqual(
      [],
    );
  });
});

describe("toggleDataTableRowExpansion", () => {
  test("it should add or remove an expanded row id", () => {
    expect(toggleDataTableRowExpansion([], "a", true)).toEqual(["a"]);
    expect(toggleDataTableRowExpansion(["a"], "a", false)).toEqual([]);
  });
});

describe("selectionToRowSelection", () => {
  test("it should map ids to a record", () => {
    expect(selectionToRowSelection(undefined)).toEqual({});
    expect(selectionToRowSelection(["a", "b"])).toEqual({ a: true, b: true });
  });
});

describe("rowSelectionToIds", () => {
  test("it should keep only selected ids", () => {
    expect(rowSelectionToIds({ a: true, c: true, b: false })).toEqual([
      "a",
      "c",
    ]);
  });
});

describe("getDataTableSelectAllState", () => {
  test("it should report checked and indeterminate for the page", () => {
    expect(getDataTableSelectAllState([], [])).toEqual({
      checked: false,
      indeterminate: false,
    });
    expect(getDataTableSelectAllState(["a", "b"], ["a", "b"])).toEqual({
      checked: true,
      indeterminate: false,
    });
    expect(getDataTableSelectAllState(["a", "b"], ["a"])).toEqual({
      checked: false,
      indeterminate: true,
    });
  });
});

describe("toggleDataTableRowSelection", () => {
  test("it should add or remove a row id", () => {
    expect(toggleDataTableRowSelection(["a"], "a", true)).toEqual(["a"]);
    expect(toggleDataTableRowSelection(["a"], "b", true)).toEqual(["a", "b"]);
    expect(toggleDataTableRowSelection(["a", "b"], "a", false)).toEqual(["b"]);
  });
});

describe("toggleDataTablePageSelection", () => {
  test("it should select or clear the page without dropping other ids", () => {
    expect(DATATABLE_SELECTION_COLUMN_ID).toBe("__bridge-selection");
    expect(toggleDataTablePageSelection(["z"], ["a", "b"], true)).toEqual([
      "z",
      "a",
      "b",
    ]);
    expect(
      toggleDataTablePageSelection(["z", "a", "b"], ["a", "b"], false),
    ).toEqual(["z"]);
  });
});

describe("setDataTableRowSelection", () => {
  test("it should replace the selection in single mode", () => {
    expect(setDataTableRowSelection(["a"], "b", true, "single")).toEqual(["b"]);
    expect(setDataTableRowSelection(["a"], "a", false, "single")).toEqual([]);
  });

  test("it should toggle ids in multiple mode", () => {
    expect(isDataTableSelectionMultiple(undefined)).toBe(true);
    expect(isDataTableSelectionMultiple("single")).toBe(false);
    expect(setDataTableRowSelection(["a"], "b", true)).toEqual(["a", "b"]);
    expect(setDataTableRowSelection(["a", "b"], "a", false)).toEqual(["b"]);
  });
});

describe("setDataTableColumnFilter", () => {
  test("it should set or omit a column key", () => {
    expect(
      isDataTableColumnFilterable({ filters: [{ label: "A", value: "a" }] }),
    ).toBe(true);
    expect(isDataTableColumnFilterable({ filters: [] })).toBe(false);
    expect(isDataTableColumnFilterable({ range: "date" })).toBe(true);
    expect(isDataTableColumnFilterable({ searchable: true })).toBe(true);
    expect(isDataTableColumnSearchable({ searchable: true })).toBe(true);
    expect(isDataTableColumnSearchable({ searchable: false })).toBe(false);
    expect(getDataTableColumnFilterValues({ role: ["a"] }, "role")).toEqual([
      "a",
    ]);
    expect(isDataTableColumnFiltered({ role: ["a"] }, "name")).toBe(false);
    expect(setDataTableColumnFilter({ role: ["a"] }, "name", ["b"])).toEqual({
      role: ["a"],
      name: ["b"],
    });
    expect(setDataTableColumnFilter({ role: ["a"] }, "role", [])).toEqual({});
  });
});

describe("setDataTableColumnSearch", () => {
  const columns = [{ id: "name" }, { id: "role" }];

  test("it should set or omit a column query and match rows", () => {
    expect(getDataTableColumnSearch({ name: "Ada" }, "name")).toBe("Ada");
    expect(isDataTableColumnSearched({ name: "Ada" }, "role")).toBe(false);
    expect(setDataTableColumnSearch({ name: "Ada" }, "role", "eng")).toEqual({
      name: "Ada",
      role: "eng",
    });
    expect(setDataTableColumnSearch({ name: "Ada" }, "name", "  ")).toEqual({});
    expect(
      rowMatchesDataTableColumnSearch(
        { role: "Engineer", name: "Ada Lovelace" },
        columns,
        { name: "ada" },
      ),
    ).toBe(true);
    expect(
      rowMatchesDataTableColumnSearch(
        { role: "Researcher", name: "Alan Turing" },
        columns,
        { name: "ada" },
      ),
    ).toBe(false);
    expect(
      rowMatchesDataTableColumnSearch(
        { role: "Researcher", name: "Alan Turing" },
        columns,
        { name: "ada" },
        ["name"],
      ),
    ).toBe(true);
  });
});

describe("toggleDataTableFilterDraft", () => {
  test("it should toggle values or replace in single-select", () => {
    expect(toggleDataTableFilterDraft(["a"], "b", true)).toEqual(["a", "b"]);
    expect(toggleDataTableFilterDraft(["a", "b"], "a", false)).toEqual(["b"]);
    expect(toggleDataTableFilterDraft(["a"], "b", true, false)).toEqual(["b"]);
    expect(toggleDataTableFilterDraft(["a"], "a", false, false)).toEqual([]);
  });
});

describe("filterDataTableFilterOptions", () => {
  const options = [
    { label: "Engineer", value: "Engineer" },
    {
      label: "Science",
      value: "science",
      children: [
        { label: "Researcher", value: "Researcher" },
        { label: "Mathematician", value: "Mathematician" },
      ],
    },
  ];

  test("it should filter leaves and keep matching groups", () => {
    expect(filterDataTableFilterOptions(options, "eng")).toEqual([
      { label: "Engineer", value: "Engineer" },
    ]);
    expect(
      filterDataTableFilterOptions(options, "science")[0]?.children,
    ).toHaveLength(2);
    expect(
      flattenDataTableFilterOptionValues(
        filterDataTableFilterOptions(options, "math"),
      ),
    ).toEqual(["Mathematician"]);
  });
});

describe("setDataTableFilterDraftAll", () => {
  test("it should add or remove a value set on the draft", () => {
    expect(setDataTableFilterDraftAll(["a"], ["b", "c"], true)).toEqual([
      "a",
      "b",
      "c",
    ]);
    expect(setDataTableFilterDraftAll(["a", "b"], ["b", "c"], false)).toEqual([
      "a",
    ]);
  });
});

describe("getDataTableColumnCssWidth", () => {
  test("it should resolve chrome, numeric, and CSS widths", () => {
    expect(getDataTableColumnCssWidth(undefined)).toBeUndefined();
    expect(getDataTableColumnCssWidth(120)).toBe("120px");
    expect(getDataTableColumnCssWidth("8rem")).toBe("8rem");
    expect(getDataTableColumnCssWidth(undefined, true)).toBe("3rem");
  });
});

describe("isDataTableResultsSelectionEnabled", () => {
  test("it should enable results selection when the value or its handler is bound", () => {
    expect(isDataTableResultsSelectionEnabled(null, false)).toBe(true);
    expect(isDataTableResultsSelectionEnabled(undefined, true)).toBe(true);
    expect(isDataTableResultsSelectionEnabled(undefined, false)).toBe(false);
  });
});

describe("isDataTableRowInResults", () => {
  test("it should select every row but the excluded ones", () => {
    expect(isDataTableRowInResults(null, "1")).toBe(false);
    expect(isDataTableRowInResults({ excluded: ["2"] }, "1")).toBe(true);
    expect(isDataTableRowInResults({ excluded: ["2"] }, "2")).toBe(false);
  });
});

describe("toggleDataTableResultsRow", () => {
  test("it should exclude an unchecked row and include it again when checked", () => {
    expect(toggleDataTableResultsRow(null, "1", false, 10)).toBeNull();
    expect(
      toggleDataTableResultsRow({ excluded: ["1"] }, "1", true, 10),
    ).toEqual({
      excluded: [],
    });
    expect(toggleDataTableResultsRow({ excluded: [] }, "1", false, 10)).toEqual(
      {
        excluded: ["1"],
      },
    );
  });

  test("it should clear the results selection once every result is unchecked", () => {
    expect(
      toggleDataTableResultsRow({ excluded: ["1"] }, "2", false, 2),
    ).toBeNull();
  });
});

describe("toggleDataTableResultsPage", () => {
  test("it should exclude or include every row of the page", () => {
    expect(
      toggleDataTableResultsPage({ excluded: ["9"] }, ["1", "2"], false, 10),
    ).toEqual({ excluded: ["9", "1", "2"] });
    expect(
      toggleDataTableResultsPage(
        { excluded: ["1", "9"] },
        ["1", "2"],
        true,
        10,
      ),
    ).toEqual({ excluded: ["9"] });
  });
});

describe("getDataTableSelectedCount", () => {
  test("it should count the selection or every result but the excluded ones", () => {
    expect(
      getDataTableSelectedCount({
        totalCount: 50,
        selection: ["1", "2"],
        resultsSelection: null,
      }),
    ).toBe(2);
    expect(
      getDataTableSelectedCount({
        selection: [],
        totalCount: 50,
        resultsSelection: { excluded: ["1"] },
      }),
    ).toBe(49);
  });
});

describe("getDataTableResultsSelectAllState", () => {
  test("it should check the page rows that are not excluded", () => {
    expect(getDataTableResultsSelectAllState(["1", "2"], null)).toEqual({
      checked: false,
      indeterminate: false,
    });
    expect(
      getDataTableResultsSelectAllState(["1", "2"], { excluded: [] }),
    ).toEqual({ checked: true, indeterminate: false });
    expect(
      getDataTableResultsSelectAllState(["1", "2"], { excluded: ["2"] }),
    ).toEqual({ checked: false, indeterminate: true });
  });
});

describe("getDataTableSelectAllOffer", () => {
  const base = {
    multiple: true,
    serverPaged: false,
    pageIds: ["1", "2"],
    resultsEnabled: false,
    resultsSelection: null,
  };

  test("it should offer every filtered row once the client page is selected", () => {
    const resultIds = ["1", "2", "3"];

    expect(
      getDataTableSelectAllOffer({
        ...base,
        resultIds,
        totalCount: 3,
        selection: ["1"],
      }),
    ).toBe("none");
    expect(
      getDataTableSelectAllOffer({
        ...base,
        resultIds,
        totalCount: 3,
        selection: ["1", "2"],
      }),
    ).toBe("offer");
    expect(
      getDataTableSelectAllOffer({
        ...base,
        resultIds,
        totalCount: 3,
        selection: resultIds,
      }),
    ).toBe("selected");
  });

  test("it should not offer anything when the results fit in one page", () => {
    expect(
      getDataTableSelectAllOffer({
        ...base,
        totalCount: 2,
        resultIds: ["1", "2"],
        selection: ["1", "2"],
      }),
    ).toBe("none");
    expect(
      getDataTableSelectAllOffer({
        ...base,
        totalCount: 3,
        multiple: false,
        selection: ["1", "2"],
        resultIds: ["1", "2", "3"],
      }),
    ).toBe("none");
  });

  test("it should offer every server result only when results selection is enabled", () => {
    const server = { ...base, totalCount: 40, serverPaged: true };

    expect(
      getDataTableSelectAllOffer({ ...server, selection: ["1", "2"] }),
    ).toBe("none");
    expect(
      getDataTableSelectAllOffer({
        ...server,
        resultsEnabled: true,
        selection: ["1", "2"],
      }),
    ).toBe("offer");
    expect(
      getDataTableSelectAllOffer({
        ...server,
        selection: [],
        resultsEnabled: true,
        resultsSelection: { excluded: [] },
      }),
    ).toBe("selected");
  });
});

describe("isDataTableActionDisabled", () => {
  test("it should disable an action always or while nothing is selected", () => {
    expect(isDataTableActionDisabled({}, 0)).toBe(false);
    expect(isDataTableActionDisabled({ disabled: true }, 3)).toBe(true);
    expect(isDataTableActionDisabled({ needsSelection: true }, 0)).toBe(true);
    expect(isDataTableActionDisabled({ needsSelection: true }, 1)).toBe(false);
  });
});

describe("hasDataTableSelectionActions", () => {
  test("it should tell whether any action needs the selection", () => {
    expect(hasDataTableSelectionActions([{ items: [{}] }])).toBe(false);
    expect(
      hasDataTableSelectionActions([{ items: [{}, { needsSelection: true }] }]),
    ).toBe(true);
  });
});

describe("setDataTableColumnRange", () => {
  test("it should keep only the ends that are set", () => {
    expect(setDataTableColumnRange({}, "total", { from: 1 })).toEqual({
      total: { from: 1 },
    });
    expect(
      setDataTableColumnRange({}, "total", { to: 9, from: undefined }),
    ).toEqual({ total: { to: 9 } });
  });

  test("it should remove the column when both ends are empty", () => {
    expect(
      setDataTableColumnRange({ total: { from: 1 } }, "total", {}),
    ).toEqual({});
  });
});

describe("getDataTableColumnRange", () => {
  test("it should read a range and tell whether it is set", () => {
    const ranges = { total: { to: 9 } };

    expect(getDataTableColumnRange(ranges, "age")).toEqual({});
    expect(isDataTableColumnRangeSet(ranges, "age")).toBe(false);
    expect(isDataTableColumnRangeSet(ranges, "total")).toBe(true);
    expect(getDataTableColumnRange(ranges, "total")).toEqual({ to: 9 });
  });

  test("it should accept only the number and date range types", () => {
    expect(isDataTableColumnRanged({})).toBe(false);
    expect(isDataTableColumnRanged({ range: "date" })).toBe(true);
    expect(isDataTableColumnRanged({ range: "number" })).toBe(true);
  });
});

describe("isDataTableValueInRange", () => {
  test("it should include both ends of a number range", () => {
    const range = { to: 200, from: 100 };

    expect(isDataTableValueInRange(100, range, "number")).toBe(true);
    expect(isDataTableValueInRange(200, range, "number")).toBe(true);
    expect(isDataTableValueInRange(99, range, "number")).toBe(false);
    expect(isDataTableValueInRange(201, range, "number")).toBe(false);
    expect(isDataTableValueInRange("150", range, "number")).toBe(true);
  });

  test("it should leave one end of a range open", () => {
    expect(isDataTableValueInRange(5, { to: 5 }, "number")).toBe(true);
    expect(isDataTableValueInRange(-9, { to: 5 }, "number")).toBe(true);
    expect(isDataTableValueInRange(1e9, { from: 5 }, "number")).toBe(true);
  });

  test("it should include the whole day of a date to", () => {
    const range = {
      to: new Date(2026, 2, 31),
      from: new Date(2026, 2, 1),
    };

    expect(
      isDataTableValueInRange(new Date(2026, 1, 28, 23), range, "date"),
    ).toBe(false);
    expect(
      isDataTableValueInRange(new Date(2026, 2, 1, 0), range, "date"),
    ).toBe(true);
    expect(
      isDataTableValueInRange(new Date(2026, 2, 31, 23, 59), range, "date"),
    ).toBe(true);
    expect(
      isDataTableValueInRange(new Date(2026, 3, 1, 0), range, "date"),
    ).toBe(false);
  });

  test("it should read dates from strings and timestamps", () => {
    const range = { from: new Date(2026, 2, 1) };

    expect(
      isDataTableValueInRange(new Date(2026, 2, 5).getTime(), range, "date"),
    ).toBe(true);
    expect(
      isDataTableValueInRange(
        new Date(2026, 2, 5).toISOString(),
        range,
        "date",
      ),
    ).toBe(true);
  });

  test("it should read a date string without a time as a local day", () => {
    vi.stubEnv("TZ", "America/Sao_Paulo");

    const day = "2026-03-15";
    const from = new Date(2026, 2, 15);
    const before = new Date(2026, 2, 14);

    expect(from.getTimezoneOffset()).toBe(180);
    expect(isDataTableValueInRange(day, { from }, "date")).toBe(true);
    expect(isDataTableValueInRange(day, { to: from }, "date")).toBe(true);
    expect(isDataTableValueInRange(day, { to: before }, "date")).toBe(false);

    vi.unstubAllEnvs();
  });

  test("it should match values that are not numbers only to an empty range", () => {
    expect(isDataTableValueInRange("abc", {}, "number")).toBe(true);
    expect(isDataTableValueInRange("abc", { to: 5 }, "date")).toBe(false);
    expect(isDataTableValueInRange(null, { to: 5 }, "number")).toBe(false);
    expect(isDataTableValueInRange("abc", { to: 5 }, "number")).toBe(false);
  });
});

describe("createDataTableRangeFilter", () => {
  test("it should check every column with a range", () => {
    const row = { total: 150, name: "Ana" };
    const columns = [{ id: "name" }, { id: "total", range: "number" as const }];

    const matches = (ranges?: DataTableColumnRanges) => {
      return createDataTableRangeFilter(columns, ranges)(row);
    };

    expect(matches()).toBe(true);
    expect(matches({ name: { to: 100 } })).toBe(true);
    expect(matches({ total: { to: 100 } })).toBe(false);
    expect(matches({ total: { from: 100 } })).toBe(true);
  });

  test("it should read the days in the time zone of the date adapter", () => {
    vi.stubEnv("TZ", "America/Sao_Paulo");

    const dates = createNativeDateAdapter();

    dates.setTimeZone?.("Asia/Tokyo");

    const day = dates.parse("2026-03-15")!;
    const matches = createDataTableRangeFilter(
      [{ id: "at", range: "date" as const }],
      { at: { to: day, from: day } },
      dates,
    );

    expect(day.toISOString()).toBe("2026-03-14T15:00:00.000Z");
    expect(matches({ at: "2026-03-15" })).toBe(true);
    expect(matches({ at: "2026-03-16" })).toBe(false);
    expect(matches({ at: "2026-03-15T10:00:00Z" })).toBe(true);
    expect(matches({ at: "2026-03-14T14:59:59Z" })).toBe(false);
    expect(matches({ at: "2026-03-15T15:00:00Z" })).toBe(false);

    vi.unstubAllEnvs();
  });

  test("it should include the whole day around a midnight that is skipped", () => {
    const dates = createNativeDateAdapter();

    dates.setTimeZone?.("America/Santiago");

    const matches = (day: string, at: string) => {
      const range = { at: { to: dates.parse(day)! } };
      const columns = [{ id: "at", range: "date" as const }];

      return createDataTableRangeFilter(columns, range, dates)({ at });
    };

    // Clocks go from 00:00 to 01:00 on September 6.
    expect(matches("2026-09-05", "2026-09-06T03:30:00Z")).toBe(true);
    expect(matches("2026-09-05", "2026-09-06T04:00:00Z")).toBe(false);
    expect(matches("2026-09-06", "2026-09-07T02:59:00Z")).toBe(true);
    expect(matches("2026-09-06", "2026-09-07T03:00:00Z")).toBe(false);
  });

  test("it should parse each day once", () => {
    const dates = createNativeDateAdapter();
    const parse = vi.spyOn(dates, "parse");

    const matches = createDataTableRangeFilter(
      [{ id: "at", range: "date" as const }],
      { at: { from: new Date(2026, 2, 1) } },
      dates,
    );

    expect(matches({ at: "2026-03-15" })).toBe(true);
    expect(matches({ at: "2026-03-15" })).toBe(true);
    expect(parse).toHaveBeenCalledTimes(1);
  });

  test("it should match no row for an invalid date", () => {
    const matches = createDataTableRangeFilter(
      [{ id: "at", range: "date" as const }],
      { at: { to: new Date("nope") } },
    );

    expect(matches({ at: "2026-03-15" })).toBe(false);
  });
});

describe("toDataTableRangeDate", () => {
  test("it should turn a timestamp into a date", () => {
    const date = new Date(2026, 2, 15);

    expect(toDataTableRangeDate(date)).toEqual(date);
    expect(toDataTableRangeDate(undefined)).toBeNull();
    expect(toDataTableRangeDate(date.getTime())).toEqual(date);
  });
});

describe("getDataTableHeaderCells", () => {
  test("it should leave out the headers of a nested table", () => {
    const root = document.createElement("div");

    root.innerHTML = `<table>
      <thead><tr><th id="outer" data-column-id="name"></th></tr></thead>
      <tbody><tr><td>
        <table><thead><tr><th data-column-id="name"></th></tr></thead></table>
      </td></tr></tbody>
    </table>`;

    const ids = getDataTableHeaderCells(root).map((cell) => cell.id);

    expect(ids).toEqual(["outer"]);
  });
});

describe("arrangeDataTableColumns", () => {
  const columns = [{ id: "a" }, { id: "b", sticky: "start" as const }];

  const arrange = (order: string[] | undefined, reorderable: boolean) => {
    return arrangeDataTableColumns(columns, order, reorderable).map(
      (column) => column.id,
    );
  };

  test("it should keep the order of columns without an order", () => {
    expect(arrange([], false)).toEqual(["a", "b"]);
    expect(arrange(undefined, false)).toEqual(["a", "b"]);
  });

  test("it should group the pinned columns with an order or reorderable", () => {
    expect(arrange(["a", "b"], false)).toEqual(["b", "a"]);
    expect(arrange(undefined, true)).toEqual(["b", "a"]);
  });
});

describe("isDataTableColumnResizable", () => {
  test("it should need a resizable table and a column that does not opt out", () => {
    expect(isDataTableColumnResizable(true, {})).toBe(true);
    expect(isDataTableColumnResizable(false, {})).toBe(false);
    expect(isDataTableColumnResizable(true, undefined)).toBe(false);
    expect(isDataTableColumnResizable(true, { resizable: false })).toBe(false);
  });
});

describe("clampDataTableColumnWidth", () => {
  test("it should keep a width inside the column limits", () => {
    expect(clampDataTableColumnWidth(10, {})).toBe(64);
    expect(clampDataTableColumnWidth(120.4, {})).toBe(120);
    expect(clampDataTableColumnWidth(90, { minWidth: 100 })).toBe(100);
    expect(clampDataTableColumnWidth(400, { maxWidth: 300 })).toBe(300);
  });
});

describe("setDataTableColumnWidth", () => {
  test("it should set a width or go back to the column width", () => {
    expect(setDataTableColumnWidth({}, "name", 200)).toEqual({ name: 200 });
    expect(setDataTableColumnWidth({ name: 200 }, "name", null)).toEqual({});
  });
});

describe("applyDataTableColumnWidths", () => {
  test("it should put the widths in place of the column widths", () => {
    const columns = [{ id: "name", width: 100 }, { id: "role" }];

    expect(applyDataTableColumnWidths(columns, undefined)).toBe(columns);
    expect(applyDataTableColumnWidths(columns, { role: 240 })).toEqual([
      { id: "name", width: 100 },
      { id: "role", width: 240 },
    ]);
  });
});

describe("getDataTableStickyInsets", () => {
  test("it should prefer a measured width for the offsets", () => {
    const insets = getDataTableStickyInsets(
      [
        { id: "a", widthPx: 180, sticky: "start" },
        { id: "b", sticky: "start" },
      ],
      10,
    );

    expect(insets.b.style?.left).toBe(180);
  });
});

describe("resolveDataTableColumnOrder", () => {
  const columns = [
    { id: "a" },
    { id: "b", sticky: "end" as const },
    { id: "c" },
    { id: "d", sticky: "start" as const },
    { id: "e" },
  ];

  test("it should keep each column inside its group", () => {
    expect(getDataTableColumnGroup({})).toBe(1);
    expect(getDataTableColumnGroup({ sticky: "end" })).toBe(2);
    expect(getDataTableColumnGroup({ sticky: "start" })).toBe(0);
    expect(
      resolveDataTableColumnOrder(columns, undefined).map(
        (column) => column.id,
      ),
    ).toEqual(["d", "a", "c", "e", "b"]);
  });

  test("it should put the ids missing from the order at the end of their group", () => {
    expect(
      resolveDataTableColumnOrder(columns, ["b", "e", "a"]).map(
        (column) => column.id,
      ),
    ).toEqual(["d", "e", "a", "c", "b"]);
  });

  test("it should move a column only inside its group", () => {
    expect(moveDataTableColumn(columns, [], "e", 1)).toEqual([
      "d",
      "e",
      "a",
      "c",
      "b",
    ]);
    expect(moveDataTableColumn(columns, [], "a", 0)).toEqual([
      "d",
      "a",
      "c",
      "e",
      "b",
    ]);
    expect(moveDataTableColumn(columns, [], "a", 9)).toEqual([
      "d",
      "c",
      "e",
      "a",
      "b",
    ]);
  });
});

describe("matchesDataTableFilterValues", () => {
  test("it should match every value without a filter", () => {
    expect(matchesDataTableFilterValues("a", [])).toBe(true);
    expect(matchesDataTableFilterValues("a", undefined)).toBe(true);
  });

  test("it should compare the values as text", () => {
    expect(matchesDataTableFilterValues(1, ["1"])).toBe(true);
    expect(matchesDataTableFilterValues(null, [""])).toBe(true);
    expect(matchesDataTableFilterValues("a", ["b"])).toBe(false);
  });
});

describe("filterDataTableRows", () => {
  type Person = { age: number; name: string };

  const ana = { original: { age: 30, name: "Ana" } };
  const bia = { original: { age: 20, name: "Bia" } };
  const base = {
    query: "",
    matchesRanges: () => {
      return true;
    },
    columns: [
      { id: "name", accessor: (row: Person) => row.name },
      { id: "age", accessor: (row: Person) => row.age },
    ],
  };

  test("it should keep the rows that pass every filter", () => {
    expect(filterDataTableRows([ana, bia], base)).toEqual([ana, bia]);
    expect(filterDataTableRows([ana, bia], { ...base, query: "bi" })).toEqual([
      bia,
    ]);
    expect(
      filterDataTableRows([ana, bia], { ...base, columnSearch: { age: "3" } }),
    ).toEqual([ana]);
    expect(
      filterDataTableRows([ana, bia], {
        ...base,
        matchesRanges: (row) => {
          return row.age < 25;
        },
      }),
    ).toEqual([bia]);
  });
});
