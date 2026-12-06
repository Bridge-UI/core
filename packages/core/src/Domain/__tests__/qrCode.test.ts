// ** External Imports
import { describe, expect, test } from "vitest";

// ** Local Imports
import {
  buildQrCodePath,
  DEFAULT_QR_CODE_SIZE,
  encodeQrCode,
  getQrCodeExcavation,
  getQrCodeLayout,
  normalizeQrCodeSize,
  resolveQrCodeStatus,
} from "@/Domain/qrCode";

const BRIDGE_ROWS = [
  "#######.##.##.#######",
  "#.....#...#...#.....#",
  "#.###.#..###..#.###.#",
  "#.###.#.#..#..#.###.#",
  "#.###.#.##..#.#.###.#",
  "#.....#.##.#..#.....#",
  "#######.#.#.#.#######",
  "........##.##........",
  "#...#.######.#####..#",
  "..##.#.#.####..#.###.",
  "....####..##..#####.#",
  "#.#.#..#..#..##.#....",
  "#..#.##..##.###....##",
  "........###.###..#.#.",
  "#######.#.#.##...##..",
  "#.....#..#.##..#.####",
  "#.###.#.#.##..####.##",
  "#.###.#..#.##....####",
  "#.###.#...##..###.#..",
  "#.....#......######.#",
  "#######.##..###...###",
];

function toRows(modules: boolean[][]): string[] {
  return modules.map((row) => {
    return row
      .map((dark) => {
        return dark ? "#" : ".";
      })
      .join("");
  });
}

describe("encodeQrCode", () => {
  test("it should encode a known value into a known matrix", () => {
    const matrix = encodeQrCode("BRIDGE", "M");

    expect(matrix?.count).toBe(21);
    expect(toRows(matrix?.modules ?? [])).toEqual(BRIDGE_ROWS);
  });

  test("it should grow the matrix with the error level", () => {
    const value = "https://shop.test/orders/01J9Z/tracking";

    const low = encodeQrCode(value, "L");
    const high = encodeQrCode(value, "H");

    expect(low?.count).toBeLessThan(high?.count ?? 0);
  });

  test("it should default to the M error level", () => {
    expect(encodeQrCode("BRIDGE")).toEqual(encodeQrCode("BRIDGE", "M"));
  });

  test("it should return null for empty values", () => {
    expect(encodeQrCode("")).toBeNull();
    expect(encodeQrCode(null)).toBeNull();
    expect(encodeQrCode(undefined)).toBeNull();
  });

  test("it should return null when the value does not fit", () => {
    expect(encodeQrCode("x".repeat(4000), "H")).toBeNull();
  });
});

describe("resolveQrCodeStatus", () => {
  test("it should be loading without a value", () => {
    expect(resolveQrCodeStatus(null)).toBe("loading");
    expect(resolveQrCodeStatus("", "expired")).toBe("loading");
  });

  test("it should keep the status when there is a value", () => {
    expect(resolveQrCodeStatus("a")).toBe("active");
    expect(resolveQrCodeStatus("a", "expired")).toBe("expired");
    expect(resolveQrCodeStatus("a", "loading")).toBe("loading");
  });
});

describe("normalizeQrCodeSize", () => {
  test("it should fall back to the default size", () => {
    expect(normalizeQrCodeSize()).toBe(DEFAULT_QR_CODE_SIZE);
    expect(normalizeQrCodeSize(0)).toBe(DEFAULT_QR_CODE_SIZE);
    expect(normalizeQrCodeSize(-10)).toBe(DEFAULT_QR_CODE_SIZE);
    expect(normalizeQrCodeSize(Number.NaN)).toBe(DEFAULT_QR_CODE_SIZE);
  });

  test("it should keep a positive size", () => {
    expect(normalizeQrCodeSize(240)).toBe(240);
  });
});

describe("getQrCodeExcavation", () => {
  test("it should return null without an icon", () => {
    expect(getQrCodeExcavation(21, 160, 0)).toBeNull();
  });

  test("it should center the range with the parity of count", () => {
    expect(getQrCodeExcavation(25, 100, 20)).toEqual({ end: 15, start: 10 });
    expect(getQrCodeExcavation(25, 100, 24)).toEqual({ end: 16, start: 9 });
  });

  test("it should never reach the finder patterns", () => {
    expect(getQrCodeExcavation(21, 160, 160)).toEqual({ end: 13, start: 8 });
  });
});

describe("getQrCodeLayout", () => {
  test("it should add a quiet zone of four modules of the smallest code", () => {
    const layout = getQrCodeLayout({ count: 21, size: 210 });

    expect(layout.moduleSize).toBe(10);
    expect(layout.quietZone).toBe(40);
    expect(layout.frameSize).toBe(290);
  });

  test("it should keep the frame size for larger codes", () => {
    const small = getQrCodeLayout({ count: 21, size: 210 });
    const large = getQrCodeLayout({ count: 41, size: 210 });

    expect(large.frameSize).toBe(small.frameSize);
    expect(large.quietZone / large.moduleSize).toBeGreaterThan(4);
  });

  test("it should keep the frame size while loading", () => {
    const layout = getQrCodeLayout({ count: 0, size: 210 });

    expect(layout.moduleSize).toBe(0);
    expect(layout.frameSize).toBe(290);
  });

  test("it should default the icon to a fifth of the size", () => {
    const layout = getQrCodeLayout({ count: 25, size: 100 });

    expect(layout.iconSize).toBe(20);
    expect(layout.excavation).toEqual({ end: 15, start: 10 });
  });

  test("it should skip the excavation when the icon size is zero", () => {
    const layout = getQrCodeLayout({ count: 25, iconSize: 0 });

    expect(layout.excavation).toBeNull();
    expect(layout.size).toBe(DEFAULT_QR_CODE_SIZE);
  });
});

describe("buildQrCodePath", () => {
  test("it should merge consecutive dark modules of a row", () => {
    const matrix = {
      count: 3,
      modules: [
        [true, true, false],
        [false, true, true],
        [true, false, true],
      ],
    };

    expect(buildQrCodePath(matrix)).toBe(
      "M0 0h2v1h-2zM1 1h2v1h-2zM0 2h1v1h-1zM2 2h1v1h-1z",
    );
  });

  test("it should leave out the excavated modules", () => {
    const matrix = {
      count: 3,
      modules: [
        [true, true, true],
        [true, true, true],
        [true, true, true],
      ],
    };

    expect(buildQrCodePath(matrix, { end: 2, start: 1 })).toBe(
      "M0 0h3v1h-3zM0 1h1v1h-1zM2 1h1v1h-1zM0 2h3v1h-3z",
    );
  });

  test("it should return an empty path for a blank matrix", () => {
    expect(buildQrCodePath({ count: 1, modules: [[false]] })).toBe("");
  });
});
