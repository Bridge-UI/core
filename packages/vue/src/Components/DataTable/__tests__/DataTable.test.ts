// ** External Imports
import { DOMWrapper, flushPromises, mount } from "@vue/test-utils";
import { isString } from "es-toolkit/compat";
import { afterEach, expect, test, vi } from "vitest";
import { createSSRApp, h, ref } from "vue";
import { renderToString } from "vue/server-renderer";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { CheckboxGroup } from "@/Components/CheckboxGroup";
import { DataTable } from "@/Components/DataTable";
import type { DataTableColumn } from "@/Components/DataTable/dataTable.types";
import { Pagination } from "@/Components/Pagination";
import { RadioGroup } from "@/Components/RadioGroup";
import { Select } from "@/Components/Select";
import BridgeUIProvider from "@/Provider/BridgeUIProvider.vue";

afterEach(async () => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount();
  }

  await flushPromises();
  resetLayerStackForTests();
  document.body.innerHTML = "";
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

const mountedWrappers: Array<ReturnType<typeof mount<typeof DataTable>>> = [];

function mountDataTable(
  options: Parameters<typeof mount<typeof DataTable>>[1] = {},
) {
  const wrapper = mount(DataTable, options);

  mountedWrappers.push(wrapper);

  return wrapper;
}

function findOverlayCheckbox(label: string) {
  return Array.from(
    document.body.querySelectorAll('input[type="checkbox"]'),
  ).find((input) => {
    return (input.closest("div")?.parentElement?.textContent ?? "").includes(
      label,
    );
  }) as undefined | HTMLInputElement;
}

function findColumnItem(label: string) {
  return Array.from(
    document.body.querySelectorAll(
      '[role="menuitemcheckbox"], [role="checkbox"]',
    ),
  ).find((item) => {
    return item.textContent?.trim() === label;
  }) as undefined | HTMLElement;
}

function findColumnsButton(wrapper: {
  findAll: (selector: string) => DOMWrapper<Element>[];
}) {
  return wrapper.findAll("button").find((button) => {
    return button.text().includes("Columns");
  })!;
}

function clickOverlayButton(label: string) {
  const button = Array.from(document.body.querySelectorAll("button")).find(
    (item) => {
      return item.textContent?.trim() === label;
    },
  );

  button?.click();
}

test("it should render headers and cells from columns and rows", () => {
  const wrapper = mountDataTable({
    props: { rows, columns },
  });

  expect(wrapper.text()).toContain("Name");
  expect(wrapper.text()).toContain("Role");
  expect(wrapper.text()).toContain("Alan Turing");
  expect(wrapper.text()).toContain("Ada Lovelace");
  expect(wrapper.find("table").exists()).toBe(true);
});

test("it should merge column classes onto header and cells", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns: [
        {
          id: "name",
          header: "Name",
          cell: (row: User) => row.name,
          classes: {
            cell: "col-cell",
            header: "col-header",
          },
        },
        { id: "role", header: "Role", cell: (row: User) => row.role },
      ],
    },
  });

  expect(wrapper.get("th").classes()).toContain("col-header");
  expect(wrapper.get("td").classes()).toContain("col-cell");
});

test("it should apply the bordered variant on the table wrapper", () => {
  const wrapper = mountDataTable({
    props: { rows, columns, variant: "bordered" },
  });

  expect(wrapper.find("table").element.parentElement?.className).toContain(
    "ring-1",
  );
});

test("it should emit update:sorting when the sort button is clicked", async () => {
  const wrapper = mountDataTable({
    props: { rows, columns },
  });

  await wrapper.get('[aria-label="Sort ascending"]').trigger("click");

  expect(wrapper.find("th[aria-sort]").classes()).not.toContain(
    "cursor-pointer",
  );
  expect(wrapper.find('[role="tooltip"]').exists()).toBe(false);
  expect(wrapper.emitted("update:sorting")?.[0]).toEqual([
    { id: "role", desc: false },
  ]);
});

test("it should not sort when the header label is clicked", async () => {
  const wrapper = mountDataTable({
    props: { rows, columns },
  });

  await wrapper.get("th[aria-sort]").trigger("click");

  expect(wrapper.emitted("update:sorting")).toBeUndefined();
});

test("it should sort rows when the sort button is clicked without v-model:sorting", async () => {
  const wrapper = mountDataTable({
    props: { rows, columns },
  });

  await wrapper.get('[aria-label="Sort ascending"]').trigger("click");
  await wrapper.get('[aria-label="Sort descending"]').trigger("click");

  const bodyRows = wrapper.findAll("tbody tr");

  expect(wrapper.find("th[aria-sort]").attributes("aria-sort")).toBe(
    "descending",
  );
  expect(bodyRows[0]?.text()).toContain("Alan Turing");
  expect(bodyRows[1]?.text()).toContain("Ada Lovelace");
});

test("it should set aria-sort when sorting is controlled", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      sorting: { desc: true, id: "role" },
    },
  });

  expect(wrapper.find("th[aria-sort]").attributes("aria-sort")).toBe(
    "descending",
  );
});

test("it should show the selection summary in the footer", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      selection: ["1"],
      getRowId: (row: User) => row.id,
    },
  });

  expect(wrapper.text()).toContain("1 of 2 row(s) selected.");
});

test("it should pluralize the selection summary", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      selection: ["1", "2"],
      getRowId: (row: User) => row.id,
    },
  });

  expect(wrapper.text()).toContain("2 of 2 row(s) selected.");
});

test("it should emit update:selection when a row is selected", async () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      selection: [],
      getRowId: (row: User) => row.id,
    },
  });

  const rowCheckbox = wrapper
    .findAll('input[type="checkbox"]')
    .find((input) => input.attributes("aria-label") === "Select row");

  await rowCheckbox?.setValue(true);

  expect(wrapper.emitted("update:selection")?.[0]).toEqual([["1"]]);
});

test("it should emit update:page when a page button is clicked", async () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      page: 1,
      columns,
      pageCount: 4,
    },
  });

  expect(
    wrapper.find("button[aria-label='First page']").attributes("disabled"),
  ).toBeDefined();
  expect(wrapper.find("button[aria-label^='Page ']").exists()).toBe(false);

  await wrapper.find("button[aria-label='Next']").trigger("click");

  expect(wrapper.emitted("update:page")?.[0]).toEqual([2]);
});

test("it should render a cursor pager and no page status in cursor mode", async () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      perPage: 10,
      cursor: "b",
      nextCursor: "c",
      prevCursor: null,
    },
  });

  expect(wrapper.text()).not.toMatch(/Page \d+ of/);
  expect(wrapper.find("button[aria-label='First page']").exists()).toBe(false);
  expect(wrapper.find('[role="combobox"]').exists()).toBe(true);
  expect(
    wrapper.find("button[aria-label='Previous']").attributes("disabled"),
  ).toBeDefined();

  await wrapper.find("button[aria-label='Next']").trigger("click");

  expect(wrapper.emitted("update:cursor")?.[0]).toEqual(["c"]);
});

test("it should not sort, filter, or slice rows locally in cursor mode", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      page: 2,
      columns,
      perPage: 1,
      search: "Ada",
      nextCursor: "c",
      sorting: { id: "role", desc: true },
    },
  });

  const bodyRows = wrapper.findAll("tbody tr");

  expect(bodyRows).toHaveLength(2);
  expect(bodyRows[0]?.text()).toContain("Ada Lovelace");
  expect(bodyRows[1]?.text()).toContain("Alan Turing");
});

test("it should pass cursor props to the pagination slot", async () => {
  let slotProps: Record<string, unknown> = {};

  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      cursor: "b",
      prevCursor: "a",
      nextCursor: null,
    },
    slots: {
      pagination: (props: Record<string, unknown>) => {
        slotProps = props;

        return "Custom pager";
      },
    },
  });

  expect(wrapper.text()).toContain("Custom pager");
  expect(slotProps).toMatchObject({
    cursor: "b",
    hasNext: false,
    prevCursor: "a",
    nextCursor: null,
    hasPrevious: true,
  });

  (slotProps.onPrevious as () => void)();
  await flushPromises();

  expect(wrapper.emitted("update:cursor")?.[0]).toEqual(["a"]);
});

