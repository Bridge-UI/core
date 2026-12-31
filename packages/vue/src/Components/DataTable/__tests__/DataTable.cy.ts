// ** External Imports
import { defineComponent, h, KeepAlive, ref } from "vue";

// ** Local Imports
import { DataTable } from "@/Components/DataTable";
import type { DataTableColumn } from "@/Components/DataTable/dataTable.types";

type User = { id: string; name: string };

const columns: DataTableColumn<User>[] = [
  { id: "name", header: "Name", cell: (row) => row.name },
];

test("it should render a data table in the browser", () => {
  cy.mount(DataTable, {
    props: {
      columns,
      rows: [{ id: "1", name: "Ada Lovelace" }],
    },
  });

  cy.contains("Name").should("be.visible");
  cy.get("table").should("be.visible");
  cy.contains("Ada Lovelace").should("be.visible");
});

test("it should render the default empty state", () => {
  cy.mount(DataTable, {
    props: {
      columns,
      rows: [],
    },
  });

  cy.get("svg").should("be.visible");
  cy.contains("No data").should("be.visible");
});

test("it should render the bordered variant", () => {
  cy.mount(DataTable, {
    props: {
      columns,
      variant: "bordered",
      rows: [{ id: "1", name: "Ada" }],
    },
  });

  cy.get("table").parent().should("have.class", "ring-1");
});

test("it should render radios in single selection mode", () => {
  cy.mount(DataTable, {
    props: {
      columns,
      selection: [],
      selectionMode: "single",
      getRowId: (row: User) => row.id,
      rows: [{ id: "1", name: "Ada Lovelace" }],
    },
  });

  cy.get('input[type="radio"][aria-label="Select row"]').should("be.visible");
});

test("it should render the columns toolbar control", () => {
  cy.mount(DataTable, {
    props: {
      columns,
      showColumnVisibility: true,
      rows: [{ id: "1", name: "Ada Lovelace" }],
    },
  });

  cy.contains("button", "Columns").should("be.visible");
});

test("it should show the toolbar search field", () => {
  cy.mount(DataTable, {
    props: {
      columns,
      showSearch: true,
      rows: [{ id: "1", name: "Ada Lovelace" }],
    },
  });

  cy.get('input[aria-label="Search"]').should("be.visible");
});

test("it should mark the current page in the footer status", () => {
  cy.mount(DataTable, {
    props: {
      page: 2,
      columns,
      pageCount: 3,
      rows: [{ id: "1", name: "Ada Lovelace" }],
    },
  });

  cy.contains("Page 2 of 3").should("be.visible");
});

test("it should set aria-sort on a sorted column", () => {
  cy.mount(DataTable, {
    props: {
      sorting: { id: "name", desc: true },
      rows: [{ id: "1", name: "Ada Lovelace" }],
      columns: [
        { id: "name", header: "Name", sortable: true, cell: (row) => row.name },
      ],
    },
  });

  cy.get("th[aria-sort='descending']").should("be.visible");
  cy.get('button[aria-label="Cancel sorting"]').should("be.visible");
});

test("it should shrink-wrap when full is false", () => {
  cy.mount(DataTable, {
    props: {
      columns,
      full: false,
      variant: "bordered",
      rows: [{ id: "1", name: "Ada Lovelace" }],
    },
  });

  cy.get("table").parent().should("have.class", "ring-1");
  cy.get("table").parent().parent().should("have.class", "w-fit");
});

test("it should stack per-page and pagination when they overflow", () => {
  cy.mount(DataTable, {
    attrs: { style: "width: 220px" },
    props: {
      page: 1,
      columns,
      perPage: 10,
      pageCount: 8,
      rows: [{ id: "1", name: "Ada Lovelace" }],
    },
  });

  cy.contains("Rows per page")
    .closest(".py-3")
    .should("have.css", "flex-direction", "column")
    .and("have.css", "justify-content", "center");
});

