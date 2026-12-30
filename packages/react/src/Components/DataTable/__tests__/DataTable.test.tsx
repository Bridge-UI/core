// ** External Imports
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { CheckboxGroup } from "@/Components/CheckboxGroup";
import { DataTable } from "@/Components/DataTable";
import type {
  DataTableColumn,
  DataTableFilters,
} from "@/Components/DataTable/dataTable.types";
import { RadioGroup } from "@/Components/RadioGroup";
import { BridgeUIProvider } from "@/Provider";

afterEach(() => {
  cleanup();
  resetLayerStackForTests();
  vi.useRealTimers();
});

type User = { id: string; name: string; role: string };

const rows: User[] = [
  { id: "1", role: "Engineer", name: "Ada Lovelace" },
  { id: "2", role: "Researcher", name: "Alan Turing" },
];

const columns: DataTableColumn<User>[] = [
  { id: "name", header: "Name", cell: (row) => row.name },
  {
    id: "role",
    header: "Role",
    sortable: true,
    cell: (row) => row.role,
  },
];

test("it should render headers and cells from columns and rows", () => {
  render(<DataTable rows={rows} columns={columns} />);

  expect(screen.getByText("Name")).toBeTruthy();
  expect(screen.getByText("Role")).toBeTruthy();
  expect(screen.getByRole("table")).toBeTruthy();
  expect(screen.getByText("Alan Turing")).toBeTruthy();
  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
});

test("it should merge column classes onto header and cells", () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        {
          id: "name",
          header: "Name",
          cell: (row) => row.name,
          classes: {
            cell: "col-cell",
            header: "col-header",
          },
        },
        { id: "role", header: "Role", cell: (row) => row.role },
      ]}
    />,
  );

  expect(
    screen.getByRole("columnheader", { name: "Name" }).className,
  ).toContain("col-header");
  expect(
    screen.getByRole("cell", { name: "Ada Lovelace" }).className,
  ).toContain("col-cell");
});

test("it should apply the bordered variant on the table wrapper", () => {
  render(<DataTable rows={rows} columns={columns} variant="bordered" />);

  expect(screen.getByRole("table").parentElement?.className).toContain(
    "ring-1",
  );
});

test("it should call onSortingChange when the sort button is clicked", () => {
  const onSortingChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      columns={columns}
      onSortingChange={onSortingChange}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Sort ascending" }));

  expect(onSortingChange).toHaveBeenCalledWith({ id: "role", desc: false });
  expect(
    screen.getByRole("columnheader", { name: /Role/ }).className,
  ).not.toContain("cursor-pointer");
  expect(
    screen
      .getByRole("columnheader", { name: /Role/ })
      .getAttribute("aria-sort"),
  ).toBe("ascending");
  expect(screen.queryByRole("tooltip")).toBeNull();
});

test("it should not sort when the header label is clicked", () => {
  const onSortingChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      columns={columns}
      onSortingChange={onSortingChange}
    />,
  );

  fireEvent.click(screen.getByText("Role"));

  expect(onSortingChange).not.toHaveBeenCalled();
});

test("it should sort rows when the sort button is clicked without onSortingChange", () => {
  render(<DataTable rows={rows} columns={columns} />);

  fireEvent.click(screen.getByRole("button", { name: "Sort ascending" }));
  fireEvent.click(screen.getByRole("button", { name: "Sort descending" }));

  const bodyRows = screen.getAllByRole("row").slice(1);

  expect(
    screen
      .getByRole("columnheader", { name: /Role/ })
      .getAttribute("aria-sort"),
  ).toBe("descending");
  expect(bodyRows[0]?.textContent).toContain("Alan Turing");
  expect(bodyRows[1]?.textContent).toContain("Ada Lovelace");
});

test("it should set aria-sort when sorting is controlled", () => {
  render(
    <DataTable
      rows={rows}
      columns={columns}
      sorting={{ id: "role", desc: true }}
    />,
  );

  expect(
    screen
      .getByRole("columnheader", { name: /Role/ })
      .getAttribute("aria-sort"),
  ).toBe("descending");
});

test("it should show the selection summary in the footer", () => {
  render(
    <DataTable
      rows={rows}
      columns={columns}
      selection={["1"]}
      getRowId={(row) => row.id}
      onSelectionChange={vi.fn()}
    />,
  );

  expect(screen.getByText("1 of 2 row(s) selected.")).toBeTruthy();
});

test("it should pluralize the selection summary", () => {
  render(
    <DataTable
      rows={rows}
      columns={columns}
      selection={["1", "2"]}
      getRowId={(row) => row.id}
      onSelectionChange={vi.fn()}
    />,
  );

  expect(screen.getByText("2 of 2 row(s) selected.")).toBeTruthy();
});

test("it should toggle row selection", () => {
  const onSelectionChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      selection={[]}
      columns={columns}
      getRowId={(row) => row.id}
      onSelectionChange={onSelectionChange}
    />,
  );

  fireEvent.click(screen.getAllByRole("checkbox", { name: "Select row" })[0]!);

  expect(onSelectionChange).toHaveBeenCalledWith(["1"]);
});

test("it should render built-in pagination when page and pageCount are set", () => {
  const onPageChange = vi.fn();

  render(
    <DataTable
      page={1}
      rows={rows}
      pageCount={4}
      columns={columns}
      onPageChange={onPageChange}
    />,
  );

  expect(screen.getByRole("button", { name: "First page" })).toHaveProperty(
    "disabled",
    true,
  );
  expect(screen.queryByRole("button", { name: /Page / })).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Next" }));

  expect(onPageChange).toHaveBeenCalledWith(2);
});

test("it should render a cursor pager and no page status in cursor mode", () => {
  const onCursorChange = vi.fn();

  render(
    <DataTable
      cursor="b"
      rows={rows}
      perPage={10}
      nextCursor="c"
      columns={columns}
      prevCursor={null}
      onCursorChange={onCursorChange}
    />,
  );

  expect(screen.queryByText(/Page \d+ of/)).toBeNull();
  expect(screen.queryByRole("button", { name: "First page" })).toBeNull();
  expect(screen.getByRole("combobox")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Previous" })).toHaveProperty(
    "disabled",
    true,
  );

  fireEvent.click(screen.getByRole("button", { name: "Next" }));

  expect(onCursorChange).toHaveBeenCalledWith("c");
});

test("it should not sort, filter, or slice rows locally in cursor mode", () => {
  render(
    <DataTable
      page={2}
      perPage={1}
      rows={rows}
      search="Ada"
      nextCursor="c"
      columns={columns}
      sorting={{ id: "role", desc: true }}
    />,
  );

  const bodyRows = screen.getAllByRole("row").slice(1);

  expect(bodyRows).toHaveLength(2);
  expect(bodyRows[0]?.textContent).toContain("Ada Lovelace");
  expect(bodyRows[1]?.textContent).toContain("Alan Turing");
});

test("it should pass cursor props to the pagination slot", () => {
  const onCursorChange = vi.fn();
  const pagination = vi.fn((props: Record<string, unknown>) => {
    return (
      <button type="button" onClick={props.onPrevious as () => void}>
        Older
      </button>
    );
  });

  render(
    <DataTable
      cursor="b"
      rows={rows}
      prevCursor="a"
      nextCursor={null}
      columns={columns}
      slots={{ pagination }}
      onCursorChange={onCursorChange}
    />,
  );

  expect(pagination).toHaveBeenLastCalledWith(
    expect.objectContaining({
      cursor: "b",
      hasNext: false,
      prevCursor: "a",
      nextCursor: null,
      hasPrevious: true,
    }),
  );

  fireEvent.click(screen.getByRole("button", { name: "Older" }));

  expect(onCursorChange).toHaveBeenCalledWith("a");
});

test("it should warn when cursor props are mixed with numbered paging", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

  render(
    <DataTable
      page={1}
      rows={rows}
      nextCursor="c"
      totalCount={40}
      columns={columns}
    />,
  );

  expect(warn).toHaveBeenCalledWith(
    expect.stringContaining("Cursor paging wins"),
  );
  expect(screen.queryByText(/Page \d+ of/)).toBeNull();

  warn.mockRestore();
});

