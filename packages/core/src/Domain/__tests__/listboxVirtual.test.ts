// @vitest-environment happy-dom

// ** External Imports
import { afterEach, describe, expect, test, vi } from "vitest";

// ** Local Imports
import {
  createListboxVirtual,
  getListboxOptionRowIndex,
  getListboxVirtualIndexes,
} from "@/Domain/listboxVirtual";
import { mapListboxEntriesToRows, type ListboxRow } from "@/Domain/select";

function createOptions(count: number, prefix = "o") {
  return Array.from({ length: count }, (_, index) => {
    return { label: `Option ${index}`, value: `${prefix}${index}` };
  });
}

/**
 * Two sections of 50 options: rows 0 and 51 are the titles.
 */
function createSectionRows(sticky: boolean) {
  return mapListboxEntriesToRows([
    { sticky, title: "A", type: "section", options: createOptions(50, "a") },
    { sticky, title: "B", type: "section", options: createOptions(50, "b") },
  ]);
}

function createRows(count: number): ListboxRow[] {
  return mapListboxEntriesToRows(
    createOptions(count).map((option) => ({ option, type: "option" })),
  );
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("getListboxOptionRowIndex", () => {
  test("it should count the section titles", () => {
    const rows = createSectionRows(false);

    expect(getListboxOptionRowIndex(rows, 0)).toBe(1);
    expect(getListboxOptionRowIndex(rows, 50)).toBe(52);
  });

  test("it should return -1 without a highlighted option", () => {
    expect(getListboxOptionRowIndex(createRows(3), -1)).toBe(-1);
  });
});

describe("getListboxVirtualIndexes", () => {
  const range = { count: 102, overscan: 1, endIndex: 62, startIndex: 60 };

  test("it should add the overscan to the visible range", () => {
    expect(getListboxVirtualIndexes(range, createRows(102), -1)).toEqual([
      59, 60, 61, 62, 63,
    ]);
  });

  test("it should keep the highlighted row outside the range", () => {
    expect(getListboxVirtualIndexes(range, createRows(102), 5)).toEqual([
      5, 59, 60, 61, 62, 63,
    ]);
  });

  test("it should keep the title of the current section when it is not sticky", () => {
    expect(
      getListboxVirtualIndexes(range, createSectionRows(false), -1),
    ).toEqual([51, 59, 60, 61, 62, 63]);
  });

  test("it should keep a sticky title above a section that is not sticky", () => {
    const rows = createSectionRows(true).map((row, index) => {
      return index === 51 ? { ...row, sticky: false } : row;
    });

    expect(getListboxVirtualIndexes(range, rows, -1)).toEqual([
      0, 51, 59, 60, 61, 62, 63,
    ]);
  });

  test("it should keep the sticky title of the current section", () => {
    expect(
      getListboxVirtualIndexes(range, createSectionRows(true), -1),
    ).toEqual([51, 59, 60, 61, 62, 63]);
  });
});

describe("createListboxVirtual", () => {
  test("it should assume the height of the rendered rows for the others", () => {
    document.body.innerHTML =
      '<div><ul id="list"><li data-index="0"></li></ul></div>';
    Object.defineProperty(
      document.querySelector("[data-index]")!,
      "offsetHeight",
      { value: 20 },
    );

    const onChange = vi.fn();
    const virtual = createListboxVirtual({ onChange, listboxId: "list" });
    const state = { highlightedIndex: -1, rows: createRows(1000) };

    virtual.getItems(state);
    virtual.sync();

    const items = virtual.getItems(state);
    const last = items.at(-1)!;
    const rendered = items.filter((item) => item.kind === "row").length;

    // Without spacing in the styles, only the heights count.
    expect(onChange).toHaveBeenCalledWith(false);
    expect(last.kind === "spacer" && last.size).toBe((1000 - rendered) * 20);

    virtual.destroy();
  });

  test("it should render only some rows before the list is measured", () => {
    const virtual = createListboxVirtual({
      onChange: vi.fn(),
      listboxId: "list",
    });
    const items = virtual.getItems({
      highlightedIndex: -1,
      rows: createRows(1000),
    });

    expect(items.length).toBeLessThan(30);
    expect(items[0]).toMatchObject({ index: 0, kind: "row" });
    expect(items.at(-1)?.kind).toBe("spacer");
  });

  test("it should always render the highlighted option", () => {
    const virtual = createListboxVirtual({
      onChange: vi.fn(),
      listboxId: "list",
    });
    const items = virtual.getItems({
      highlightedIndex: 900,
      rows: createRows(1000),
    });

    expect(
      items.some((item) => item.kind === "row" && item.index === 900),
    ).toBe(true);
  });

  test("it should return no items for an empty list", () => {
    const virtual = createListboxVirtual({
      onChange: vi.fn(),
      listboxId: "list",
    });

    expect(virtual.getItems({ rows: [], highlightedIndex: -1 })).toEqual([]);
  });

  test("it should observe the scroll area until it is destroyed", () => {
    document.body.innerHTML = '<div><ul id="list"></ul></div>';

    const area = document.getElementById("list")!.parentElement!;
    const virtual = createListboxVirtual({
      onChange: vi.fn(),
      listboxId: "list",
    });

    virtual.getItems({ highlightedIndex: -1, rows: createRows(100) });
    virtual.sync();
    expect(area.style.getPropertyValue("overflow-anchor")).toBe("none");

    virtual.destroy();
    expect(area.style.getPropertyValue("overflow-anchor")).toBe("");
  });

  test("it should do nothing while the list is not in the document", () => {
    const virtual = createListboxVirtual({
      onChange: vi.fn(),
      listboxId: "missing",
    });

    expect(() => virtual.sync()).not.toThrow();
    expect(() => virtual.destroy()).not.toThrow();
  });
});