test("it should warn when cursor props are mixed with numbered paging", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

  const wrapper = mountDataTable({
    props: {
      rows,
      page: 1,
      columns,
      totalCount: 40,
      nextCursor: "c",
    },
  });

  expect(warn).toHaveBeenCalledWith(
    expect.stringContaining("Cursor paging wins"),
  );
  expect(wrapper.text()).not.toMatch(/Page \d+ of/);

  warn.mockRestore();
});

test("it should slice rows locally when page and perPage are set", () => {
  const wrapper = mountDataTable({
    props: {
      page: 2,
      columns,
      perPage: 1,
      rows: [
        { id: "1", role: "Engineer", name: "Ada Lovelace" },
        { id: "2", role: "Researcher", name: "Alan Turing" },
      ],
    },
  });

  expect(wrapper.text()).toContain("Alan Turing");
  expect(wrapper.text()).not.toContain("Ada Lovelace");
});

test("it should paginate from totalCount when pageCount is omitted", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      page: 1,
      columns,
      perPage: 10,
      totalCount: 20,
    },
  });

  expect(wrapper.find("button[aria-label='Next']").exists()).toBe(true);
  expect(wrapper.find('[role="combobox"]').exists()).toBe(true);
});

test("it should show the per-page Select when update:perPage is listened", () => {
  const wrapper = mountDataTable({
    attrs: {
      "onUpdate:perPage": () => undefined,
    },
    props: {
      rows,
      page: 1,
      columns,
      pageCount: 2,
    },
  });

  expect(wrapper.find('[role="combobox"]').exists()).toBe(true);
});

test("it should render a custom perPage slot beside pagination", () => {
  const wrapper = mountDataTable({
    slots: { perPage: "Page size" },
    props: {
      rows,
      page: 1,
      columns,
      perPage: 10,
      pageCount: 2,
    },
  });

  expect(wrapper.text()).toContain("Page size");
  expect(wrapper.text()).toContain("Page 1 of 2");
  expect(wrapper.find("button[aria-label='Next']").exists()).toBe(true);
  expect(wrapper.find('[role="combobox"]').exists()).toBe(false);
});

test("it should show the empty slot when there are no rows", () => {
  const wrapper = mountDataTable({
    props: { columns, rows: [] },
    slots: { empty: "No users" },
  });

  expect(wrapper.text()).toContain("No users");
});

test("it should render a default empty state", () => {
  const wrapper = mountDataTable({
    props: { columns, rows: [] },
  });

  expect(wrapper.text()).toContain("No data");
  expect(wrapper.find("svg").exists()).toBe(true);
  expect(wrapper.find(".max-w-md").exists()).toBe(true);
});

test("it should scale the default empty state with the table size", () => {
  const wrapper = mountDataTable({
    props: { columns, rows: [], size: "sm" },
  });

  expect(wrapper.find(".max-w-sm").exists()).toBe(true);
});

test("it should render the footer slot below the table", () => {
  const wrapper = mountDataTable({
    props: { rows, columns },
    slots: { footer: "Here is footer" },
  });

  expect(wrapper.text()).toContain("Here is footer");
});

test("it should mark the table busy when loading", () => {
  const wrapper = mountDataTable({
    props: { rows, columns, loading: true },
  });

  expect(wrapper.find("table").attributes("aria-busy")).toBe("true");
  expect(wrapper.find('[role="status"][aria-label="Loading"]').exists()).toBe(
    true,
  );
  expect(wrapper.text()).toContain("Ada Lovelace");
});

test("it should show a progress bar under the header when loadingVariant is bar", () => {
  const wrapper = mountDataTable({
    props: { rows, columns, loading: true, loadingVariant: "bar" },
  });

  expect(wrapper.find(".bg-white\\/50").exists()).toBe(true);
  expect(wrapper.find('[role="progressbar"]').exists()).toBe(true);
  expect(wrapper.find("table").attributes("aria-busy")).toBe("true");
  expect(wrapper.find('[role="status"][aria-label="Loading"]').exists()).toBe(
    false,
  );
});

test("it should emit a replaced selection in single mode", async () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      selection: ["1"],
      selectionMode: "single",
      getRowId: (row: User) => row.id,
    },
  });

  expect(
    wrapper
      .find('input[type="checkbox"][aria-label="Select all rows"]')
      .exists(),
  ).toBe(false);

  const radios = wrapper.findAll(
    'input[type="radio"][aria-label="Select row"]',
  );

  expect(radios).toHaveLength(2);
  expect((radios[0]?.element as HTMLInputElement).checked).toBe(true);
  expect((radios[1]?.element as HTMLInputElement).checked).toBe(false);

  await radios[1]?.setValue(true);

  expect(wrapper.emitted("update:selection")?.[0]).toEqual([["2"]]);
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

test("it should emit update:filters when a column filter is applied", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: { rows, filters: {}, columns: filterColumns },
  });

  await wrapper.get('[aria-label="Filter column"]').trigger("click");
  await flushPromises();

  const option = Array.from(
    document.body.querySelectorAll('input[type="checkbox"]'),
  ).find((input) => {
    return (input.closest("div")?.parentElement?.textContent ?? "").includes(
      "Engineer",
    );
  }) as undefined | HTMLInputElement;

  option?.click();
  await flushPromises();

  const ok = Array.from(document.body.querySelectorAll("button")).find(
    (button) => button.textContent?.trim() === "OK",
  );

  ok?.click();
  await flushPromises();

  expect(wrapper.emitted("update:filters")?.[0]).toEqual([
    { role: ["Engineer"] },
  ]);
});

test("it should open column filters in a modal when filterOverlay is modal", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      filters: {},
      filterOverlay: "modal",
      columns: filterColumns,
    },
  });

  await wrapper.get('[aria-label="Filter column"]').trigger("click");
  await flushPromises();

  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
  expect(document.body.querySelector('[role="dialog"] .w-5')).not.toBeNull();
});

test("it should use radios for a single-select column filter", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      filters: {},
      columns: [
        { id: "name", header: "Name", cell: (row: User) => row.name },
        {
          id: "role",
          header: "Role",
          filterMultiple: false,
          cell: (row: User) => row.role,
          filters: [
            { label: "Engineer", value: "Engineer" },
            { label: "Researcher", value: "Researcher" },
          ],
        },
      ],
    },
  });

  await wrapper.get('[aria-label="Filter column"]').trigger("click");
  await flushPromises();

  expect(document.body.querySelector('[role="menuitemradio"]')).not.toBeNull();
  expect(document.body.querySelector('input[type="radio"]')).not.toBeNull();
  expect(document.body.querySelector('[role="menuitemcheckbox"]')).toBeNull();
});

test("it should emit update:columnSearch when a column search is applied", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columnSearch: {},
      columns: [
        {
          id: "name",
          header: "Name",
          searchable: true,
          cell: (row: User) => row.name,
        },
        { id: "role", header: "Role", cell: (row: User) => row.role },
      ],
    },
  });

  await wrapper.get('[aria-label="Filter column"]').trigger("click");
  await flushPromises();

  const searchInput = document.body.querySelector('input[aria-label="Search"]');

  expect(searchInput).toBeTruthy();
  await new DOMWrapper(searchInput as HTMLInputElement).setValue("Ada");
  await flushPromises();

  const ok = Array.from(document.body.querySelectorAll("button")).find(
    (button) => button.textContent?.trim() === "OK",
  );

  ok?.click();
  await flushPromises();

  expect(wrapper.emitted("update:columnSearch")?.[0]).toEqual([
    { name: "Ada" },
  ]);
});