test("it should slice rows locally when page and perPage are set", () => {
  render(
    <DataTable
      page={2}
      perPage={1}
      columns={columns}
      rows={[
        { id: "1", role: "Engineer", name: "Ada Lovelace" },
        { id: "2", role: "Researcher", name: "Alan Turing" },
      ]}
    />,
  );

  expect(screen.getByText("Alan Turing")).toBeTruthy();
  expect(screen.queryByText("Ada Lovelace")).toBeNull();
});

test("it should paginate from totalCount when pageCount is omitted", () => {
  const onPageChange = vi.fn();

  render(
    <DataTable
      page={1}
      rows={rows}
      perPage={10}
      totalCount={20}
      columns={columns}
      onPageChange={onPageChange}
    />,
  );

  expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
  expect(screen.getByRole("combobox")).toBeTruthy();
});

test("it should show the per-page Select when onPerPageChange is set", () => {
  render(
    <DataTable
      page={1}
      rows={rows}
      pageCount={2}
      columns={columns}
      onPerPageChange={vi.fn()}
    />,
  );

  expect(screen.getByRole("combobox")).toBeTruthy();
});

test("it should render a custom perPage slot beside pagination", () => {
  render(
    <DataTable
      page={1}
      rows={rows}
      perPage={10}
      pageCount={2}
      columns={columns}
      slots={{ perPage: "Page size" }}
    />,
  );

  expect(screen.getByText("Page size")).toBeTruthy();
  expect(screen.getByText("Page 1 of 2")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
  expect(screen.queryByRole("combobox")).toBeNull();
});

test("it should show the empty slot when there are no rows", () => {
  render(
    <DataTable rows={[]} columns={columns} slots={{ empty: "No users" }} />,
  );

  expect(screen.getByText("No users")).toBeTruthy();
});

test("it should render a default empty state", () => {
  const { container } = render(<DataTable rows={[]} columns={columns} />);

  expect(screen.getByText("No data")).toBeTruthy();
  expect(container.querySelector("svg")).not.toBeNull();
  expect(container.querySelector(".max-w-md")).not.toBeNull();
});

test("it should scale the default empty state with the table size", () => {
  const { container } = render(
    <DataTable rows={[]} size="sm" columns={columns} />,
  );

  expect(container.querySelector(".max-w-sm")).not.toBeNull();
});

test("it should render the footer slot below the table", () => {
  render(
    <DataTable
      rows={rows}
      columns={columns}
      slots={{ footer: "Here is footer" }}
    />,
  );

  expect(screen.getByText("Here is footer")).toBeTruthy();
});

test("it should mark the table busy and show a spin when loading", () => {
  render(<DataTable loading rows={rows} columns={columns} />);

  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
  expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
  expect(screen.getByRole("table").getAttribute("aria-busy")).toBe("true");
});

test("it should show a progress bar under the header when loadingVariant is bar", () => {
  render(
    <DataTable loading rows={rows} columns={columns} loadingVariant="bar" />,
  );

  expect(screen.getByRole("progressbar")).toBeTruthy();
  expect(document.querySelector(".bg-white\\/50")).toBeTruthy();
  expect(screen.queryByRole("status", { name: "Loading" })).toBeNull();
  expect(screen.getByRole("table").getAttribute("aria-busy")).toBe("true");
});

test("it should render radios and replace the selection in single mode", () => {
  const onSelectionChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      selection={["1"]}
      columns={columns}
      selectionMode="single"
      getRowId={(row) => row.id}
      onSelectionChange={onSelectionChange}
    />,
  );

  expect(
    screen.queryByRole("checkbox", { name: "Select all rows" }),
  ).toBeNull();

  const radios = screen.getAllByRole("radio", { name: "Select row" });

  expect((radios[0] as HTMLInputElement).checked).toBe(true);
  expect((radios[1] as HTMLInputElement).checked).toBe(false);

  fireEvent.click(radios[1]!);

  expect(onSelectionChange).toHaveBeenCalledWith(["2"]);
});

const filterColumns: DataTableColumn<User>[] = [
  { id: "name", header: "Name", cell: (row) => row.name },
  {
    id: "role",
    header: "Role",
    cell: (row) => row.role,
    filters: [
      { label: "Engineer", value: "Engineer" },
      { label: "Researcher", value: "Researcher" },
    ],
  },
];

test("it should call onFiltersChange when a column filter is applied", () => {
  const onFiltersChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      filters={{}}
      columns={filterColumns}
      onFiltersChange={onFiltersChange}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Filter column" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Engineer" }));
  fireEvent.click(screen.getByRole("button", { name: "OK" }));

  expect(onFiltersChange).toHaveBeenCalledWith({ role: ["Engineer"] });
});

test("it should open column filters in a modal when filterOverlay is modal", () => {
  render(
    <DataTable
      rows={rows}
      filters={{}}
      filterOverlay="modal"
      columns={filterColumns}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Filter column" }));

  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
  expect(screen.getByRole("checkbox", { name: "Engineer" })).toBeTruthy();
  expect(document.body.querySelector('[role="dialog"] .w-5')).not.toBeNull();
});

test("it should use radios for a single-select column filter", () => {
  render(
    <DataTable
      rows={rows}
      filters={{}}
      columns={[
        { id: "name", header: "Name", cell: (row) => row.name },
        {
          id: "role",
          header: "Role",
          filterMultiple: false,
          cell: (row) => row.role,
          filters: [
            { label: "Engineer", value: "Engineer" },
            { label: "Researcher", value: "Researcher" },
          ],
        },
      ]}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Filter column" }));

  expect(screen.getByRole("radio", { name: "Engineer" })).toBeTruthy();
  expect(screen.getByRole("menuitemradio", { name: "Engineer" })).toBeTruthy();
  expect(
    screen.queryByRole("menuitemcheckbox", { name: "Engineer" }),
  ).toBeNull();
});

test("it should call onColumnSearchChange when a column search is applied", () => {
  const onColumnSearchChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      columnSearch={{}}
      onColumnSearchChange={onColumnSearchChange}
      columns={[
        {
          id: "name",
          header: "Name",
          searchable: true,
          cell: (row) => row.name,
        },
        { id: "role", header: "Role", cell: (row) => row.role },
      ]}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Filter column" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
    target: { value: "Ada" },
  });
  fireEvent.click(screen.getByRole("button", { name: "OK" }));

  expect(onColumnSearchChange).toHaveBeenCalledWith({ name: "Ada" });
});

test("it should hide non-matching rows when a client column search is set", () => {
  render(
    <DataTable
      rows={rows}
      columnSearch={{ name: "Ada" }}
      columns={[
        {
          id: "name",
          header: "Name",
          searchable: true,
          cell: (row) => row.name,
        },
        { id: "role", header: "Role", cell: (row) => row.role },
      ]}
    />,
  );

  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
  expect(screen.queryByText("Alan Turing")).toBeNull();
});

test("it should ignore column search on hidden columns", () => {
  render(
    <DataTable
      rows={rows}
      hiddenColumns={["name"]}
      columnSearch={{ name: "Ada" }}
      columns={[
        {
          id: "name",
          header: "Name",
          searchable: true,
          cell: (row) => row.name,
        },
        { id: "role", header: "Role", cell: (row) => row.role },
      ]}
    />,
  );

  expect(screen.getByText("Engineer")).toBeTruthy();
  expect(screen.getByText("Researcher")).toBeTruthy();
});

test("it should hide non-matching rows when a client filter is set", () => {
  render(
    <DataTable
      rows={rows}
      columns={filterColumns}
      filters={{ role: ["Engineer"] }}
    />,
  );

  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
  expect(screen.queryByText("Alan Turing")).toBeNull();
});

test("it should keep server-paged rows unfiltered locally", () => {
  render(
    <DataTable
      page={1}
      rows={rows}
      pageCount={2}
      columns={filterColumns}
      filters={{ role: ["Engineer"] }}
    />,
  );

  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
  expect(screen.getByText("Alan Turing")).toBeTruthy();
});