test("it should keep per-page and pagination inline when they fit", () => {
  cy.mount(DataTable, {
    attrs: { style: "width: 960px" },
    props: {
      page: 1,
      columns,
      perPage: 10,
      pageCount: 8,
      rows: [{ id: "1", name: "Ada Lovelace" }],
    },
  });

  cy.contains("Rows per page")
    .closest(".py-3")
    .should("have.css", "flex-direction", "row")
    .and("have.css", "justify-content", "space-between");
});

test("it should keep two clusters inline below the three-cluster breakpoint", () => {
  cy.mount(DataTable, {
    attrs: { style: "width: 560px" },
    props: {
      page: 1,
      columns,
      perPage: 10,
      pageCount: 100,
      totalCount: 1000,
      rows: [{ id: "1", name: "Ada Lovelace" }],
    },
  });

  cy.contains("Rows per page")
    .closest(".py-3")
    .should("have.css", "flex-direction", "row")
    .and("have.css", "justify-content", "space-between");
});

test("it should fit selection, per-page and pagination on one row at the breakpoint", () => {
  cy.mount(DataTable, {
    attrs: { style: "width: 780px" },
    props: {
      page: 1,
      columns,
      perPage: 10,
      pageCount: 100,
      totalCount: 1000,
      selection: ["1"],
      rows: [{ id: "1", name: "Ada Lovelace" }],
    },
  });

  cy.contains("Rows per page")
    .closest(".py-3")
    .should("have.css", "flex-direction", "row")
    .then(($footer) => {
      const centers = [...$footer.children()].map((child) => {
        return Math.round(child.offsetTop + child.offsetHeight / 2);
      });

      expect(new Set(centers).size).to.eq(1);
    });
});

test("it should keep header text from clipping truncated glyphs", () => {
  cy.mount(DataTable, {
    props: {
      rows: [{ id: "1", name: "Ada Lovelace" }],
      columns: [
        {
          id: "tags",
          header: "Tags",
          cell: (row: User) => row.name,
          filters: [{ label: "A", value: "a" }],
        },
      ],
    },
  });

  cy.contains("Tags")
    .should("have.class", "leading-normal")
    .and("not.have.class", "leading-none")
    .then(($el) => {
      const styles = getComputedStyle($el[0]);

      expect(Number.parseFloat(styles.lineHeight)).to.be.greaterThan(
        Number.parseFloat(styles.fontSize),
      );
    });
});

test("it should render a cursor pager instead of the page status", () => {
  cy.mount(DataTable, {
    props: {
      columns,
      cursor: "b",
      perPage: 10,
      prevCursor: "a",
      nextCursor: null,
      rows: [{ id: "1", name: "Ada Lovelace" }],
      "onUpdate:cursor": cy.stub().as("onUpdateCursor"),
    },
  });

  cy.contains(/Page \d+ of/).should("not.exist");
  cy.get("[role='combobox']").should("be.visible");
  cy.get("button[aria-label='Next']").should("be.disabled");
  cy.get("button[aria-label='Previous']").should("be.enabled").click();
  cy.get("@onUpdateCursor").should("have.been.calledOnceWith", "a");
});

test("it should run the actions menu from the keyboard", () => {
  const onExport = cy.stub().as("export");
  const onBlock = cy.stub().as("block");

  cy.mount(DataTable, {
    props: {
      columns,
      selection: [],
      getRowId: (row: User) => row.id,
      rows: [{ id: "1", name: "Ada Lovelace" }],
      actions: [
        {
          title: "Bulk actions",
          items: [
            { label: "Block", onSelect: onBlock, needsSelection: true },
            { label: "Export", onSelect: onExport },
          ],
        },
      ],
    },
  });

  cy.contains("button", "Actions").click();
  cy.get('[role="menu"]').should("be.visible");
  cy.focused().should("have.text", "Block");

  cy.focused().type("{enter}");
  cy.get("@block").should("not.have.been.called");

  cy.focused().type("{downArrow}");
  cy.focused().should("have.text", "Export");
  cy.focused().type("{enter}");

  cy.get('[role="menu"]').should("not.exist");
  cy.get("@export").should("have.been.calledOnce");
  cy.focused().should("contain.text", "Actions");

  cy.focused().type("{downArrow}");
  cy.get('[role="menu"]').should("be.visible");
  cy.focused().type("{esc}");
  cy.get('[role="menu"]').should("not.exist");
  cy.focused().should("contain.text", "Actions");
});