test("it should hide non-matching rows when a client column search is set", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columnSearch: { name: "Ada" },
      columns: [
        {
          id: "name",
          header: "Name",
          searchable: true,
          cell: (row: User) => row.name,
        },
        { id: "role", header: "Role", cell: (row: User) => row.role },
      ],
    },
  });

  expect(wrapper.text()).toContain("Ada Lovelace");
  expect(wrapper.text()).not.toContain("Alan Turing");
});

test("it should ignore column search on hidden columns", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      hiddenColumns: ["name"],
      columnSearch: { name: "Ada" },
      columns: [
        {
          id: "name",
          header: "Name",
          searchable: true,
          cell: (row: User) => row.name,
        },
        { id: "role", header: "Role", cell: (row: User) => row.role },
      ],
    },
  });

  expect(wrapper.text()).toContain("Engineer");
  expect(wrapper.text()).toContain("Researcher");
});

test("it should hide non-matching rows when a client filter is set", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns: filterColumns,
      filters: { role: ["Engineer"] },
    },
  });

  expect(wrapper.text()).toContain("Ada Lovelace");
  expect(wrapper.text()).not.toContain("Alan Turing");
});

test("it should keep server-paged rows unfiltered locally", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      page: 1,
      pageCount: 2,
      columns: filterColumns,
      filters: { role: ["Engineer"] },
    },
  });

  expect(wrapper.text()).toContain("Alan Turing");
  expect(wrapper.text()).toContain("Ada Lovelace");
});

test("it should pin a sticky start column", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns: [
        {
          id: "name",
          width: 120,
          header: "Name",
          sticky: "start",
          cell: (row: User) => row.name,
        },
        { id: "role", header: "Role", cell: (row: User) => row.role },
      ],
    },
  });

  const nameHeader = wrapper
    .findAll("th")
    .find((header) => header.text().includes("Name"));

  expect((nameHeader?.element as HTMLElement).style.left).toBe("0px");
  expect((nameHeader?.element as HTMLElement).style.maxWidth).toBe("120px");
  expect(
    nameHeader
      ?.classes()
      .some((name) => name.includes("before:translate-x-full")),
  ).toBe(false);
  expect(wrapper.find("table").classes()).toContain("border-separate");
});

test("it should truncate ellipsis cells", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns: [
        {
          id: "name",
          header: "Name",
          ellipsis: true,
          cell: (row: User) => row.name,
        },
      ],
    },
  });

  expect(wrapper.get("table").classes()).toContain("table-fixed");
  expect(wrapper.get("td").classes()).toContain("overflow-hidden");
  expect(wrapper.get(".text-ellipsis").text()).toBe("Ada Lovelace");
});

test("it should show the ellipsis tooltip on the first pointer enter", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns: [
        {
          id: "name",
          header: "Name",
          ellipsis: true,
          cell: (row: User) => row.name,
        },
      ],
    },
  });

  await wrapper.get(".block.min-w-0.w-full.max-w-full").trigger("pointerenter");
  await flushPromises();

  const tooltip = document.body.querySelector(
    '[role="tooltip"]',
  ) as null | HTMLElement;

  expect(tooltip?.style.position).toBe("fixed");
  expect(tooltip?.style.top.length).toBeGreaterThan(0);
  expect(tooltip?.textContent).toContain("Ada Lovelace");
});

test("it should close the ellipsis tooltip on pointer leave", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns: [
        {
          id: "name",
          header: "Name",
          ellipsis: true,
          cell: (row: User) => row.name,
        },
      ],
    },
  });

  const anchor = wrapper.get(".block.min-w-0.w-full.max-w-full");

  await anchor.trigger("pointerenter");
  await flushPromises();

  expect(
    document.body.querySelector('[role="tooltip"]')?.textContent,
  ).toContain("Ada Lovelace");

  await anchor.trigger("pointerleave");
  await flushPromises();

  expect(document.body.querySelector('[role="tooltip"]')).toBeNull();
});

test("it should keep a single ellipsis tooltip when moving between cells", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns: [
        {
          id: "name",
          header: "Name",
          ellipsis: true,
          cell: (row: User) => row.name,
        },
      ],
    },
  });

  const anchors = wrapper.findAll(".block.min-w-0.w-full.max-w-full");

  await anchors[0]?.trigger("pointerenter");
  await flushPromises();
  await anchors[0]?.trigger("pointerleave");
  await anchors[1]?.trigger("pointerenter");
  await flushPromises();

  const tooltips = document.body.querySelectorAll('[role="tooltip"]');

  expect(tooltips).toHaveLength(1);
  expect(tooltips[0]?.textContent).toContain("Alan Turing");
});

test("it should anchor the ellipsis tooltip to the truncated cell", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns: [
        {
          id: "name",
          header: "Name",
          ellipsis: true,
          cell: (row: User) => row.name,
        },
      ],
    },
  });

  const anchor = wrapper.get(".block.min-w-0.w-full.max-w-full");
  const rect = vi.spyOn(anchor.element, "getBoundingClientRect");

  await anchor.trigger("pointerenter");
  await flushPromises();

  expect(rect).toHaveBeenCalled();
  expect(
    document.body.querySelector('[role="tooltip"]')?.textContent,
  ).toContain("Ada Lovelace");
});

test("it should hide columns listed in hiddenColumns", () => {
  const wrapper = mountDataTable({
    props: { rows, columns, hiddenColumns: ["role"] },
  });

  expect(wrapper.text()).toContain("Name");
  expect(wrapper.text()).not.toContain("Role");
  expect(wrapper.text()).not.toContain("Engineer");
});

test("it should emit update:hiddenColumns from the columns menu", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns,
      hiddenColumns: [],
      columnsOverlay: "menu",
    },
  });

  await findColumnsButton(wrapper).trigger("click");
  await flushPromises();

  const option = findColumnItem("Role");

  option?.click();
  await flushPromises();

  expect(
    Array.from(document.body.querySelectorAll("button")).some((button) => {
      return button.textContent?.trim() === "OK";
    }),
  ).toBe(false);
  expect(wrapper.emitted("update:hiddenColumns")?.[0]).toEqual([["role"]]);
});

test("it should commit column visibility from the columns menu footer", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns,
      hiddenColumns: [],
      columnsOverlay: "modal",
    },
  });

  await findColumnsButton(wrapper).trigger("click");
  await flushPromises();

  findColumnItem("Role")?.click();
  await flushPromises();

  expect(wrapper.emitted("update:hiddenColumns")).toBeUndefined();

  clickOverlayButton("OK");
  await flushPromises();

  expect(wrapper.emitted("update:hiddenColumns")?.[0]).toEqual([["role"]]);
});

test("it should reset hideable columns from the columns menu footer", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns,
      hiddenColumns: ["role"],
      columnsOverlay: "modal",
    },
  });

  await findColumnsButton(wrapper).trigger("click");
  await flushPromises();

  clickOverlayButton("Reset");
  await flushPromises();

  expect(wrapper.emitted("update:hiddenColumns")).toBeUndefined();

  clickOverlayButton("OK");
  await flushPromises();

  expect(wrapper.emitted("update:hiddenColumns")?.[0]).toEqual([[]]);
});

test("it should toggle columns live when columnsShowFooter is false", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns,
      hiddenColumns: [],
      columnsOverlay: "modal",
      columnsShowFooter: false,
    },
  });

  await findColumnsButton(wrapper).trigger("click");
  await flushPromises();

  findColumnItem("Role")?.click();
  await flushPromises();

  expect(
    Array.from(document.body.querySelectorAll("button")).some((button) => {
      return button.textContent?.trim() === "OK";
    }),
  ).toBe(false);
  expect(wrapper.emitted("update:hiddenColumns")?.[0]).toEqual([["role"]]);
});

test("it should open column visibility in a modal when columnsOverlay is modal", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns,
      hiddenColumns: [],
      columnsOverlay: "modal",
    },
  });

  await findColumnsButton(wrapper).trigger("click");
  await flushPromises();

  expect(document.body.textContent).toContain("Toggle columns");
  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
  expect(findColumnItem("Role")?.getAttribute("role")).toBe("checkbox");
});

