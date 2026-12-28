// ** Local Imports
import { DataTable } from "@/Components/DataTable";
import type { DataTableColumn } from "@/Components/DataTable/dataTable.types";

type User = { id: string; name: string };

const columns: DataTableColumn<User>[] = [
  { id: "name", header: "Name", cell: (row) => row.name },
];

test("it should render a data table in the browser", () => {
  cy.mount(
    <DataTable columns={columns} rows={[{ id: "1", name: "Ada Lovelace" }]} />,
  );

  cy.contains("Name").should("be.visible");
  cy.get("table").should("be.visible");
  cy.contains("Ada Lovelace").should("be.visible");
});

test("it should render the default empty state", () => {
  cy.mount(<DataTable rows={[]} columns={columns} />);

  cy.get("svg").should("be.visible");
  cy.contains("No data").should("be.visible");
});

test("it should render the bordered variant", () => {
  cy.mount(
    <DataTable
      columns={columns}
      variant="bordered"
      rows={[{ id: "1", name: "Ada" }]}
    />,
  );

  cy.get("table").parent().should("have.class", "ring-1");
});

test("it should render radios in single selection mode", () => {
  cy.mount(
    <DataTable
      selection={[]}
      columns={columns}
      selectionMode="single"
      getRowId={(row) => row.id}
      rows={[{ id: "1", name: "Ada Lovelace" }]}
    />,
  );

  cy.get('input[type="radio"][aria-label="Select row"]').should("be.visible");
});

test("it should render the columns toolbar control", () => {
  cy.mount(
    <DataTable
      columns={columns}
      showColumnVisibility
      rows={[{ id: "1", name: "Ada Lovelace" }]}
    />,
  );

  cy.contains("button", "Columns").should("be.visible");
});

test("it should show the toolbar search field", () => {
  cy.mount(
    <DataTable
      showSearch
      columns={columns}
      rows={[{ id: "1", name: "Ada Lovelace" }]}
    />,
  );

  cy.get('input[aria-label="Search"]').should("be.visible");
});

test("it should mark the current page in the footer status", () => {
  cy.mount(
    <DataTable
      page={2}
      pageCount={3}
      columns={columns}
      rows={[{ id: "1", name: "Ada Lovelace" }]}
    />,
  );

  cy.contains("Page 2 of 3").should("be.visible");
});

test("it should set aria-sort on a sorted column", () => {
  cy.mount(
    <DataTable
      sorting={{ id: "name", desc: true }}
      rows={[{ id: "1", name: "Ada Lovelace" }]}
      columns={[
        { id: "name", header: "Name", sortable: true, cell: (row) => row.name },
      ]}
    />,
  );

  cy.get("th[aria-sort='descending']").should("be.visible");
  cy.get('button[aria-label="Cancel sorting"]').should("be.visible");
});

test("it should shrink-wrap when full is false", () => {
  cy.mount(
    <DataTable
      full={false}
      columns={columns}
      variant="bordered"
      rows={[{ id: "1", name: "Ada Lovelace" }]}
    />,
  );

  cy.get("table").parent().should("have.class", "ring-1");
  cy.get("table").parent().parent().should("have.class", "w-fit");
});

test("it should stack per-page and pagination when they overflow", () => {
  cy.mount(
    <DataTable
      page={1}
      perPage={10}
      pageCount={8}
      columns={columns}
      style={{ width: 220 }}
      rows={[{ id: "1", name: "Ada Lovelace" }]}
    />,
  );

  cy.contains("Rows per page")
    .closest(".py-3")
    .should("have.css", "flex-direction", "column")
    .and("have.css", "justify-content", "center");
});

test("it should keep per-page and pagination inline when they fit", () => {
  cy.mount(
    <DataTable
      page={1}
      perPage={10}
      pageCount={8}
      columns={columns}
      style={{ width: 960 }}
      rows={[{ id: "1", name: "Ada Lovelace" }]}
    />,
  );

  cy.contains("Rows per page")
    .closest(".py-3")
    .should("have.css", "flex-direction", "row")
    .and("have.css", "justify-content", "space-between");
});