test("it should show toolbar labels when wide and only icons when narrow", () => {
  cy.mount(() => {
    return h("div", { style: "width: 360px", "data-testid": "frame" }, [
      h(DataTable, {
        columns,
        showSearch: true,
        showColumnVisibility: true,
        rows: [{ id: "1", name: "Ada Lovelace" }],
        actions: [{ items: [{ label: "Export" }] }],
      }),
    ]);
  });

  cy.contains("button", "Columns").find(".sr-only").should("exist");
  cy.contains("button", "Columns").invoke("outerWidth").should("be.lt", 48);
  cy.contains("button", "Columns").focus();
  cy.get('[role="tooltip"]').should("contain.text", "Columns");

  cy.get('[data-testid="frame"]').invoke("css", "width", "900px");

  cy.contains("button", "Columns").invoke("outerWidth").should("be.gt", 64);
  cy.contains("button", "Actions").should("be.visible");
  cy.contains("span", "Columns").should("have.css", "position", "static");
});

test("it should toggle a column from the keyboard", () => {
  cy.mount(DataTable, {
    props: {
      showColumnVisibility: true,
      rows: [{ id: "1", role: "Engineer", name: "Ada Lovelace" }],
      columns: [
        { id: "name", header: "Name" },
        { id: "role", header: "Role" },
      ],
    },
  });

  cy.contains("button", "Columns").click();
  cy.contains("Toggle columns").should("be.visible");
  cy.get('[role="menuitemcheckbox"]').first().focus();
  cy.focused().type("{downArrow}");
  cy.focused().should("contain.text", "Role").type(" ");

  cy.get("thead").should("not.contain.text", "Role");
});

type Order = { createdAt: Date; id: string; total: number };

const orders: Order[] = [
  { id: "A-1", total: 50, createdAt: new Date(2026, 1, 10) },
  { id: "A-2", total: 150, createdAt: new Date(2026, 2, 20) },
];

const orderColumns: DataTableColumn<Order>[] = [
  { id: "id", header: "Order" },
  { id: "total", header: "Total", range: "number" },
  {
    range: "date",
    id: "createdAt",
    header: "Created at",
    cell: (row) => row.createdAt.toDateString(),
  },
];

test("it should apply a number range and remove it by its chip", () => {
  cy.mount(DataTable, {
    props: {
      rows: orders,
      showSearch: true,
      columns: orderColumns,
      showActiveFilters: true,
    },
  });

  cy.get('[aria-label="Filter column"]').first().click();
  cy.get('input[type="number"]').first().type("100");
  cy.contains("button", "OK").click();

  cy.get("tbody tr").should("have.length", 1);
  cy.contains("Total: from 100").should("be.visible");

  cy.get('[aria-label="Remove Total filter"]').click();

  cy.get("tbody tr").should("have.length", 2);
  cy.focused().should("have.attr", "aria-label", "Search");
});

test("it should pick a date inside the filter menu", () => {
  cy.mount(DataTable, {
    props: { rows: orders, columns: orderColumns, showActiveFilters: true },
  });

  cy.get('[aria-label="Filter column"]').last().click();
  cy.contains("label", "From")
    .invoke("attr", "for")
    .then((id) => {
      cy.get(`[id="${id}"]`).click();
    });
  cy.contains("button", /^15$/).click();

  cy.contains("button", "OK").should("be.visible").click();

  cy.contains("Created at: from").should("be.visible");
});

type Member = { id: string; name: string; role: string; team: string };

const pinnedColumns: DataTableColumn<Member>[] = [
  { id: "name", width: 160, header: "Name", sticky: "start" },
  { id: "role", width: 160, header: "Role", sticky: "start" },
  { id: "team", header: "Team" },
];

const teamRows: Member[] = [
  { id: "1", name: "Ada", team: "Core", role: "Engineer" },
];

const teamColumns: DataTableColumn<Member>[] = [
  { id: "name", header: "Name" },
  { id: "role", header: "Role" },
];