test("it should render toolbarActions beside search", () => {
  const wrapper = mountDataTable({
    props: { rows, columns, search: "" },
    slots: {
      toolbarActions: "<button type='button'>Print</button>",
    },
  });

  expect(
    wrapper.findAll("button").some((button) => button.text() === "Print"),
  ).toBe(true);
  expect(wrapper.get('input[aria-label="Search"]').exists()).toBe(true);
});

test("it should show search and columns controls when show props are set", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      showSearch: true,
      showColumnVisibility: true,
    },
  });

  expect(findColumnsButton(wrapper).exists()).toBe(true);
  expect(wrapper.get('input[aria-label="Search"]').exists()).toBe(true);
});

test("it should label the toolbar search with the default texts", () => {
  const wrapper = mountDataTable({
    props: { rows, columns, showSearch: true },
  });

  const input = wrapper.get("input");

  expect(input.attributes("aria-label")).toBe("Search");
  expect(input.attributes("placeholder")).toBe("Search");
});

test("it should replace the toolbar search texts from customProps", () => {
  const search = { "aria-label": "Find users", placeholder: "Name or role" };

  const wrapper = mountDataTable({
    props: { rows, columns, showSearch: true, customProps: { search } },
  });

  const input = wrapper.get("input");

  expect(input.attributes("aria-label")).toBe("Find users");
  expect(input.attributes("placeholder")).toBe("Name or role");
});

test("it should merge the toolbar search root class from customProps", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      showSearch: true,
      customProps: { search: { classes: { root: "custom-search" } } },
    },
  });

  expect(wrapper.find(".w-52.custom-search").exists()).toBe(true);
});

test("it should hide search and columns controls by default", () => {
  const wrapper = mountDataTable({
    props: { rows, columns },
  });

  expect(wrapper.text()).not.toContain("Columns");
  expect(wrapper.find('input[aria-label="Search"]').exists()).toBe(false);
});

test("it should filter rows from the toolbar search without v-model:search", async () => {
  const wrapper = mountDataTable({
    props: { rows, columns, showSearch: true },
  });

  await wrapper.get('input[aria-label="Search"]').setValue("Ada");
  await flushPromises();

  expect(wrapper.text()).toContain("Ada Lovelace");
  expect(wrapper.text()).not.toContain("Alan Turing");
});

test("it should search only searchable columns from the toolbar", async () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      showSearch: true,
      columns: [
        {
          id: "name",
          header: "Name",
          searchable: true,
          cell: (row: User) => row.name,
        },
        { id: "role", header: "Role", cell: (row: User) => row.role },
      ],
    },
  });

  await wrapper.get('input[aria-label="Search"]').setValue("Engineer");
  await flushPromises();

  expect(wrapper.text()).not.toContain("Alan Turing");
  expect(wrapper.text()).not.toContain("Ada Lovelace");
});

test("it should hide a column without v-model:hidden-columns", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns,
      columnsOverlay: "menu",
      showColumnVisibility: true,
    },
  });

  await findColumnsButton(wrapper).trigger("click");
  await flushPromises();

  findColumnItem("Role")?.click();
  await flushPromises();

  expect(wrapper.text()).toContain("Name");
  expect(wrapper.text()).not.toContain("Role");
  expect(wrapper.text()).not.toContain("Engineer");
});

test("it should emit update:search from the toolbar search", async () => {
  const wrapper = mountDataTable({
    props: { rows, columns, search: "" },
  });

  await wrapper.get('input[aria-label="Search"]').setValue("Ada");
  await flushPromises();

  expect(wrapper.emitted("update:search")?.[0]).toEqual(["Ada"]);
});

test("it should filter rows from the toolbar search", () => {
  const wrapper = mountDataTable({
    props: { rows, columns, search: "Ada" },
  });

  expect(wrapper.text()).toContain("Ada Lovelace");
  expect(wrapper.text()).not.toContain("Alan Turing");
});

test("it should emit update:expanded when a row is expanded", async () => {
  const wrapper = mountDataTable({
    slots: {
      expanded: ({ row }: { row: User }) => `Detail ${row.name}`,
    },
    props: {
      rows,
      columns,
      expanded: [],
      getRowId: (row: User) => row.id,
    },
  });

  await wrapper.get('[aria-label="Expand row"]').trigger("click");

  expect(wrapper.emitted("update:expanded")?.[0]).toEqual([["1"]]);
});

test("it should render expanded slot content", () => {
  const wrapper = mountDataTable({
    slots: {
      expanded: ({ row }: { row: User }) => `Detail ${row.name}`,
    },
    props: {
      rows,
      columns,
      expanded: ["1"],
      getRowId: (row: User) => row.id,
    },
  });

  expect(wrapper.text()).toContain("Detail Ada Lovelace");
});

test("it should omit the expand cell border when collapsed", () => {
  const wrapper = mountDataTable({
    slots: {
      expanded: ({ row }: { row: User }) => `Detail ${row.name}`,
    },
    props: {
      rows,
      columns,
      expanded: [],
      getRowId: (row: User) => row.id,
    },
  });

  const expandCell = wrapper
    .findAll("td")
    .find((cell) => cell.attributes("colspan"));

  expect(expandCell?.classes()).toContain("border-0");
});

test("it should keep the expand cell border when open", () => {
  const wrapper = mountDataTable({
    slots: {
      expanded: ({ row }: { row: User }) => `Detail ${row.name}`,
    },
    props: {
      rows,
      columns,
      expanded: ["1"],
      getRowId: (row: User) => row.id,
    },
  });

  const expandCell = wrapper
    .findAll("td")
    .find((cell) => cell.attributes("colspan"));

  expect(expandCell?.classes()).not.toContain("border-0");
});

test("it should render a summary footer", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns: [
        { id: "name", header: "Name", cell: (row: User) => row.name },
        {
          id: "role",
          header: "Role",
          cell: (row: User) => row.role,
          summary: (items: User[]) => `${items.length} roles`,
        },
      ],
    },
  });

  expect(wrapper.text()).toContain("2 roles");
});

test("it should render accessor text when cell is omitted", () => {
  const wrapper = mountDataTable({
    props: { rows, columns: [{ id: "name", header: "Name" }] },
  });

  expect(wrapper.text()).toContain("Ada Lovelace");
});

test("it should not stretch the table when full is false", () => {
  const wrapper = mountDataTable({
    props: { rows, columns, full: false },
  });

  const table = wrapper.find("table");

  expect(table.classes()).not.toContain("min-w-full");
  expect(table.element.parentElement?.parentElement?.className).toContain(
    "w-fit",
  );
});

test("it should align pagination to the table when full is false", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      page: 1,
      columns,
      perPage: 4,
      full: false,
      pageCount: 2,
      variant: "bordered",
    },
  });

  const table = wrapper.find("table");
  const pagination = wrapper
    .findAll("div")
    .find((node) => node.classes().includes("w-0"));

  expect(table.element.parentElement?.className).toContain("ring-1");
  expect(pagination?.classes()).toContain("min-w-full");
  expect(pagination?.element.parentElement?.contains(table.element)).toBe(true);
  expect(pagination?.element.parentElement?.className).toContain("w-fit");
});

test("it should stick header cells when stickyHeader is set", () => {
  const wrapper = mountDataTable({
    props: { rows, columns, stickyHeader: true },
  });

  expect(wrapper.find("th").classes()).toContain("sticky");
  expect(wrapper.find("th").classes()).toContain("bg-dark-100");
  expect(wrapper.find("th").classes()).not.toContain("overflow-hidden");
  expect((wrapper.find("th").element as HTMLElement).style.top).toBe("0px");
  expect(wrapper.find("table").classes()).toContain("border-separate");
  expect(wrapper.find("table").element.parentElement?.className).not.toContain(
    "overflow-x-auto",
  );
});