test("it should keep two clusters inline below the three-cluster breakpoint", () => {
  cy.mount(
    <DataTable
      page={1}
      perPage={10}
      pageCount={100}
      columns={columns}
      totalCount={1000}
      style={{ width: 560 }}
      rows={[{ id: "1", name: "Ada Lovelace" }]}
    />,
  );

  cy.contains("Rows per page")
    .closest(".py-3")
    .should("have.css", "flex-direction", "row")
    .and("have.css", "justify-content", "space-between");
});

test("it should fit selection, per-page and pagination on one row at the breakpoint", () => {
  cy.mount(
    <DataTable
      page={1}
      perPage={10}
      pageCount={100}
      totalCount={1000}
      columns={columns}
      selection={["1"]}
      style={{ width: 780 }}
      rows={[{ id: "1", name: "Ada Lovelace" }]}
    />,
  );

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
  cy.mount(
    <DataTable
      rows={[{ id: "1", name: "Ada Lovelace" }]}
      columns={[
        {
          id: "tags",
          header: "Tags",
          cell: (row) => row.name,
          filters: [{ label: "A", value: "a" }],
        },
      ]}
    />,
  );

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
  cy.mount(
    <DataTable
      cursor="b"
      perPage={10}
      prevCursor="a"
      columns={columns}
      nextCursor={null}
      rows={[{ id: "1", name: "Ada Lovelace" }]}
      onCursorChange={cy.stub().as("onCursorChange")}
    />,
  );

  cy.contains(/Page \d+ of/).should("not.exist");
  cy.get("[role='combobox']").should("be.visible");
  cy.get("button[aria-label='Next']").should("be.disabled");
  cy.get("button[aria-label='Previous']").should("be.enabled").click();
  cy.get("@onCursorChange").should("have.been.calledOnceWith", "a");
});

test("it should run the actions menu from the keyboard", () => {
  const onExport = cy.stub().as("export");
  const onBlock = cy.stub().as("block");

  cy.mount(
    <DataTable
      selection={[]}
      columns={columns}
      getRowId={(row) => row.id}
      onSelectionChange={() => {}}
      rows={[{ id: "1", name: "Ada Lovelace" }]}
      actions={[
        {
          title: "Bulk actions",
          items: [
            { label: "Block", onSelect: onBlock, needsSelection: true },
            { label: "Export", onSelect: onExport },
          ],
        },
      ]}
    />,
  );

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
  cy.mount(
    <div data-testid="frame" style={{ width: 360 }}>
      <DataTable
        showSearch
        columns={columns}
        showColumnVisibility
        rows={[{ id: "1", name: "Ada Lovelace" }]}
        actions={[{ items: [{ label: "Export" }] }]}
      />
    </div>,
  );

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
  cy.mount(
    <DataTable
      showColumnVisibility
      rows={[{ id: "1", role: "Engineer", name: "Ada Lovelace" }]}
      columns={[
        { id: "name", header: "Name" },
        { id: "role", header: "Role" },
      ]}
    />,
  );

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
  cy.mount(
    <DataTable
      showSearch
      rows={orders}
      showActiveFilters
      columns={orderColumns}
    />,
  );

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
  cy.mount(
    <DataTable rows={orders} showActiveFilters columns={orderColumns} />,
  );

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
  cy.mount(<DataTable resizable rows={teamRows} columns={pinnedColumns} />);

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
  cy.mount(<DataTable reorderable rows={teamRows} columns={teamColumns} />);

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
  cy.mount(<DataTable reorderable rows={teamRows} columns={teamColumns} />);

  cy.contains("button", "Columns").click();
  cy.get('[aria-label="Move Role"]').focus().trigger("keydown", {
    key: "ArrowUp",
  });

  cy.get("th").first().should("have.text", "Role");
  cy.focused().should("have.attr", "aria-label", "Move Role");
});