function FilterResetHarness() {
  const [filters, setFilters] = useState<DataTableFilters>({
    role: ["Engineer"],
  });

  return (
    <DataTable
      rows={rows}
      filters={filters}
      columns={filterColumns}
      onFiltersChange={setFilters}
    />
  );
}

test("it should clear a column filter after Reset and OK", () => {
  render(<FilterResetHarness />);

  expect(screen.queryByText("Alan Turing")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Filter column" }));
  fireEvent.click(screen.getByRole("button", { name: "Reset" }));
  fireEvent.click(screen.getByRole("button", { name: "OK" }));

  expect(screen.getByText("Alan Turing")).toBeTruthy();
});

test("it should pin a sticky start column", () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        {
          id: "name",
          width: 120,
          header: "Name",
          sticky: "start",
          cell: (row) => row.name,
        },
        { id: "role", header: "Role", cell: (row) => row.role },
      ]}
    />,
  );

  expect(screen.getByRole("columnheader", { name: "Name" }).style.left).toBe(
    "0px",
  );
  expect(
    screen.getByRole("columnheader", { name: "Name" }).style.maxWidth,
  ).toBe("120px");
  expect(
    screen.getByRole("columnheader", { name: "Name" }).className,
  ).not.toContain("before:translate-x-full");
  expect(screen.getByRole("table").className).toContain("border-separate");
});

test("it should truncate ellipsis cells", () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        {
          id: "name",
          header: "Name",
          ellipsis: true,
          cell: (row) => row.name,
        },
      ]}
    />,
  );

  expect(screen.getByRole("table").className).toContain("table-fixed");
  expect(screen.getByText("Ada Lovelace").className).toContain("text-ellipsis");
  expect(screen.getAllByRole("cell")[0]?.className).toContain(
    "overflow-hidden",
  );
});

test("it should show the ellipsis tooltip on the first pointer enter", async () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        {
          id: "name",
          header: "Name",
          ellipsis: true,
          cell: (row) => row.name,
        },
      ]}
    />,
  );

  fireEvent.pointerEnter(screen.getByText("Ada Lovelace").parentElement!);

  const tooltip = await waitFor(() => {
    const node = screen.getByRole("tooltip");

    expect(node.style.position).toBe("fixed");

    return node;
  });

  expect(tooltip.textContent).toContain("Ada Lovelace");
  expect(tooltip.style.top.length).toBeGreaterThan(0);
});

test("it should close the ellipsis tooltip on pointer leave", async () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        {
          id: "name",
          header: "Name",
          ellipsis: true,
          cell: (row) => row.name,
        },
      ]}
    />,
  );

  const anchor = screen.getByText("Ada Lovelace").parentElement!;

  fireEvent.pointerEnter(anchor);

  await waitFor(() => {
    expect(screen.getByRole("tooltip").textContent).toContain("Ada Lovelace");
  });

  fireEvent.pointerLeave(anchor);

  await waitFor(() => {
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

test("it should keep a single ellipsis tooltip when moving between cells", async () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        {
          id: "name",
          header: "Name",
          ellipsis: true,
          cell: (row) => row.name,
        },
      ]}
    />,
  );

  const ada = screen.getByText("Ada Lovelace").parentElement!;
  const alan = screen.getByText("Alan Turing").parentElement!;

  fireEvent.pointerEnter(ada);

  await waitFor(() => {
    expect(screen.getByRole("tooltip").textContent).toContain("Ada Lovelace");
  });

  fireEvent.pointerLeave(ada);
  fireEvent.pointerEnter(alan);

  await waitFor(() => {
    expect(screen.getAllByRole("tooltip")).toHaveLength(1);
    expect(screen.getByRole("tooltip").textContent).toContain("Alan Turing");
  });
});

test("it should anchor the ellipsis tooltip to the truncated cell", async () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        {
          id: "name",
          header: "Name",
          ellipsis: true,
          cell: (row) => row.name,
        },
      ]}
    />,
  );

  const anchor = screen.getByText("Ada Lovelace").parentElement!;

  vi.spyOn(anchor, "getBoundingClientRect").mockReturnValue({
    x: 40,
    y: 320,
    top: 320,
    left: 40,
    right: 160,
    width: 120,
    height: 24,
    bottom: 344,
    toJSON: () => ({}),
  } as DOMRect);

  fireEvent.pointerEnter(anchor);

  const tooltip = await waitFor(() => {
    const node = screen.getByRole("tooltip");

    expect(Number.parseFloat(node.style.top)).toBeGreaterThan(100);

    return node;
  });

  expect(tooltip.textContent).toContain("Ada Lovelace");
});

test("it should show search and columns controls when show props are set", () => {
  render(
    <DataTable showSearch rows={rows} columns={columns} showColumnVisibility />,
  );

  expect(screen.getByRole("button", { name: "Columns" })).toBeTruthy();
  expect(screen.getByRole("textbox", { name: "Search" })).toBeTruthy();
});

test("it should replace the toolbar search texts from customProps", () => {
  render(
    <DataTable
      showSearch
      rows={rows}
      columns={columns}
      customProps={{
        search: { "aria-label": "Find users", placeholder: "Name or role" },
      }}
    />,
  );

  const input = screen.getByRole("textbox", { name: "Find users" });

  expect(input.getAttribute("placeholder")).toBe("Name or role");
});

test("it should hide search and columns controls by default", () => {
  render(<DataTable rows={rows} columns={columns} />);

  expect(screen.queryByRole("button", { name: "Columns" })).toBeNull();
  expect(screen.queryByRole("textbox", { name: "Search" })).toBeNull();
});

test("it should filter rows from the toolbar search without a search binding", () => {
  render(<DataTable showSearch rows={rows} columns={columns} />);

  fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
    target: { value: "Ada" },
  });

  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
  expect(screen.queryByText("Alan Turing")).toBeNull();
});

test("it should search only searchable columns from the toolbar", () => {
  render(
    <DataTable
      showSearch
      rows={rows}
      columns={[
        {
          id: "name",
          header: "Name",
          searchable: true,
          cell: (row) => row.name,
        },
        { id: "role", header: "Role", cell: (row) => row.role },
      ]}
    />,
  );

  fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
    target: { value: "Engineer" },
  });

  expect(screen.queryByText("Ada Lovelace")).toBeNull();
  expect(screen.queryByText("Alan Turing")).toBeNull();
});

test("it should hide a column without a hiddenColumns binding", () => {
  render(
    <DataTable
      rows={rows}
      columns={columns}
      showColumnVisibility
      columnsOverlay="menu"
    />,
  );

  fireEvent.click(screen.getAllByRole("button", { name: "Columns" })[0]!);
  fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Role" }));

  expect(document.querySelector("thead")?.textContent).toContain("Name");
  expect(document.querySelector("thead")?.textContent).not.toContain("Role");
  expect(screen.queryByText("Engineer")).toBeNull();
});

test("it should hide columns listed in hiddenColumns", () => {
  render(<DataTable rows={rows} columns={columns} hiddenColumns={["role"]} />);

  expect(screen.getByText("Name")).toBeTruthy();
  expect(screen.queryByText("Role")).toBeNull();
  expect(screen.queryByText("Engineer")).toBeNull();
});

test("it should toggle a column from the columns menu", () => {
  const onHiddenColumnsChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      columns={columns}
      hiddenColumns={[]}
      columnsOverlay="menu"
      onHiddenColumnsChange={onHiddenColumnsChange}
    />,
  );

  fireEvent.click(screen.getAllByRole("button", { name: "Columns" })[0]!);
  fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Role" }));

  expect(screen.queryByRole("button", { name: "OK" })).toBeNull();
  expect(onHiddenColumnsChange).toHaveBeenCalledWith(["role"]);
});