test("it should box sticky header overflow on the table wrapper", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      stickyHeader: "boxed",
      classes: { wrapper: "max-h-96" },
    },
  });

  expect(wrapper.find("th").classes()).toContain("sticky");
  expect(wrapper.find("table").element.parentElement?.className).toContain(
    "overflow-auto",
  );
  expect(wrapper.find("table").element.parentElement?.className).toContain(
    "max-h-96",
  );
});

test("it should box sticky header overflow from classes.root", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      stickyHeader: "boxed",
      classes: { root: "max-h-96" },
    },
  });

  expect(wrapper.find("th").classes()).toContain("sticky");
  expect(wrapper.find("table").element.parentElement?.className).toContain(
    "overflow-auto",
  );
  expect(wrapper.find("table").element.parentElement?.className).toContain(
    "max-h-96",
  );
});

test("it should pin built-in pagination to the end", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      page: 1,
      columns,
      pageCount: 2,
    },
  });

  expect(wrapper.find(".py-3.justify-end").exists()).toBe(true);
  expect(wrapper.find(".py-3.justify-between").exists()).toBe(false);
});

test("it should spread per-page and pagination across the footer", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      page: 1,
      columns,
      perPage: 10,
      pageCount: 2,
    },
  });

  expect(wrapper.find(".py-3.justify-end").exists()).toBe(false);
  expect(wrapper.find('.py-3[class*="@lg/footer:"]').classes()).toContain(
    "@lg/footer:justify-between",
  );
});

test("it should render the responsive footer layout during SSR", async () => {
  const props = { rows, page: 1, columns, perPage: 10, pageCount: 2 };
  const html = await renderToString(createSSRApp(DataTable, props));
  const ssrFooter = new DOMParser()
    .parseFromString(html, "text/html")
    .querySelector('.py-3[class*="@lg/footer:"]');

  expect(ssrFooter?.classList).toContain("@lg/footer:flex-row");
  expect(ssrFooter?.parentElement?.classList).toContain("@container/footer");
  expect(ssrFooter?.className).toBe(
    mountDataTable({ props }).find('.py-3[class*="@lg/footer:"]').element
      .className,
  );
});

test("it should sort rows when sorting is controlled", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      sorting: { id: "role", desc: true },
    },
  });

  const bodyRows = wrapper.findAll("tbody tr");

  expect(bodyRows[0]?.text()).toContain("Alan Turing");
  expect(bodyRows[1]?.text()).toContain("Ada Lovelace");
});

test("it should emit update:perPage from the built-in Select", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      page: 2,
      columns,
      perPage: 10,
      pageCount: 3,
    },
  });

  await wrapper.find('[role="combobox"]').trigger("click");
  await flushPromises();

  const option = Array.from(
    document.body.querySelectorAll('[role="option"]'),
  ).find((item) => item.textContent?.trim() === "25");

  option?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(wrapper.emitted("update:page")?.[0]).toEqual([1]);
  expect(wrapper.emitted("update:perPage")?.[0]).toEqual([25]);
});

test("it should show the current page in the footer status", () => {
  const wrapper = mountDataTable({
    props: { rows, page: 2, columns, pageCount: 3 },
  });

  expect(wrapper.text()).toContain("Page 2 of 3");
  expect(
    wrapper.find("button[aria-label='Previous']").attributes("disabled"),
  ).toBeUndefined();
});
test("it should let an item slot override the column cell", () => {
  const wrapper = mountDataTable({
    slots: {
      "item.name": ({ row }: { row: User }) => `Slot ${row.name}`,
    },
    props: {
      rows,
      columns: [
        {
          id: "name",
          header: "Name",
          cell: (row: User) => `Cell ${row.name}`,
        },
      ],
    },
  });

  expect(wrapper.text()).toContain("Slot Ada Lovelace");
  expect(wrapper.text()).not.toContain("Cell Ada Lovelace");
});

test("it should let a catch-all item slot override the column cell", () => {
  const wrapper = mountDataTable({
    slots: {
      item: ({ row }: { row: User }) => `Slot ${row.name}`,
    },
    props: {
      rows,
      columns: [
        {
          id: "name",
          header: "Name",
          cell: (row: User) => `Cell ${row.name}`,
        },
      ],
    },
  });

  expect(wrapper.text()).toContain("Slot Ada Lovelace");
  expect(wrapper.text()).not.toContain("Cell Ada Lovelace");
});

test("it should keep header text from clipping truncated glyphs", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns: [
        {
          id: "tags",
          header: "Tags",
          cell: () => null,
          filters: [{ label: "A", value: "a" }],
        },
      ],
    },
  });

  const header = wrapper.findAll("span").find((node) => {
    return node.text() === "Tags";
  });

  expect(header?.classes()).toContain("truncate");
  expect(header?.classes()).toContain("leading-normal");
  expect(header?.classes()).not.toContain("leading-none");
});

test("it should size the footer text with the chrome controls", () => {
  const sm = mountDataTable({
    props: { rows, page: 1, columns, perPage: 10, pageCount: 2 },
  });

  const lg = mountDataTable({
    props: { rows, page: 1, columns, size: "lg", perPage: 10, pageCount: 2 },
  });

  const status = (wrapper: typeof sm) => {
    return wrapper.findAll("span").find((span) => {
      return span.text() === "Page 1 of 2";
    });
  };

  expect(status(sm)?.classes()).toContain("text-xs");
  expect(status(lg)?.classes()).toContain("text-sm");
});

test("it should keep its selection controls out of a surrounding group", async () => {
  const props = {
    rows,
    columns,
    selection: [],
    getRowId: (row: User) => row.id,
  };

  const radioGroup = mount(RadioGroup, {
    props: { modelValue: "a" },
    slots: {
      default: () => h(DataTable, { ...props, selectionMode: "single" }),
    },
  });

  await radioGroup.find('input[type="radio"]').setValue();

  expect(radioGroup.emitted("update:modelValue")).toBeUndefined();

  const checkboxGroup = mount(CheckboxGroup, {
    props: { error: true, readonly: true },
    slots: { default: () => h(DataTable, props) },
  });
  const selectAll = checkboxGroup.find('input[type="checkbox"]');

  expect(selectAll.attributes("readonly")).toBeUndefined();
  expect(selectAll.attributes("aria-invalid")).toBeUndefined();
});

test("it should replace the per-page Select defaults from customProps", () => {
  const perPage = { size: "lg", clearable: true, "aria-label": "Page size" };

  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      perPage: 10,
      "onUpdate:perPage": () => undefined,
      customProps: { perPage: perPage as object },
    },
  });

  const select = wrapper.getComponent(Select);

  expect(select.props("size")).toBe("lg");
  expect(select.props("overlay")).toBe("menu");
  expect(select.props("clearable")).toBe(true);
  expect(select.find('[aria-label="Page size"]').exists()).toBe(true);
});

test("it should apply the cursor pagination size from customProps", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      cursor: "b",
      nextCursor: "c",
      customProps: { cursorPagination: { size: "lg" } },
    },
  });

  expect(wrapper.getComponent(Pagination).props("size")).toBe("lg");
});

const manyRows: User[] = Array.from({ length: 5 }, (_, index) => {
  return { role: "Engineer", id: String(index + 1), name: `User ${index + 1}` };
});

function findButton(label: RegExp | string) {
  return Array.from(document.body.querySelectorAll("button")).find((item) => {
    const text = item.textContent?.replace(/\s+/g, " ").trim() ?? "";

    return isString(label) ? text === label : label.test(text);
  });
}

function findMenuItem(label: string) {
  return Array.from(document.body.querySelectorAll('[role="menuitem"]')).find(
    (item) => {
      return item.textContent?.trim() === label;
    },
  ) as undefined | HTMLElement;
}

