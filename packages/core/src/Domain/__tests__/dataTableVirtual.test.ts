// @vitest-environment happy-dom

// ** External Imports
import { afterEach, describe, expect, test, vi } from "vitest";

// ** Local Imports
import {
  createDataTableVirtual,
  getDataTableBodyRows,
  getDataTableSpacerHeights,
} from "@/Domain/dataTableVirtual";

function createViews(count: number, expanded = false) {
  return Array.from({ length: count }, (_, index) => {
    return { expanded, id: `${index}` };
  });
}

/**
 * Table with a rendered row of 30.5px and a header of 20px.
 */
function renderTable() {
  document.body.innerHTML = `<div id="area"><table>
    <thead></thead>
    <tbody><tr data-index="0"><td><button></button></td></tr></tbody>
  </table></div>`;

  Object.defineProperty(document.querySelector("thead")!, "offsetHeight", {
    value: 20,
  });
  document.querySelector("[data-index]")!.getBoundingClientRect = () => {
    return new DOMRect(0, 0, 100, 30.5);
  };

  return document.getElementById("area")!;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("getDataTableBodyRows", () => {
  test("it should list one tr per row", () => {
    const rows = getDataTableBodyRows(createViews(2), false);

    expect(rows.map((row) => row.key)).toEqual(["row-0", "row-1"]);
  });

  test("it should list the expanded content after its row", () => {
    const rows = getDataTableBodyRows(createViews(2), true);

    expect(rows.map((row) => row.key)).toEqual([
      "row-0",
      "detail-0",
      "row-1",
      "detail-1",
    ]);
  });
});

describe("getDataTableSpacerHeights", () => {
  test("it should keep the parity of the hidden rows", () => {
    expect(getDataTableSpacerHeights({ size: 90, count: 3 })).toEqual([90]);
    expect(getDataTableSpacerHeights({ size: 60, count: 2 })).toEqual([0, 60]);
  });

  test("it should not go below zero", () => {
    expect(getDataTableSpacerHeights({ size: -5, count: 1 })).toEqual([0]);
  });
});

describe("createDataTableVirtual", () => {
  test("it should render only some rows before the table is measured", () => {
    const virtual = createDataTableVirtual({
      onChange: vi.fn(),
      getArea: () => null,
    });
    const items = virtual.getItems(
      getDataTableBodyRows(createViews(1000), false),
    );

    expect(items.length).toBeLessThan(40);
    expect(items.at(-1)?.kind).toBe("spacer");
    expect(items[0]).toMatchObject({ index: 0, kind: "row" });
  });

  test("it should assume the height of the rendered rows for the others", () => {
    const area = renderTable();
    const onChange = vi.fn();
    const virtual = createDataTableVirtual({ onChange, getArea: () => area });
    const rows = getDataTableBodyRows(createViews(1000), false);

    virtual.getItems(rows);
    virtual.sync();

    const last = virtual.getItems(rows).at(-1)!;

    expect(onChange).toHaveBeenCalledWith(false);
    expect(last.kind === "spacer" && last.size / last.count).toBe(30.5);

    virtual.destroy();
  });

  test("it should keep the row with the focus after it scrolls away", () => {
    const area = renderTable();
    const virtual = createDataTableVirtual({
      onChange: vi.fn(),
      getArea: () => area,
    });
    const rows = getDataTableBodyRows(createViews(1000), false);

    virtual.getItems(rows);
    virtual.sync();
    area.querySelector("button")!.focus();
    area.scrollTop = 15000;
    area.dispatchEvent(new Event("scroll"));

    const items = virtual.getItems(rows);

    expect(items[0]).toMatchObject({ index: 0, kind: "row" });
    expect(items[1]!.kind).toBe("spacer");

    virtual.destroy();
  });

  test("it should do nothing while the table is not in the document", () => {
    const virtual = createDataTableVirtual({
      onChange: vi.fn(),
      getArea: () => null,
    });

    expect(() => virtual.sync()).not.toThrow();
    expect(() => virtual.destroy()).not.toThrow();
  });
});
