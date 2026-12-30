// @vitest-environment happy-dom

// ** External Imports
import { afterEach, describe, expect, test, vi } from "vitest";

// ** Local Imports
import {
  createListboxVirtual,
  getListboxOptionRowIndex,
  getListboxSpacerStyle,
  getListboxVirtualIndexes,
  getListboxVirtualItems,
  releaseListboxPinnedRows,
} from "@/Domain/listboxVirtual";
import { mapListboxEntriesToRows, type ListboxRow } from "@/Domain/select";

const spacing = { gap: 2, paddingEnd: 4, paddingStart: 4 };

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

describe("getListboxVirtualItems", () => {
  /**
   * Rows of 30px, laid out with the spacing above.
   */
  function position(index: number) {
    const start = spacing.paddingStart + index * (30 + spacing.gap);

    return { index, start, end: start + 30 };
  }

  const rows = createRows(10);
  const total = position(9).end + spacing.paddingEnd;

  test("it should render every row without spacers when all are visible", () => {
    const items = getListboxVirtualItems(
      rows.map((_, index) => position(index)),
      rows,
      total,
      spacing,
    );

    expect(items).toHaveLength(10);
    expect(items.every((item) => item.kind === "row")).toBe(true);
  });

  test("it should keep the height of the list with the hidden rows", () => {
    const items = getListboxVirtualItems(
      [position(1), position(4), position(5)],
      rows,
      total,
      spacing,
    );
    const heights = items.map((item) => {
      return item.kind === "spacer" ? item.size : 30;
    });
    const gaps = (items.length - 1) * spacing.gap;

    expect(items.map((item) => item.kind)).toEqual([
      "spacer",
      "row",
      "spacer",
      "row",
      "row",
      "spacer",
    ]);
    expect(
      heights.reduce((sum, height) => sum + height, 0) +
        gaps +
        spacing.paddingEnd +
        spacing.paddingStart,
    ).toBe(total);
  });
});

describe("releaseListboxPinnedRows", () => {
  const rows = createRows(10);

  /**
   * Row of 30px, drawn `held` px higher than its real position.
   */
  function position(index: number, held = 0) {
    const start = spacing.paddingStart + index * (30 + spacing.gap) - held;

    return { index, start, end: start + 30 };
  }

  function getSpacers(positions: ReturnType<typeof position>[]) {
    return getListboxVirtualItems(
      positions,
      rows,
      position(9).end + spacing.paddingEnd,
      spacing,
    ).flatMap((item) => (item.kind === "spacer" ? [item.size] : []));
  }

  test("it should move the visible rows and leave the pinned one in place", () => {
    const drawn = [position(0, 8), position(5, 8), position(6, 8)];
    const released = releaseListboxPinnedRows(drawn, 6, 8);
    const [realSpace] = getSpacers([position(0), position(5), position(6)]);

    expect(released).toEqual([position(0), position(5, 8), position(6, 8)]);
    expect(getSpacers(released)[0]).toBe(realSpace! - 8);
  });

  test("it should shift the first rows with a spacer above them", () => {
    const down = [position(0, -8), position(1, -8)];
    const up = [position(0, 8), position(1, 8)];

    expect(getSpacers(up)[0]).toBe(-8 - spacing.gap);
    expect(getSpacers(down)[0]).toBe(8 - spacing.gap);
  });

  test("it should keep the positions when nothing is held", () => {
    const drawn = [position(0), position(5)];

    expect(releaseListboxPinnedRows(drawn, 5, 0)).toBe(drawn);
  });

  test("it should keep the positions when no row is pinned above", () => {
    const drawn = [position(4, 8), position(5, 8)];

    expect(releaseListboxPinnedRows(drawn, 5, 8)).toEqual(drawn);
  });
});

describe("getListboxSpacerStyle", () => {
  test("it should use the margin for a negative size", () => {
    expect(getListboxSpacerStyle(20)).toEqual({
      height: "20px",
      marginBottom: "0px",
    });
    expect(getListboxSpacerStyle(-20)).toEqual({
      height: "0px",
      marginBottom: "-20px",
    });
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