test("it should commit column visibility from the columns menu footer", () => {
  const onHiddenColumnsChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      columns={columns}
      hiddenColumns={[]}
      columnsOverlay="modal"
      onHiddenColumnsChange={onHiddenColumnsChange}
    />,
  );

  fireEvent.click(screen.getAllByRole("button", { name: "Columns" })[0]!);
  fireEvent.click(screen.getByRole("checkbox", { name: "Role" }));

  expect(onHiddenColumnsChange).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "OK" }));

  expect(onHiddenColumnsChange).toHaveBeenCalledWith(["role"]);
});

test("it should reset hideable columns from the columns menu footer", () => {
  const onHiddenColumnsChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      columns={columns}
      columnsOverlay="modal"
      hiddenColumns={["role"]}
      onHiddenColumnsChange={onHiddenColumnsChange}
    />,
  );

  fireEvent.click(screen.getAllByRole("button", { name: "Columns" })[0]!);
  fireEvent.click(screen.getByRole("button", { name: "Reset" }));

  expect(onHiddenColumnsChange).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "OK" }));

  expect(onHiddenColumnsChange).toHaveBeenCalledWith([]);
});

test("it should toggle columns live when columnsShowFooter is false", () => {
  const onHiddenColumnsChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      columns={columns}
      hiddenColumns={[]}
      columnsOverlay="modal"
      columnsShowFooter={false}
      onHiddenColumnsChange={onHiddenColumnsChange}
    />,
  );

  fireEvent.click(screen.getAllByRole("button", { name: "Columns" })[0]!);
  fireEvent.click(screen.getByRole("checkbox", { name: "Role" }));

  expect(screen.queryByRole("button", { name: "OK" })).toBeNull();
  expect(onHiddenColumnsChange).toHaveBeenCalledWith(["role"]);
});

test("it should open column visibility in a modal when columnsOverlay is modal", () => {
  render(
    <DataTable
      rows={rows}
      columns={columns}
      hiddenColumns={[]}
      columnsOverlay="modal"
    />,
  );

  fireEvent.click(screen.getAllByRole("button", { name: "Columns" })[0]!);

  expect(screen.getByText("Toggle columns")).toBeTruthy();
  expect(screen.getByRole("checkbox", { name: "Role" })).toBeTruthy();
  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
});

test("it should render toolbarActions beside search", () => {
  render(
    <DataTable
      search=""
      rows={rows}
      columns={columns}
      onSearchChange={vi.fn()}
      slots={{
        toolbarActions: <button type="button">Print</button>,
      }}
    />,
  );

  expect(screen.getByRole("button", { name: "Print" })).toBeTruthy();
  expect(screen.getByRole("textbox", { name: "Search" })).toBeTruthy();
});

test("it should keep table rows when a sibling setState rerenders the parent", () => {
  function Page() {
    const [label, setLabel] = useState("Print");

    return (
      <div>
        <button type="button" onClick={() => setLabel("Printed")}>
          {label}
        </button>
        <DataTable rows={rows} columns={columns} />
      </div>
    );
  }

  render(<Page />);
  fireEvent.click(screen.getByRole("button", { name: "Print" }));

  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Printed" })).toBeTruthy();
});

test("it should filter rows from the toolbar search", () => {
  render(
    <DataTable
      rows={rows}
      search="Ada"
      columns={columns}
      onSearchChange={vi.fn()}
    />,
  );

  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
  expect(screen.queryByText("Alan Turing")).toBeNull();
});

test("it should expand a row from the expand control", () => {
  const onExpandedChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      expanded={[]}
      columns={columns}
      getRowId={(row) => row.id}
      onExpandedChange={onExpandedChange}
      slots={{
        expanded: (row) => `Detail ${row.name}`,
      }}
    />,
  );

  fireEvent.click(screen.getAllByRole("button", { name: "Expand row" })[0]!);

  expect(onExpandedChange).toHaveBeenCalledWith(["1"]);
});

test("it should render expanded slot content", () => {
  render(
    <DataTable
      rows={rows}
      expanded={["1"]}
      columns={columns}
      getRowId={(row) => row.id}
      slots={{
        expanded: (row) => `Detail ${row.name}`,
      }}
    />,
  );

  expect(screen.getByText("Detail Ada Lovelace")).toBeTruthy();
});

test("it should omit the expand cell border when collapsed", () => {
  const { container } = render(
    <DataTable
      rows={rows}
      expanded={[]}
      columns={columns}
      getRowId={(row) => row.id}
      slots={{
        expanded: (row) => `Detail ${row.name}`,
      }}
    />,
  );

  expect(container.querySelector("td[colspan]")?.className).toContain(
    "border-0",
  );
});

test("it should keep the expand cell border when open", () => {
  const { container } = render(
    <DataTable
      rows={rows}
      expanded={["1"]}
      columns={columns}
      getRowId={(row) => row.id}
      slots={{
        expanded: (row) => `Detail ${row.name}`,
      }}
    />,
  );

  expect(container.querySelector("td[colspan]")?.className).not.toContain(
    "border-0",
  );
});

test("it should render a summary footer", () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        { id: "name", header: "Name", cell: (row) => row.name },
        {
          id: "role",
          header: "Role",
          cell: (row) => row.role,
          summary: (items) => `${items.length} roles`,
        },
      ]}
    />,
  );

  expect(screen.getByText("2 roles")).toBeTruthy();
});

test("it should render accessor text when cell is omitted", () => {
  render(<DataTable rows={rows} columns={[{ id: "name", header: "Name" }]} />);

  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
});

test("it should let an item slot override the column cell", () => {
  render(
    <DataTable
      rows={rows}
      slots={{
        item: {
          name: ({ row }) => `Slot ${row.name}`,
        },
      }}
      columns={[
        {
          id: "name",
          header: "Name",
          cell: (row) => `Cell ${row.name}`,
        },
      ]}
    />,
  );

  expect(screen.getByText("Slot Ada Lovelace")).toBeTruthy();
  expect(screen.queryByText("Cell Ada Lovelace")).toBeNull();
});

test("it should not stretch the table when full is false", () => {
  render(<DataTable rows={rows} full={false} columns={columns} />);

  const table = screen.getByRole("table");

  expect(table.className).not.toContain("min-w-full");
  expect(table.parentElement?.parentElement?.className).toContain("w-fit");
});

test("it should align pagination to the table when full is false", () => {
  render(
    <DataTable
      page={1}
      perPage={4}
      rows={rows}
      full={false}
      pageCount={2}
      columns={columns}
      variant="bordered"
      onPerPageChange={vi.fn()}
    />,
  );

  const table = screen.getByRole("table");
  const perPage = screen.getByRole("combobox");
  let pagination: null | HTMLElement = perPage;

  while (pagination && !pagination.className.split(/\s+/).includes("w-0")) {
    pagination = pagination.parentElement;
  }

  expect(table.parentElement?.className).toContain("ring-1");
  expect(pagination?.className).toContain("min-w-full");
  expect(pagination?.parentElement?.contains(table)).toBe(true);
  expect(pagination?.parentElement?.className).toContain("w-fit");
});

test("it should stick header cells when stickyHeader is set", () => {
  render(<DataTable rows={rows} stickyHeader columns={columns} />);

  expect(screen.getAllByRole("columnheader")[0]?.className).toContain("sticky");
  expect(screen.getAllByRole("columnheader")[0]?.className).toContain(
    "bg-dark-100",
  );
  expect(screen.getAllByRole("columnheader")[0]?.className).not.toContain(
    "overflow-hidden",
  );
  expect(screen.getAllByRole("columnheader")[0]?.style.top).toBe("0px");
  expect(screen.getByRole("table").className).toContain("border-separate");
  expect(screen.getByRole("table").parentElement?.className).not.toContain(
    "overflow-x-auto",
  );
});

test("it should box sticky header overflow on the table wrapper", () => {
  render(
    <DataTable
      rows={rows}
      columns={columns}
      stickyHeader="boxed"
      classes={{ wrapper: "max-h-96" }}
    />,
  );

  expect(screen.getAllByRole("columnheader")[0]?.className).toContain("sticky");
  expect(screen.getByRole("table").parentElement?.className).toContain(
    "overflow-auto",
  );
  expect(screen.getByRole("table").parentElement?.className).toContain(
    "max-h-96",
  );
});

