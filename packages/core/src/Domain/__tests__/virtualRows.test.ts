// ** External Imports
import { describe, expect, test } from "vitest";

// ** Local Imports
import {
  getVirtualRowItems,
  getVirtualSpacerStyle,
  releaseVirtualPinnedRows,
} from "@/Domain/virtualRows";

const spacing = { gap: 2, paddingEnd: 4, paddingStart: 4 };

function createRows(count: number) {
  return Array.from({ length: count }, (_, index) => {
    return { key: `row-${index}` };
  });
}

describe("getVirtualRowItems", () => {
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
    const items = getVirtualRowItems(
      rows.map((_, index) => position(index)),
      rows,
      total,
      spacing,
    );

    expect(items).toHaveLength(10);
    expect(items.every((item) => item.kind === "row")).toBe(true);
  });

  test("it should count the rows each spacer stands for", () => {
    const items = getVirtualRowItems(
      [position(1), position(4), position(5)],
      rows,
      total,
      spacing,
    );

    expect(
      items.flatMap((item) => (item.kind === "spacer" ? [item.count] : [])),
    ).toEqual([1, 2, 4]);
  });

  test("it should keep the height of the list with the hidden rows", () => {
    const items = getVirtualRowItems(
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

describe("releaseVirtualPinnedRows", () => {
  const rows = createRows(10);

  /**
   * Row of 30px, drawn `held` px higher than its real position.
   */
  function position(index: number, held = 0) {
    const start = spacing.paddingStart + index * (30 + spacing.gap) - held;

    return { index, start, end: start + 30 };
  }

  function getSpacers(positions: ReturnType<typeof position>[]) {
    return getVirtualRowItems(
      positions,
      rows,
      position(9).end + spacing.paddingEnd,
      spacing,
    ).flatMap((item) => (item.kind === "spacer" ? [item.size] : []));
  }

  test("it should move the visible rows and leave the pinned one in place", () => {
    const drawn = [position(0, 8), position(5, 8), position(6, 8)];
    const released = releaseVirtualPinnedRows(drawn, 6, 8);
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

    expect(releaseVirtualPinnedRows(drawn, 5, 0)).toBe(drawn);
  });

  test("it should keep the positions when no row is pinned above", () => {
    const drawn = [position(4, 8), position(5, 8)];

    expect(releaseVirtualPinnedRows(drawn, 5, 8)).toEqual(drawn);
  });
});

describe("getVirtualSpacerStyle", () => {
  test("it should use the margin for a negative size", () => {
    expect(getVirtualSpacerStyle(20)).toEqual({
      height: "20px",
      marginBottom: "0px",
    });
    expect(getVirtualSpacerStyle(-20)).toEqual({
      height: "0px",
      marginBottom: "-20px",
    });
  });
});