test("it should filter rows without a filters binding", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: { rows, columns: filterColumns },
  });

  await wrapper.get('[aria-label="Filter column"]').trigger("click");
  await flushPromises();

  findOverlayCheckbox("Engineer")?.click();
  await flushPromises();
  clickOverlayButton("OK");
  await flushPromises();

  expect(wrapper.text()).toContain("Ada Lovelace");
  expect(wrapper.text()).not.toContain("Alan Turing");
});

test("it should keep the selection with only update:selection", async () => {
  const onSelection = vi.fn();
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      getRowId: (row: User) => row.id,
      "onUpdate:selection": onSelection,
    },
  });

  const checkbox = wrapper.findAll('input[aria-label="Select row"]')[0]!;

  await checkbox.setValue(true);

  expect(onSelection).toHaveBeenCalledWith(["1"]);
  expect((checkbox.element as HTMLInputElement).checked).toBe(true);
});

test("it should count the selection summary against every row while searching", async () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns,
      showSearch: true,
      selection: ["1", "2"],
      getRowId: (row: User) => row.id,
    },
  });

  await wrapper.get('input[aria-label="Search"]').setValue("Ada");

  expect(wrapper.text()).toContain("2 of 2 row(s) selected.");
});

test("it should run an action with the state of the table", async () => {
  const onSelect = vi.fn();
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns,
      selection: ["1"],
      getRowId: (row: User) => row.id,
      actions: [{ title: "Exports", items: [{ onSelect, label: "Export" }] }],
    },
  });

  findButton(/^Actions/)?.click();
  await flushPromises();

  expect(document.body.textContent).toContain("Exports");
  expect(document.body.querySelector('[role="menu"]')).not.toBeNull();

  findMenuItem("Export")?.click();
  await flushPromises();

  expect(document.body.querySelector('[role="menu"]')).toBeNull();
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
  expect(wrapper.exists()).toBe(true);
});

test("it should clear the selection from the action context", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns,
      selection: ["1"],
      getRowId: (row: User) => row.id,
      actions: [
        {
          items: [
            {
              label: "Block",
              needsSelection: true,
              onSelect: (context) => context.clearSelection(),
            },
          ],
        },
      ],
    },
  });

  findButton(/^Actions/)?.click();
  await flushPromises();
  findMenuItem("Block")?.click();
  await flushPromises();

  expect(wrapper.emitted("update:selection")?.[0]).toEqual([[]]);
});

test("it should disable selection actions until a row is selected", async () => {
  const onSelect = vi.fn();

  mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns,
      selection: [],
      getRowId: (row: User) => row.id,
      actions: [
        {
          items: [
            { label: "Export", onSelect: vi.fn() },
            { onSelect, label: "Block", color: "error", needsSelection: true },
          ],
        },
      ],
    },
  });

  findButton("Actions")?.click();
  await flushPromises();

  const item = findMenuItem("Block")!;

  item.click();
  await flushPromises();

  expect(onSelect).not.toHaveBeenCalled();
  expect(item.getAttribute("tabindex")).toBe("0");
  expect(item.className).toContain("text-error-600");
  expect(item.getAttribute("aria-disabled")).toBe("true");
  expect(findMenuItem("Export")?.getAttribute("aria-disabled")).toBeNull();
});

test("it should show the selected count on the actions button", () => {
  mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      columns,
      selection: ["1", "2"],
      getRowId: (row: User) => row.id,
      actions: [{ items: [{ label: "Block", needsSelection: true }] }],
    },
  });

  expect(findButton(/^Actions ?2$/)).toBeTruthy();
});

test("it should offer every filtered row once the page is selected", async () => {
  const onSelection = vi.fn();
  const wrapper = mountDataTable({
    props: {
      page: 1,
      columns,
      perPage: 2,
      rows: manyRows,
      getRowId: (row: User) => row.id,
      "onUpdate:selection": onSelection,
    },
  });

  expect(wrapper.text()).not.toContain("Select all 5 results");

  await wrapper.get('input[aria-label="Select all rows"]').setValue(true);

  expect(wrapper.get('[role="status"]').text()).toBe(
    "All 2 rows on this page are selected.",
  );

  const offer = wrapper
    .findAll("button")
    .find((button) => button.text() === "Select all 5 results");

  await offer?.trigger("click");

  expect(onSelection).toHaveBeenLastCalledWith(["1", "2", "3", "4", "5"]);
  expect(wrapper.get('[role="status"]').text()).toBe(
    "All 5 results are selected.",
  );

  const clear = wrapper
    .findAll("button")
    .find((button) => button.text() === "Clear selection");

  await clear?.trigger("click");

  expect(onSelection).toHaveBeenLastCalledWith([]);
});

test("it should select every server result through resultsSelection", async () => {
  const onSelection = vi.fn();
  const onResultsSelection = vi.fn();
  const wrapper = mountDataTable({
    props: {
      rows,
      page: 1,
      columns,
      totalCount: 40,
      getRowId: (row: User) => row.id,
      "onUpdate:selection": onSelection,
      "onUpdate:resultsSelection": onResultsSelection,
    },
  });

  await wrapper.get('input[aria-label="Select all rows"]').setValue(true);

  const offer = wrapper
    .findAll("button")
    .find((button) => button.text() === "Select all 40 results");

  await offer?.trigger("click");

  expect(onSelection).toHaveBeenLastCalledWith([]);
  expect(wrapper.text()).toContain("40 of 40 row(s) selected.");
  expect(onResultsSelection).toHaveBeenLastCalledWith({ excluded: [] });

  await wrapper.findAll('input[aria-label="Select row"]')[0]!.setValue(false);

  expect(onResultsSelection).toHaveBeenLastCalledWith({ excluded: ["1"] });
  expect(wrapper.get('[role="status"]').text()).toBe(
    "39 of 40 results selected.",
  );
});

test("it should not offer every server result without resultsSelection", async () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      page: 1,
      columns,
      selection: [],
      totalCount: 40,
      getRowId: (row: User) => row.id,
    },
  });

  await wrapper.setProps({ selection: ["1", "2"] });

  expect(wrapper.text()).not.toContain("Select all 40");
});

test("it should clear every selected result when a filter changes", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      page: 1,
      totalCount: 40,
      columns: filterColumns,
      getRowId: (row: User) => row.id,
      resultsSelection: { excluded: [] },
    },
  });

  await wrapper.get('[aria-label="Filter column"]').trigger("click");
  await flushPromises();

  findOverlayCheckbox("Engineer")?.click();
  await flushPromises();
  clickOverlayButton("OK");
  await flushPromises();

  expect(wrapper.emitted("update:resultsSelection")?.[0]).toEqual([null]);
});

test("it should keep every selected result when a filter is applied unchanged", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      page: 2,
      totalCount: 40,
      columns: filterColumns,
      getRowId: (row: User) => row.id,
      resultsSelection: { excluded: [] },
    },
  });

  await wrapper.get('[aria-label="Filter column"]').trigger("click");
  await flushPromises();

  clickOverlayButton("OK");
  await flushPromises();

  expect(wrapper.emitted("update:page")).toBeUndefined();
  expect(wrapper.emitted("update:filters")).toBeUndefined();
  expect(wrapper.emitted("update:resultsSelection")).toBeUndefined();
});

test("it should mark visible columns and dim the ones that cannot hide", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      showColumnVisibility: true,
      columns: [
        { id: "name", header: "Name", hideable: false },
        { id: "role", header: "Role" },
      ],
    },
  });

  await findColumnsButton(wrapper).trigger("click");
  await flushPromises();

  const name = findColumnItem("Name")!;
  const role = findColumnItem("Role")!;

  name.click();
  role.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
  await flushPromises();

  expect(wrapper.get("thead").text()).toBe("Name");
  expect(name.getAttribute("aria-checked")).toBe("true");
  expect(name.getAttribute("aria-disabled")).toBe("true");
  expect(role.getAttribute("aria-checked")).toBe("false");
  expect(document.body.textContent).toContain("Toggle columns");
});