test("it should box sticky header overflow from classes.root", () => {
  render(
    <DataTable
      rows={rows}
      columns={columns}
      stickyHeader="boxed"
      classes={{ root: "max-h-96" }}
    />,
  );

  expect(screen.getAllByRole("columnheader")[0]?.className).toContain("sticky");
  expect(screen.getByRole("table").parentElement?.className).toContain(
    "overflow-auto",
  );
  expect(screen.getByRole("table").parentElement?.className).toContain(
    "max-h-96",
  );
});

test("it should pin built-in pagination to the end", () => {
  const { container } = render(
    <DataTable page={1} rows={rows} pageCount={2} columns={columns} />,
  );

  expect(container.querySelector(".py-3.justify-end")).toBeTruthy();
  expect(container.querySelector(".py-3.justify-between")).toBeNull();
});

test("it should spread per-page and pagination across the footer", () => {
  const { container } = render(
    <DataTable
      page={1}
      rows={rows}
      perPage={10}
      pageCount={2}
      columns={columns}
    />,
  );

  expect(container.querySelector(".py-3.justify-end")).toBeNull();
  expect(
    container
      .querySelector('.py-3[class*="@lg/footer:"]')
      ?.classList.contains("@lg/footer:justify-between"),
  ).toBe(true);
});

test("it should render the responsive footer layout during SSR", () => {
  const table = (
    <DataTable
      page={1}
      rows={rows}
      perPage={10}
      pageCount={2}
      columns={columns}
    />
  );
  const ssrFooter = new DOMParser()
    .parseFromString(renderToString(table), "text/html")
    .querySelector('.py-3[class*="@lg/footer:"]');

  expect(ssrFooter?.classList).toContain("@lg/footer:flex-row");
  expect(ssrFooter?.parentElement?.classList).toContain("@container/footer");
  expect(ssrFooter?.className).toBe(
    render(table).container.querySelector('.py-3[class*="@lg/footer:"]')
      ?.className,
  );
});

test("it should sort rows when sorting is controlled", () => {
  render(
    <DataTable
      rows={rows}
      columns={columns}
      sorting={{ id: "role", desc: true }}
    />,
  );

  const bodyRows = screen.getAllByRole("row").slice(1);

  expect(bodyRows[0]?.textContent).toContain("Alan Turing");
  expect(bodyRows[1]?.textContent).toContain("Ada Lovelace");
});

test("it should call onSearchChange from the toolbar search", () => {
  const onSearchChange = vi.fn();

  render(
    <DataTable
      search=""
      rows={rows}
      columns={columns}
      onSearchChange={onSearchChange}
    />,
  );

  fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
    target: { value: "Ada" },
  });

  expect(onSearchChange).toHaveBeenCalledWith("Ada");
});

test("it should call onPerPageChange from the built-in Select", async () => {
  const onPageChange = vi.fn();
  const onPerPageChange = vi.fn();

  render(
    <DataTable
      page={2}
      rows={rows}
      perPage={10}
      pageCount={3}
      columns={columns}
      onPageChange={onPageChange}
      onPerPageChange={onPerPageChange}
    />,
  );

  fireEvent.click(screen.getByRole("combobox").closest(".group\\/field")!);

  await waitFor(() => {
    expect(screen.getByRole("option", { name: "25" })).toBeTruthy();
  });

  fireEvent.click(screen.getByRole("option", { name: "25" }));

  expect(onPageChange).toHaveBeenCalledWith(1);
  expect(onPerPageChange).toHaveBeenCalledWith(25);
});

test("it should show the current page in the footer status", () => {
  render(<DataTable page={2} rows={rows} pageCount={3} columns={columns} />);

  expect(screen.getByText("Page 2 of 3")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Previous" })).toHaveProperty(
    "disabled",
    false,
  );
});

test("it should keep header text from clipping truncated glyphs", () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        {
          id: "tags",
          header: "Tags",
          cell: () => null,
          filters: [{ label: "A", value: "a" }],
        },
      ]}
    />,
  );

  const header = screen.getByText("Tags");

  expect(header.className).toContain("truncate");
  expect(header.className).toContain("leading-normal");
  expect(header.className).not.toContain("leading-none");
});

test("it should size the footer text with the chrome controls", () => {
  const { rerender } = render(
    <DataTable
      page={1}
      rows={rows}
      perPage={10}
      pageCount={2}
      columns={columns}
    />,
  );

  expect(screen.getByText("Page 1 of 2").classList.contains("text-xs")).toBe(
    true,
  );

  rerender(
    <DataTable
      page={1}
      size="lg"
      rows={rows}
      perPage={10}
      pageCount={2}
      columns={columns}
    />,
  );

  expect(screen.getByText("Page 1 of 2").classList.contains("text-sm")).toBe(
    true,
  );
});

test("it should keep the default variant in selection controls", () => {
  render(
    <BridgeUIProvider
      components={{ Checkbox: { defaultProps: { variant: "card" } } }}
    >
      <DataTable rows={rows} selection={[]} columns={columns} />
    </BridgeUIProvider>,
  );
  const checkboxes = screen.getAllByRole("checkbox");

  expect(checkboxes.length).toBeGreaterThan(0);
  expect(
    checkboxes.every((checkbox) => {
      return !checkbox
        .closest(".group\\/form-control")
        ?.classList.contains("border");
    }),
  ).toBe(true);
});

test("it should keep its selection controls out of a surrounding group", () => {
  const onChange = vi.fn();
  const onSelectionChange = vi.fn();

  const { rerender } = render(
    <RadioGroup value="a" onChange={onChange}>
      <DataTable
        rows={rows}
        selection={[]}
        columns={columns}
        selectionMode="single"
        getRowId={(row) => row.id}
        onSelectionChange={onSelectionChange}
      />
    </RadioGroup>,
  );
  fireEvent.click(screen.getAllByRole("radio")[0]!);

  expect(onChange).not.toHaveBeenCalled();
  expect(onSelectionChange).toHaveBeenCalledTimes(1);

  rerender(
    <CheckboxGroup error readonly>
      <DataTable
        rows={rows}
        selection={[]}
        columns={columns}
        getRowId={(row) => row.id}
        onSelectionChange={onSelectionChange}
      />
    </CheckboxGroup>,
  );
  const [selectAll] = screen.getAllByRole<HTMLInputElement>("checkbox");

  expect(selectAll?.readOnly).toBe(false);
  expect(selectAll?.hasAttribute("aria-invalid")).toBe(false);
});

const manyRows: User[] = Array.from({ length: 5 }, (_, index) => {
  return { role: "Engineer", id: String(index + 1), name: `User ${index + 1}` };
});

test("it should filter rows without a filters binding", () => {
  render(<DataTable rows={rows} columns={filterColumns} />);

  fireEvent.click(screen.getByRole("button", { name: "Filter column" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Engineer" }));
  fireEvent.click(screen.getByRole("button", { name: "OK" }));

  expect(screen.queryByText("Alan Turing")).toBeNull();
  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
});

test("it should search a column without a columnSearch binding", () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        {
          id: "name",
          header: "Name",
          searchable: true,
          cell: (row) => row.name,
        },
      ]}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Filter column" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
    target: { value: "Ada" },
  });
  fireEvent.click(screen.getByRole("button", { name: "OK" }));

  expect(screen.queryByText("Alan Turing")).toBeNull();
  expect(screen.getByText("Ada Lovelace")).toBeTruthy();
});

test("it should expand a row without an expanded binding", () => {
  render(
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={(row) => row.id}
      slots={{ expanded: (row) => `Detail ${row.name}` }}
    />,
  );

  const button = screen.getAllByRole("button", { name: "Expand row" })[0]!;

  fireEvent.click(button);

  expect(button.getAttribute("aria-expanded")).toBe("true");
});

test("it should keep the selection with only onSelectionChange", () => {
  const onSelectionChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={(row) => row.id}
      onSelectionChange={onSelectionChange}
    />,
  );

  const checkbox = screen.getAllByRole("checkbox", { name: "Select row" })[0]!;

  fireEvent.click(checkbox);

  expect(onSelectionChange).toHaveBeenCalledWith(["1"]);
  expect((checkbox as HTMLInputElement).checked).toBe(true);
});