test("it should resize a pinned column and move the next offset", () => {
  cy.mount(DataTable, {
    props: { rows: teamRows, resizable: true, columns: pinnedColumns },
  });

  cy.get('[aria-label="Resize Name"]').then(($handle) => {
    const rect = $handle[0].getBoundingClientRect();

    cy.wrap($handle).trigger("pointerdown", { button: 0, clientX: rect.x });
    cy.window().trigger("pointermove", { clientX: rect.x + 80 });
    cy.window().trigger("pointerup");
  });

  cy.get('th[data-column-id="name"]').invoke("outerWidth").should("eq", 240);
  cy.get('th[data-column-id="role"]').should("have.css", "left", "240px");
});

test("it should reorder the columns by dragging in the Columns panel", () => {
  cy.mount(DataTable, {
    props: { rows: teamRows, reorderable: true, columns: teamColumns },
  });

  cy.contains("button", "Columns").click();
  cy.get('li[data-column-id="role"]').then(($row) => {
    const rect = $row[0].getBoundingClientRect();

    cy.get('[aria-label="Move Name"]').trigger("pointerdown", { button: 0 });
    cy.window().trigger("pointermove", { clientY: rect.bottom + 4 });
    cy.window().trigger("pointerup");
  });

  cy.get("th").first().should("have.text", "Role");
  cy.get("th").last().should("have.text", "Name");
});

test("it should reorder the columns from the keyboard and keep the focus", () => {
  cy.mount(DataTable, {
    props: { rows: teamRows, reorderable: true, columns: teamColumns },
  });

  cy.contains("button", "Columns").click();
  cy.get('[aria-label="Move Role"]').focus().trigger("keydown", {
    key: "ArrowUp",
  });

  cy.get("th").first().should("have.text", "Role");
  cy.focused().should("have.attr", "aria-label", "Move Role");
});
const virtualRows: User[] = Array.from({ length: 5000 }, (_, index) => {
  return { id: `${index}`, name: `User ${index}` };
});

function mountVirtual(props: object = {}, slots: object = {}) {
  cy.mount(DataTable, {
    slots,
    props: {
      columns,
      virtual: true,
      rows: virtualRows,
      getRowId: (row: User) => row.id,
      classes: { wrapper: "max-h-96" },
      ...props,
    },
  });

  // Until the code of the virtual rows loads, only the first ones are there.
  cy.get("table").should(($table) => {
    expect($table[0].offsetHeight).to.be.greaterThan(100000);
  });
}

function getVirtualArea() {
  return cy.get("table").parent();
}

test("it should render only the rows near the visible area when virtual", () => {
  mountVirtual();

  cy.contains("td", /^User 0$/).should("be.visible");
  cy.get("tbody [data-index]").should("have.length.lessThan", 40);
  cy.get("table").should("have.attr", "aria-rowcount", "5001");

  getVirtualArea().scrollTo("bottom");
  cy.contains("td", "User 4999").should("be.visible");
  cy.contains("tr", "User 4999").should("have.attr", "aria-rowindex", "5001");
  cy.get("tbody [data-index]").should("have.length.lessThan", 40);
});

test("it should keep the header of a virtual table in view", () => {
  mountVirtual({ stickyHeader: true });

  getVirtualArea().scrollTo(0, 50000);
  cy.contains("td", "User 0").should("not.exist");
  cy.contains("th", "Name").then(($head) => {
    getVirtualArea().then(($area) => {
      expect($head[0].getBoundingClientRect().top).to.be.closeTo(
        $area[0].getBoundingClientRect().top,
        2,
      );
    });
  });
});

test("it should keep the stripes of a virtual table while it scrolls", () => {
  mountVirtual({ striped: true });

  cy.contains("td", /^User 0$/).should("be.visible");

  [0, 333, 1111, 40000].forEach((top) => {
    getVirtualArea().scrollTo(0, top);
    cy.wait(100);
    cy.get("tbody [data-index]").should(($rows) => {
      const colors = [0, 1].map((parity) => {
        return new Set(
          [...$rows]
            .filter((row) => Number(row.dataset.index) % 2 === parity)
            .map((row) => getComputedStyle(row).backgroundColor),
        );
      });

      expect(colors[0].size).to.equal(1);
      expect(colors[1].size).to.equal(1);
      expect([...colors[0]][0]).not.to.equal([...colors[1]][0]);
    });
  });
});