test("it should end the toolbar with the search", () => {
  const wrapper = mountDataTable({
    slots: {
      toolbarActions: () => h("button", { type: "button" }, "Print"),
    },
    props: {
      rows,
      columns,
      showSearch: true,
      showColumnVisibility: true,
      actions: [{ items: [{ label: "Export" }] }],
    },
  });

  const order = wrapper
    .findAll('input[aria-label="Search"], button')
    .map((element) => {
      return element.attributes("aria-label") ?? element.text();
    })
    .slice(0, 4);

  expect(order).toEqual(["Columns", "Actions", "Print", "Search"]);
  expect(findColumnsButton(wrapper).find(".sr-only").exists()).toBe(true);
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

function findRemoveButton(column: string) {
  return document.body.querySelector<HTMLElement>(
    `[aria-label="Remove ${column} filter"]`,
  );
}

test("it should emit update:columnRanges when a number range is applied", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows: orders,
      columnRanges: {},
      columns: orderColumns.slice(0, 3),
    },
  });

  await wrapper.findAll('[aria-label="Filter column"]')[1].trigger("click");
  await flushPromises();

  const from = Array.from(document.body.querySelectorAll("label"))
    .find((label) => label.textContent?.trim() === "From")
    ?.closest("div")
    ?.parentElement?.querySelector("input");

  await new DOMWrapper(from as HTMLInputElement).setValue("100");
  clickOverlayButton("OK");
  await flushPromises();

  expect(wrapper.emitted("update:columnRanges")?.[0]).toEqual([
    { total: { from: 100 } },
  ]);
});

test("it should show From and To date fields for a date range", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: { rows: orders, columns: orderColumns.slice(3) },
  });

  await wrapper.get('[aria-label="Filter column"]').trigger("click");
  await flushPromises();

  expect(document.body.textContent).toContain("To");
  expect(document.body.textContent).toContain("From");
});

test("it should hide rows outside a client range", async () => {
  const wrapper = mountDataTable({
    props: {
      rows: orders,
      columns: orderColumns,
      columnRanges: { total: { from: 100 } },
    },
  });

  expect(wrapper.findAll("tbody tr")).toHaveLength(1);
  expect(wrapper.find("tbody").text()).toContain("150");

  await wrapper.setProps({
    columnRanges: { createdAt: { to: new Date(2026, 2, 31) } },
  });

  expect(wrapper.findAll("tbody tr")).toHaveLength(2);
});

test("it should show one chip per filtered column", () => {
  const wrapper = mountDataTable({
    props: {
      rows: orders,
      columns: orderColumns,
      showActiveFilters: true,
      filters: { role: ["eng", "ops"] },
      columnRanges: { total: { to: 200, from: 100 } },
    },
  });

  const group = wrapper.get('[role="group"][aria-label="Active filters"]');

  expect(group.text()).toContain("Clear filters");
  expect(group.text()).toContain("Total: 100 – 200");
  expect(group.text()).toContain("Role: Engineer, Ops");
});

test("it should not show the active filters row without a filter", () => {
  const wrapper = mountDataTable({
    props: { rows: orders, columns: orderColumns, showActiveFilters: true },
  });

  expect(wrapper.find('[aria-label="Active filters"]').exists()).toBe(false);
});

test("it should remove a chip and move the focus to the next one", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows: orders,
      columns: orderColumns,
      showActiveFilters: true,
      filters: { role: ["eng"] },
      columnRanges: { total: { from: 100 } },
      "onUpdate:filters": (filters: Record<string, string[]>) => {
        void wrapper.setProps({ filters });
      },
    },
  });

  findRemoveButton("Role")?.click();
  await flushPromises();

  expect(wrapper.text()).not.toContain("Role:");
  expect(document.activeElement).toBe(findRemoveButton("Total"));
});

test("it should clear every filter and focus the search field", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows: orders,
      showSearch: true,
      columns: orderColumns,
      showActiveFilters: true,
      filters: { role: ["eng"] },
      "onUpdate:filters": (filters: Record<string, string[]>) => {
        void wrapper.setProps({ filters });
      },
    },
  });

  clickOverlayButton("Clear filters");
  await flushPromises();

  const search = wrapper.get('input[aria-label="Search"]').element;

  expect(document.activeElement).toBe(search);
  expect(wrapper.emitted("update:columnRanges")).toBeUndefined();
  expect(wrapper.find('[aria-label="Active filters"]').exists()).toBe(false);
});

test("it should pass the column ranges to the action context", async () => {
  const onSelect = vi.fn();

  mountDataTable({
    attachTo: document.body,
    props: {
      rows: orders,
      columns: orderColumns,
      columnRanges: { total: { from: 100 } },
      actions: [{ items: [{ onSelect, label: "Export" }] }],
    },
  });

  findButton(/^Actions/)?.click();
  await flushPromises();
  findMenuItem("Export")?.click();

  expect(onSelect.mock.calls[0][0].columnRanges).toEqual({
    total: { from: 100 },
  });
});

const sizedColumns: DataTableColumn<User>[] = [
  { id: "name", width: 200, header: "Name" },
  { id: "role", header: "Role", resizable: false },
];

function findResizeHandle(label: string) {
  return document.body.querySelector<HTMLElement>(
    `[role="separator"][aria-label="${label}"]`,
  );
}

function findMoveHandle(label: string) {
  return document.body.querySelector<HTMLElement>(
    `button[aria-label="${label}"]`,
  );
}

function dispatchKey(target: null | HTMLElement, key: string) {
  target?.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
}

test("it should render a resize handle on each resizable header", () => {
  mountDataTable({
    attachTo: document.body,
    props: { rows, resizable: true, columns: sizedColumns },
  });

  const handle = findResizeHandle("Resize Name");

  expect(findResizeHandle("Resize Role")).toBeNull();
  expect(handle?.getAttribute("aria-valuemin")).toBe("64");
  expect(handle?.getAttribute("aria-valuenow")).toBe("200");
  expect(handle?.getAttribute("aria-orientation")).toBe("vertical");
});

test("it should resize a column from the keyboard and reset it with Enter", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      resizable: true,
      columns: sizedColumns,
      columnWidths: { role: 120 },
    },
  });

  dispatchKey(findResizeHandle("Resize Name"), "ArrowRight");
  await wrapper.setProps({ columnWidths: { name: 216, role: 120 } });
  dispatchKey(findResizeHandle("Resize Name"), "Enter");

  expect(wrapper.emitted("update:columnWidths")).toEqual([
    [{ name: 216, role: 120 }],
    [{ role: 120 }],
  ]);
});

test("it should report the width once a drag ends", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: { rows, resizable: true, columns: sizedColumns },
  });

  const handle = findResizeHandle("Resize Name");

  handle?.dispatchEvent(
    new PointerEvent("pointerdown", { button: 0, clientX: 100 }),
  );
  window.dispatchEvent(new PointerEvent("pointermove", { clientX: 150 }));

  expect(handle?.closest("th")?.style.width).toBe("250px");
  expect(wrapper.emitted("update:columnWidths")).toBeUndefined();

  window.dispatchEvent(new PointerEvent("pointerup"));

  expect(wrapper.emitted("update:columnWidths")).toEqual([[{ name: 250 }]]);
});

test("it should keep a resized width without a columnWidths binding", async () => {
  mountDataTable({
    attachTo: document.body,
    props: { rows, resizable: true, columns: sizedColumns },
  });

  dispatchKey(findResizeHandle("Resize Name"), "ArrowLeft");
  await flushPromises();

  const header = findResizeHandle("Resize Name")?.closest("th");

  expect(header?.style.width).toBe("184px");
});

test("it should order the columns by columnOrder", () => {
  const wrapper = mountDataTable({
    props: { rows, columns, columnOrder: ["role", "name"] },
  });

  const headers = wrapper.findAll("th").map((header) => {
    return header.text();
  });

  expect(headers).toEqual(["Role", "Name"]);
});