test("it should count the selection summary against every row while searching", () => {
  render(
    <DataTable
      showSearch
      rows={rows}
      columns={columns}
      selection={["1", "2"]}
      getRowId={(row) => row.id}
      onSelectionChange={vi.fn()}
    />,
  );

  fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
    target: { value: "Ada" },
  });

  expect(screen.getByText("2 of 2 row(s) selected.")).toBeTruthy();
});

test("it should run an action with the state of the table", () => {
  const onSelect = vi.fn();

  render(
    <DataTable
      rows={rows}
      columns={columns}
      selection={["1"]}
      getRowId={(row) => row.id}
      onSelectionChange={vi.fn()}
      actions={[{ title: "Exports", items: [{ onSelect, label: "Export" }] }]}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: /Actions/ }));

  expect(screen.getByRole("menu")).toBeTruthy();
  expect(screen.getByText("Exports")).toBeTruthy();

  fireEvent.click(screen.getByRole("menuitem", { name: "Export" }));

  expect(screen.queryByRole("menu")).toBeNull();
  expect(onSelect).toHaveBeenCalledWith(
    expect.objectContaining({
      search: "",
      filters: {},
      sorting: null,
      columnSearch: {},
      selection: ["1"],
      resultsSelection: null,
    }),
  );
});

test("it should clear the selection from the action context", () => {
  const onSelectionChange = vi.fn();

  render(
    <DataTable
      rows={rows}
      columns={columns}
      selection={["1"]}
      getRowId={(row) => row.id}
      onSelectionChange={onSelectionChange}
      actions={[
        {
          items: [
            {
              label: "Block",
              needsSelection: true,
              onSelect: (context) => context.clearSelection(),
            },
          ],
        },
      ]}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: /Actions/ }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Block" }));

  expect(onSelectionChange).toHaveBeenCalledWith([]);
});

test("it should disable selection actions until a row is selected", () => {
  const onSelect = vi.fn();

  render(
    <DataTable
      rows={rows}
      selection={[]}
      columns={columns}
      getRowId={(row) => row.id}
      onSelectionChange={vi.fn()}
      actions={[
        {
          items: [
            { label: "Export", onSelect: vi.fn() },
            { onSelect, label: "Block", color: "error", needsSelection: true },
          ],
        },
      ]}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Actions" }));

  const item = screen.getByRole("menuitem", { name: "Block" });

  fireEvent.click(item);

  expect(onSelect).not.toHaveBeenCalled();
  expect(item.getAttribute("tabindex")).toBe("0");
  expect(item.className).toContain("text-error-600");
  expect(item.getAttribute("aria-disabled")).toBe("true");
  expect(
    screen
      .getByRole("menuitem", { name: "Export" })
      .getAttribute("aria-disabled"),
  ).toBeNull();
});

test("it should show the selected count on the actions button", () => {
  render(
    <DataTable
      rows={rows}
      columns={columns}
      selection={["1", "2"]}
      getRowId={(row) => row.id}
      onSelectionChange={vi.fn()}
      actions={[{ items: [{ label: "Block", needsSelection: true }] }]}
    />,
  );

  expect(screen.getByRole("button", { name: "Actions 2" })).toBeTruthy();
});

test("it should offer every filtered row once the page is selected", () => {
  const onSelectionChange = vi.fn();

  render(
    <DataTable
      page={1}
      perPage={2}
      rows={manyRows}
      columns={columns}
      getRowId={(row) => row.id}
      onSelectionChange={onSelectionChange}
    />,
  );

  expect(
    screen.queryByRole("button", { name: "Select all 5 results" }),
  ).toBeNull();

  fireEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));

  expect(screen.getByRole("status").textContent).toBe(
    "All 2 rows on this page are selected.",
  );

  fireEvent.click(screen.getByRole("button", { name: "Select all 5 results" }));

  expect(onSelectionChange).toHaveBeenLastCalledWith(["1", "2", "3", "4", "5"]);
  expect(screen.getByRole("status").textContent).toBe(
    "All 5 results are selected.",
  );

  fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));

  expect(onSelectionChange).toHaveBeenLastCalledWith([]);
});

test("it should select every server result through resultsSelection", () => {
  const onSelectionChange = vi.fn();
  const onResultsSelectionChange = vi.fn();

  render(
    <DataTable
      page={1}
      rows={rows}
      totalCount={40}
      columns={columns}
      onPageChange={vi.fn()}
      getRowId={(row) => row.id}
      onSelectionChange={onSelectionChange}
      onResultsSelectionChange={onResultsSelectionChange}
    />,
  );

  fireEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
  fireEvent.click(
    screen.getByRole("button", { name: "Select all 40 results" }),
  );

  expect(onSelectionChange).toHaveBeenLastCalledWith([]);
  expect(screen.getByText("40 of 40 row(s) selected.")).toBeTruthy();
  expect(onResultsSelectionChange).toHaveBeenLastCalledWith({ excluded: [] });

  fireEvent.click(screen.getAllByRole("checkbox", { name: "Select row" })[0]!);

  expect(onResultsSelectionChange).toHaveBeenLastCalledWith({
    excluded: ["1"],
  });
  expect(screen.getByRole("status").textContent).toBe(
    "39 of 40 results selected.",
  );
});

test("it should not offer every server result without resultsSelection", () => {
  render(
    <DataTable
      page={1}
      rows={rows}
      totalCount={40}
      columns={columns}
      onPageChange={vi.fn()}
      getRowId={(row) => row.id}
      onSelectionChange={vi.fn()}
    />,
  );

  fireEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));

  expect(screen.queryByRole("button", { name: /Select all 40/ })).toBeNull();
});

test("it should clear every selected result when a filter changes", () => {
  const onResultsSelectionChange = vi.fn();

  render(
    <DataTable
      page={1}
      rows={rows}
      totalCount={40}
      onPageChange={vi.fn()}
      columns={filterColumns}
      getRowId={(row) => row.id}
      onSelectionChange={vi.fn()}
      resultsSelection={{ excluded: [] }}
      onResultsSelectionChange={onResultsSelectionChange}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Filter column" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Engineer" }));
  fireEvent.click(screen.getByRole("button", { name: "OK" }));

  expect(onResultsSelectionChange).toHaveBeenCalledWith(null);
});