test("it should keep the width of the columns of a virtual table", () => {
  mountVirtual({
    columns: [
      {
        id: "name",
        header: "Name",
        cell: (row: User) => row.name.repeat(Number(row.id) > 100 ? 4 : 1),
      },
      { id: "id", header: "Id" },
    ],
  });

  cy.contains("td", /^User 0$/).should("be.visible");
  cy.contains("th", "Name").then(($head) => {
    const { width } = $head[0].getBoundingClientRect();

    getVirtualArea().scrollTo(0, 50000);
    cy.contains("td", "User 0").should("not.exist");
    cy.contains("th", "Name").should(($current) => {
      expect($current[0].getBoundingClientRect().width).to.equal(width);
    });
  });
});

test("it should expand the rows of a virtual table", () => {
  mountVirtual(
    {},
    { expanded: ({ row }: { row: User }) => h("p", `Details of ${row.name}`) },
  );

  cy.contains("tr", /^User 2$/)
    .find("button")
    .click();
  cy.contains("Details of User 2").should("be.visible");

  getVirtualArea().scrollTo(0, 50000);
  cy.contains("Details of User 2").should("not.exist");

  getVirtualArea().scrollTo(0, 0);
  cy.contains("Details of User 2").should("be.visible");
});

test("it should keep the focus on a row that scrolls out of a virtual table", () => {
  mountVirtual({ selection: [] });

  cy.get('input[aria-label="Select row"]').first().focus();
  getVirtualArea().scrollTo(0, 50000);
  cy.contains("td", /^User 3$/).should("not.exist");
  cy.contains("tr", /^User 0$/)
    .find("input")
    .should("be.focused");
});

test("it should search over every row of a virtual table", () => {
  mountVirtual({ showSearch: true });

  getVirtualArea().scrollTo("bottom");
  cy.get('input[aria-label="Search"]').type("User 4321");
  cy.contains("td", "User 4321").should("be.visible");
  cy.get("tbody [data-index]").should("have.length", 1);
});

test("it should keep the height of a virtual table while it scrolls", () => {
  mountVirtual();

  cy.get("table").then(($table) => {
    const height = $table[0].offsetHeight;

    // Every row goes through the top of the area, right below the spacer.
    Array.from({ length: 30 }, (_, index) => index * 45).forEach((top) => {
      getVirtualArea().scrollTo(0, top);
    });

    getVirtualArea().scrollTo("bottom");
    cy.contains("td", "User 4999").should("be.visible");
    cy.get("table").should(($current) => {
      expect($current[0].offsetHeight).to.be.closeTo(height, 2);
    });
  });
});

test("it should render the visible rows of a virtual table that comes back from KeepAlive", () => {
  const shown = ref(true);
  const rows = ref(virtualRows);

  const Page = defineComponent(() => {
    return () => {
      return h(DataTable<User>, {
        columns,
        virtual: true,
        rows: rows.value,
        getRowId: (row: User) => row.id,
        classes: { wrapper: "max-h-96" },
      });
    };
  });

  cy.mount(
    defineComponent(() => {
      return () => {
        return h(KeepAlive, null, {
          default: () => (shown.value ? h(Page) : null),
        });
      };
    }),
  );

  cy.get("table").should(($table) => {
    expect($table[0].offsetHeight).to.be.greaterThan(100000);
  });
  getVirtualArea().scrollTo(0, 50000);
  cy.contains("td", /^User 0$/).should("not.exist");

  cy.then(() => {
    shown.value = false;
  });
  cy.get("table").should("not.exist");

  // The table also updates while it is out of the page.
  cy.then(() => {
    rows.value = virtualRows.slice(0, 4000);
  });
  cy.then(() => {
    shown.value = true;
  });

  cy.contains("td", /^User 0$/).should("be.visible");
  cy.get("table").should("have.attr", "aria-rowcount", "4001");
});