test("it should move a column from the keyboard in the Columns panel", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: { rows, columns, reorderable: true },
  });

  await findColumnsButton(wrapper).trigger("click");
  await flushPromises();

  dispatchKey(findMoveHandle("Move Role"), "ArrowUp");
  await flushPromises();

  const status = document.body.querySelector('[role="status"]');

  expect(status?.textContent?.trim()).toBe("Role moved to position 1 of 2.");
  expect(wrapper.emitted("update:columnOrder")).toEqual([[["role", "name"]]]);
});

test("it should keep a column inside its pinned group", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      reorderable: true,
      columns: [
        { id: "name", header: "Name", sticky: "start" },
        { id: "role", header: "Role" },
      ],
    },
  });

  await findColumnsButton(wrapper).trigger("click");
  await flushPromises();

  dispatchKey(findMoveHandle("Move Role"), "ArrowUp");

  expect(wrapper.emitted("update:columnOrder")).toEqual([[["name", "role"]]]);
});

test("it should keep the order as a draft until OK when the panel has a footer", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: { rows, columns, reorderable: true, columnsShowFooter: true },
  });

  await findColumnsButton(wrapper).trigger("click");
  await flushPromises();

  dispatchKey(findMoveHandle("Move Name"), "ArrowDown");
  await flushPromises();

  expect(wrapper.emitted("update:columnOrder")).toBeUndefined();

  clickOverlayButton("OK");

  expect(wrapper.emitted("update:columnOrder")).toEqual([[["role", "name"]]]);
});

test("it should give the pinned columns their offset in px", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns: [
        { id: "name", width: 160, header: "Name", sticky: "start" },
        { id: "role", width: 120, header: "Role", sticky: "start" },
      ],
    },
  });

  const roleHeader = wrapper.findAll("th")[1]?.element as HTMLElement;

  expect(roleHeader.style.left).toBe("160px");
});

test("it should not render a resize handle on the last column", () => {
  mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      resizable: true,
      columns: [
        { id: "name", header: "Name" },
        { id: "role", header: "Role" },
      ],
    },
  });

  expect(findResizeHandle("Resize Role")).toBeNull();
  expect(findResizeHandle("Resize Name")).not.toBeNull();
});

test("it should cut plain text in a column with a width, not custom content", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns: [
        { width: 72, id: "name", header: "Name" },
        {
          width: 72,
          id: "role",
          header: "Role",
          cell: (row: User) => h("b", row.role),
        },
      ],
    },
  });

  expect(wrapper.get("tbody b").element.parentElement?.tagName).toBe("TD");
  expect(wrapper.get("tbody td > .text-ellipsis").text()).toBe("Ada Lovelace");
});

test("it should keep room for the columns without a width in a fixed layout", () => {
  const wrapper = mountDataTable({
    props: {
      rows,
      columns: [
        { id: "name", header: "Name" },
        { width: 280, id: "role", header: "Role", ellipsis: true },
      ],
    },
  });

  expect(
    wrapper
      .get("table")
      .element.style.getPropertyValue("--bridge-data-table-min-width"),
  ).toBe("400px");
});

test("it should keep a pinned column in its place without an order", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows,
      showColumnVisibility: true,
      columns: [
        { id: "id", header: "Id" },
        { id: "name", header: "Name", sticky: "start" },
        { id: "role", header: "Role" },
      ],
    },
  });

  const headers = wrapper.findAll("th").map((header) => {
    return header.text();
  });

  await findColumnsButton(wrapper).trigger("click");
  await flushPromises();

  const items = Array.from(
    document.body.querySelectorAll('[role="menuitemcheckbox"]'),
  ).map((item) => {
    return item.textContent?.trim();
  });

  expect(headers).toEqual(["Id", "Name", "Role"]);
  expect(items.slice(-3)).toEqual(["Id", "Name", "Role"]);
});

test("it should filter a date range by the days of the Bridge time zone", () => {
  const mountTable = (timeZone: string) => {
    return mount(BridgeUIProvider, {
      props: { global: { timeZone } },
      slots: {
        default: () => {
          return h(DataTable, {
            columnRanges: { at: { to: new Date("2026-03-14T15:00:00Z") } },
            columns: [
              { id: "id", header: "Order" },
              { id: "at", header: "At", range: "date" },
            ],
            rows: [
              { id: "same-day", at: "2026-03-15T10:00:00Z" },
              { id: "next-day", at: "2026-03-15T15:00:00Z" },
            ],
          });
        },
      },
    });
  };

  // Midnight of March 15 in Tokyo, 3pm of March 14 in UTC.
  const tokyo = mountTable("Asia/Tokyo");
  const utc = mountTable("UTC");

  expect(tokyo.text()).toContain("same-day");
  expect(utc.text()).not.toContain("same-day");
  expect(tokyo.text()).not.toContain("next-day");

  utc.unmount();
  tokyo.unmount();
});

test("it should show a timestamp in the date fields of the filter", async () => {
  const wrapper = mountDataTable({
    attachTo: document.body,
    props: {
      rows: orders,
      columns: orderColumns.slice(3),
      columnRanges: { createdAt: { from: new Date(2026, 2, 15).getTime() } },
    },
  });

  await wrapper.get('[aria-label="Filter column"]').trigger("click");
  await flushPromises();

  const values = Array.from(document.body.querySelectorAll("input")).map(
    (input) => {
      return input.value;
    },
  );

  expect(values.join()).toContain("2026");
});

test("it should not measure the headers of a table in an expanded row", async () => {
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

  const wrapper = mountDataTable({
    attachTo: document.body,
    slots: {
      expanded: () => {
        return h("div", { "data-nested": "" }, [
          h(DataTable, { rows, columns }),
        ]);
      },
    },
    props: {
      expanded: ["1"],
      rows: rows.slice(0, 1),
      columns: [
        { id: "name", header: "Name", sticky: "start" },
        { id: "role", header: "Role", sticky: "start" },
      ],
    },
  });

  await flushPromises();
  callbacks.forEach((callback) => callback());
  await flushPromises();

  const role = wrapper.get<HTMLElement>('th[data-column-id="role"]');

  expect(role.element.style.left).toBe("600px");

  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("it should scroll a virtual table inside the wrapper", async () => {
  const wrapper = mountDataTable({
    props: {
      columns,
      virtual: true,
      classes: { wrapper: "max-h-96" },
      rows: Array.from({ length: 1000 }, (_, index) => {
        return { id: `${index}`, role: "Engineer", name: `User ${index}` };
      }),
    },
  });

  await vi.waitFor(async () => {
    await flushPromises();
    expect(wrapper.find("tbody [aria-hidden]").exists()).toBe(true);
  });

  const table = wrapper.get("table");
  const area = table.element.parentElement!;

  expect(area.className).toContain("max-h-96");
  expect(table.classes()).toContain("table-fixed");
  expect(area.className).toContain("overflow-auto");
  expect(area.className).not.toContain("max-h-[32rem]");
  expect(table.attributes("aria-rowcount")).toBe("1001");
  expect(wrapper.findAll("tbody [data-index]").length).toBeLessThan(60);
});

test("it should keep the aria-rowcount of customProps", () => {
  const wrapper = mountDataTable({
    props: {
      columns,
      customProps: { table: { "aria-rowcount": 500 } },
      rows: [{ id: "1", name: "Ada", role: "Engineer" }],
    },
  });

  expect(wrapper.get("table").attributes("aria-rowcount")).toBe("500");
});

test("it should update the cells when a column reads reactive state", async () => {
  const currency = ref("USD");

  const wrapper = mountDataTable({
    props: {
      rows: [{ id: "1", name: "Ada", role: "Engineer" }],
      columns: [
        {
          id: "name",
          header: "Name",
          cell: (row: { name: string }) => `${row.name} ${currency.value}`,
        },
      ],
    },
  });

  expect(wrapper.get("tbody td").text()).toBe("Ada USD");

  currency.value = "EUR";
  await flushPromises();

  expect(wrapper.get("tbody td").text()).toBe("Ada EUR");
});