test("it should keep every selected result when a filter is applied unchanged", () => {
  const onPageChange = vi.fn();
  const onFiltersChange = vi.fn();
  const onResultsSelectionChange = vi.fn();

  render(
    <DataTable
      page={2}
      rows={rows}
      totalCount={40}
      columns={filterColumns}
      getRowId={(row) => row.id}
      onPageChange={onPageChange}
      onSelectionChange={vi.fn()}
      onFiltersChange={onFiltersChange}
      resultsSelection={{ excluded: [] }}
      onResultsSelectionChange={onResultsSelectionChange}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Filter column" }));
  fireEvent.click(screen.getByRole("button", { name: "OK" }));

  expect(onPageChange).not.toHaveBeenCalled();
  expect(onFiltersChange).not.toHaveBeenCalled();
  expect(onResultsSelectionChange).not.toHaveBeenCalled();
});

test("it should mark visible columns and dim the ones that cannot hide", () => {
  render(
    <DataTable
      rows={rows}
      showColumnVisibility
      columns={[
        { id: "name", header: "Name", hideable: false },
        { id: "role", header: "Role" },
      ]}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Columns" }));

  const name = screen.getByRole("menuitemcheckbox", { name: "Name" });
  const role = screen.getByRole("menuitemcheckbox", { name: "Role" });

  fireEvent.click(name);
  fireEvent.keyDown(role, { key: "Enter" });

  expect(name.getAttribute("aria-checked")).toBe("true");
  expect(name.getAttribute("aria-disabled")).toBe("true");
  expect(role.getAttribute("aria-checked")).toBe("false");
  expect(screen.getByText("Toggle columns")).toBeTruthy();
  expect(document.querySelector("thead")?.textContent).toBe("Name");
});

test("it should end the toolbar with the search", () => {
  render(
    <DataTable
      showSearch
      rows={rows}
      columns={columns}
      showColumnVisibility
      actions={[{ items: [{ label: "Export" }] }]}
      slots={{ toolbarActions: <button type="button">Print</button> }}
    />,
  );

  const order = Array.from(
    document.querySelectorAll('input[aria-label="Search"], button'),
  )
    .map((element) => {
      return element.getAttribute("aria-label") ?? element.textContent;
    })
    .slice(0, 4);

  expect(order).toEqual(["Columns", "Actions", "Print", "Search"]);
  expect(
    screen.getByRole("button", { name: "Columns" }).querySelector(".sr-only"),
  ).not.toBeNull();
});

type Order = { createdAt: Date; id: string; role: string; total: number };

const orders: Order[] = [
  { id: "1", total: 50, role: "eng", createdAt: new Date(2026, 1, 10) },
  { id: "2", total: 150, role: "ops", createdAt: new Date(2026, 2, 31, 18) },
];

const orderColumns: DataTableColumn<Order>[] = [
  { id: "id", header: "Order" },
  {
    id: "role",
    header: "Role",
    filters: [
      { value: "eng", label: "Engineer" },
      { label: "Ops", value: "ops" },
    ],
  },
  { id: "total", header: "Total", range: "number" },
  { range: "date", id: "createdAt", header: "Created at" },
];

test("it should call onColumnRangesChange when a number range is applied", () => {
  const onColumnRangesChange = vi.fn();

  render(
    <DataTable
      rows={orders}
      columnRanges={{}}
      columns={orderColumns.slice(0, 3)}
      onColumnRangesChange={onColumnRangesChange}
    />,
  );

  fireEvent.click(screen.getAllByRole("button", { name: "Filter column" })[1]);
  fireEvent.change(screen.getByRole("spinbutton", { name: "From" }), {
    target: { value: "100" },
  });
  fireEvent.click(screen.getByRole("button", { name: "OK" }));

  expect(onColumnRangesChange).toHaveBeenCalledWith({ total: { from: 100 } });
});

test("it should show From and To date fields for a date range", () => {
  render(<DataTable rows={orders} columns={orderColumns.slice(3)} />);

  fireEvent.click(screen.getByRole("button", { name: "Filter column" }));

  expect(screen.getByText("To")).toBeTruthy();
  expect(screen.getByText("From")).toBeTruthy();
});

test("it should hide rows outside a client range", () => {
  const { rerender } = render(
    <DataTable
      rows={orders}
      columns={orderColumns}
      columnRanges={{ total: { from: 100 } }}
    />,
  );

  expect(screen.getByText("2")).toBeTruthy();
  expect(screen.queryByText("1")).toBeNull();

  rerender(
    <DataTable
      rows={orders}
      columns={orderColumns}
      columnRanges={{ createdAt: { to: new Date(2026, 2, 31) } }}
    />,
  );

  expect(screen.getByText("1")).toBeTruthy();
  expect(screen.getByText("2")).toBeTruthy();
});

test("it should show one chip per filtered column", () => {
  render(
    <DataTable
      rows={orders}
      showActiveFilters
      columns={orderColumns}
      filters={{ role: ["eng", "ops"] }}
      columnRanges={{ total: { to: 200, from: 100 } }}
    />,
  );

  const group = screen.getByRole("group", { name: "Active filters" });

  expect(group.textContent).toContain("Total: 100 – 200");
  expect(group.textContent).toContain("Role: Engineer, Ops");
  expect(screen.getByRole("button", { name: "Clear filters" })).toBeTruthy();
});

test("it should not show the active filters row without a filter", () => {
  render(<DataTable rows={orders} showActiveFilters columns={orderColumns} />);

  expect(screen.queryByRole("group", { name: "Active filters" })).toBeNull();
});

test("it should remove a chip and move the focus to the next one", () => {
  function Table() {
    const [filters, setFilters] = useState<DataTableFilters>({
      role: ["eng"],
    });

    return (
      <DataTable
        rows={orders}
        showActiveFilters
        filters={filters}
        columns={orderColumns}
        onFiltersChange={setFilters}
        columnRanges={{ total: { from: 100 } }}
      />
    );
  }

  render(<Table />);

  fireEvent.click(screen.getByRole("button", { name: "Remove Role filter" }));

  const next = screen.getByRole("button", { name: "Remove Total filter" });

  expect(document.activeElement).toBe(next);
  expect(screen.queryByText(/Role:/)).toBeNull();
});

test("it should clear every filter and focus the search field", () => {
  const onColumnRangesChange = vi.fn();

  function Table() {
    const [filters, setFilters] = useState<DataTableFilters>({
      role: ["eng"],
    });

    return (
      <DataTable
        showSearch
        rows={orders}
        showActiveFilters
        filters={filters}
        columns={orderColumns}
        onFiltersChange={setFilters}
        onColumnRangesChange={onColumnRangesChange}
      />
    );
  }

  render(<Table />);

  fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

  const search = screen.getByRole("textbox", { name: "Search" });

  expect(document.activeElement).toBe(search);
  expect(onColumnRangesChange).not.toHaveBeenCalled();
  expect(screen.queryByRole("group", { name: "Active filters" })).toBeNull();
});

test("it should pass the column ranges to the action context", () => {
  const onSelect = vi.fn();

  render(
    <DataTable
      rows={orders}
      columns={orderColumns}
      columnRanges={{ total: { from: 100 } }}
      actions={[{ items: [{ onSelect, label: "Export" }] }]}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: /Actions/ }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Export" }));

  expect(onSelect.mock.calls[0][0].columnRanges).toEqual({
    total: { from: 100 },
  });
});

const sizedColumns: DataTableColumn<User>[] = [
  { id: "name", width: 200, header: "Name" },
  { id: "role", header: "Role", resizable: false },
];

test("it should render a resize handle on each resizable header", () => {
  render(<DataTable resizable rows={rows} columns={sizedColumns} />);

  const handle = screen.getByRole("separator", { name: "Resize Name" });

  expect(handle.getAttribute("aria-valuemin")).toBe("64");
  expect(handle.getAttribute("aria-valuenow")).toBe("200");
  expect(handle.getAttribute("aria-orientation")).toBe("vertical");
  expect(screen.queryByRole("separator", { name: "Resize Role" })).toBeNull();
});

test("it should resize a column from the keyboard and reset it with Enter", () => {
  const onColumnWidthsChange = vi.fn();

  render(
    <DataTable
      resizable
      rows={rows}
      columns={sizedColumns}
      columnWidths={{ role: 120 }}
      onColumnWidthsChange={onColumnWidthsChange}
    />,
  );

  const handle = screen.getByRole("separator", { name: "Resize Name" });

  fireEvent.keyDown(handle, { key: "ArrowRight" });
  fireEvent.keyDown(handle, { key: "Enter" });

  expect(onColumnWidthsChange).toHaveBeenNthCalledWith(2, { role: 120 });
  expect(onColumnWidthsChange).toHaveBeenNthCalledWith(1, {
    name: 216,
    role: 120,
  });
});

test("it should report the width once a drag ends", () => {
  const onColumnWidthsChange = vi.fn();

  render(
    <DataTable
      resizable
      rows={rows}
      columns={sizedColumns}
      onColumnWidthsChange={onColumnWidthsChange}
    />,
  );

  const handle = screen.getByRole("separator", { name: "Resize Name" });

  fireEvent.pointerDown(handle, { button: 0, clientX: 100 });
  fireEvent.pointerMove(window, { clientX: 150 });

  expect(onColumnWidthsChange).not.toHaveBeenCalled();
  expect(handle.closest("th")?.style.width).toBe("250px");

  fireEvent.pointerUp(window);

  expect(onColumnWidthsChange).toHaveBeenCalledWith({ name: 250 });
});

test("it should keep a resized width without a columnWidths binding", () => {
  render(<DataTable resizable rows={rows} columns={sizedColumns} />);

  const handle = screen.getByRole("separator", { name: "Resize Name" });

  fireEvent.keyDown(handle, { key: "ArrowLeft" });

  expect(handle.closest("th")?.style.width).toBe("184px");
});

test("it should order the columns by columnOrder", () => {
  render(
    <DataTable rows={rows} columns={columns} columnOrder={["role", "name"]} />,
  );

  const headers = screen.getAllByRole("columnheader").map((header) => {
    return header.textContent;
  });

  expect(headers).toEqual(["Role", "Name"]);
});

test("it should move a column from the keyboard in the Columns panel", () => {
  const onColumnOrderChange = vi.fn();

  render(
    <DataTable
      reorderable
      rows={rows}
      columns={columns}
      onColumnOrderChange={onColumnOrderChange}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Columns" }));

  const handle = screen.getByRole("button", { name: "Move Role" });

  fireEvent.keyDown(handle, { key: "ArrowUp" });

  expect(onColumnOrderChange).toHaveBeenCalledWith(["role", "name"]);
  expect(screen.getByRole("status").textContent).toBe(
    "Role moved to position 1 of 2.",
  );
});

test("it should keep a column inside its pinned group", () => {
  const onColumnOrderChange = vi.fn();

  render(
    <DataTable
      reorderable
      rows={rows}
      onColumnOrderChange={onColumnOrderChange}
      columns={[
        { id: "name", header: "Name", sticky: "start" },
        { id: "role", header: "Role" },
      ]}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Columns" }));
  fireEvent.keyDown(screen.getByRole("button", { name: "Move Role" }), {
    key: "ArrowUp",
  });

  expect(onColumnOrderChange).toHaveBeenCalledWith(["name", "role"]);
});

test("it should keep the order as a draft until OK when the panel has a footer", () => {
  const onColumnOrderChange = vi.fn();

  render(
    <DataTable
      reorderable
      rows={rows}
      columns={columns}
      columnsShowFooter
      onColumnOrderChange={onColumnOrderChange}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Columns" }));
  fireEvent.keyDown(screen.getByRole("button", { name: "Move Name" }), {
    key: "ArrowDown",
  });

  expect(onColumnOrderChange).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "OK" }));

  expect(onColumnOrderChange).toHaveBeenCalledWith(["role", "name"]);
});

test("it should not render a resize handle on the last column", () => {
  render(
    <DataTable
      resizable
      rows={rows}
      columns={[
        { id: "name", header: "Name" },
        { id: "role", header: "Role" },
      ]}
    />,
  );

  expect(screen.queryByRole("separator", { name: "Resize Role" })).toBeNull();
  expect(screen.getByRole("separator", { name: "Resize Name" })).toBeTruthy();
});

test("it should cut plain text in a column with a width, not custom content", () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        { width: 72, id: "name", header: "Name" },
        {
          width: 72,
          id: "role",
          header: "Role",
          cell: (row) => <b>{row.role}</b>,
        },
      ]}
    />,
  );

  expect(screen.getByText("Ada Lovelace").className).toContain("text-ellipsis");
  expect(screen.getAllByText("Engineer")[0]?.parentElement?.tagName).toBe("TD");
});

test("it should keep room for the columns without a width in a fixed layout", () => {
  render(
    <DataTable
      rows={rows}
      columns={[
        { id: "name", header: "Name" },
        { width: 280, id: "role", header: "Role", ellipsis: true },
      ]}
    />,
  );

  expect(
    screen
      .getByRole("table")
      .style.getPropertyValue("--bridge-data-table-min-width"),
  ).toBe("400px");
});

test("it should keep a pinned column in its place without an order", () => {
  render(
    <DataTable
      rows={rows}
      showColumnVisibility
      columns={[
        { id: "id", header: "Id" },
        { id: "name", header: "Name", sticky: "start" },
        { id: "role", header: "Role" },
      ]}
    />,
  );

  const headers = screen.getAllByRole("columnheader").map((header) => {
    return header.textContent;
  });

  fireEvent.click(screen.getByRole("button", { name: "Columns" }));

  const items = screen.getAllByRole("menuitemcheckbox").map((item) => {
    return item.textContent;
  });

  expect(headers).toEqual(["Id", "Name", "Role"]);
  expect(items.slice(-3)).toEqual(["Id", "Name", "Role"]);
});

test("it should filter a date range by the days of the Bridge time zone", () => {
  const table = (timeZone: string) => (
    <BridgeUIProvider global={{ timeZone }}>
      <DataTable
        columnRanges={{ at: { to: new Date("2026-03-14T15:00:00Z") } }}
        columns={[
          { id: "id", header: "Order" },
          { id: "at", header: "At", range: "date" },
        ]}
        rows={[
          { id: "same-day", at: "2026-03-15T10:00:00Z" },
          { id: "next-day", at: "2026-03-15T15:00:00Z" },
        ]}
      />
    </BridgeUIProvider>
  );

  // Midnight of March 15 in Tokyo, 3pm of March 14 in UTC.
  const { unmount } = render(table("Asia/Tokyo"));

  expect(screen.getByText("same-day")).toBeTruthy();
  expect(screen.queryByText("next-day")).toBeNull();

  unmount();
  render(table("UTC"));

  expect(screen.queryByText("same-day")).toBeNull();
});

test("it should show a timestamp in the date fields of the filter", () => {
  render(
    <DataTable
      rows={orders}
      columns={orderColumns.slice(3)}
      columnRanges={{ createdAt: { from: new Date(2026, 2, 15).getTime() } }}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Filter column" }));

  const values = Array.from(document.querySelectorAll("input")).map((input) => {
    return input.value;
  });

  expect(values.join()).toContain("2026");
});

test("it should not measure the headers of a table in an expanded row", () => {
  const callbacks: (() => void)[] = [];

  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        callbacks.push(callback);
      }
      disconnect() {}
      observe() {}
      unobserve() {}
    },
  );
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(
    function (this: HTMLElement) {
      return this.closest("[data-nested]") ? 50 : 300;
    },
  );

  render(
    <DataTable
      expanded={["1"]}
      rows={rows.slice(0, 1)}
      columns={[
        { id: "name", header: "Name", sticky: "start" },
        { id: "role", header: "Role", sticky: "start" },
      ]}
      slots={{
        expanded: () => (
          <div data-nested="">
            <DataTable rows={rows} columns={columns} />
          </div>
        ),
      }}
    />,
  );

  act(() => {
    callbacks.forEach((callback) => callback());
  });

  const role = screen.getAllByRole("columnheader").filter((header) => {
    return header.dataset.columnId === "role";
  })[0]!;

  expect(role.style.left).toBe("600px");

  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("it should scroll a virtual table inside the wrapper", async () => {
  const { container } = render(
    <DataTable
      virtual
      columns={columns}
      getRowId={(row) => row.id}
      classes={{ wrapper: "max-h-96" }}
      rows={Array.from({ length: 1000 }, (_, index) => {
        return { id: `${index}`, role: "Engineer", name: `User ${index}` };
      })}
    />,
  );

  await waitFor(() => {
    expect(container.querySelector("tbody [aria-hidden]")).toBeTruthy();
  });

  const table = screen.getByRole("table");

  expect(table.className).toContain("table-fixed");
  expect(table.getAttribute("aria-rowcount")).toBe("1001");
  expect(table.parentElement?.className).toContain("max-h-96");
  expect(table.parentElement?.className).toContain("overflow-auto");
  expect(table.parentElement?.className).not.toContain("max-h-[32rem]");
  expect(container.querySelectorAll("tbody [data-index]").length).toBeLessThan(
    60,
  );
});

test("it should keep the aria-rowcount of customProps", () => {
  render(
    <DataTable
      columns={columns}
      getRowId={(row) => row.id}
      customProps={{ table: { "aria-rowcount": 500 } }}
      rows={[{ id: "1", name: "Ada", role: "Engineer" }]}
    />,
  );

  expect(screen.getByRole("table").getAttribute("aria-rowcount")).toBe("500");
});
