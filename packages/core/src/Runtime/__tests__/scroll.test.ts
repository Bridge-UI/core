// @vitest-environment happy-dom

// ** External Imports
import { afterEach, describe, expect, test } from "vitest";

// ** Local Imports
import {
  getWheelAxis,
  isInsideScrollableArea,
  isScrollableOnAxis,
} from "@/Runtime/scroll";

afterEach(() => {
  document.body.innerHTML = "";
});

/**
 * Builds an element with the given overflow and fakes its scroll and client
 * sizes, which happy-dom does not lay out.
 */
function createBox({
  scrollSize = 100,
  clientSize = 100,
  overflow = "visible",
}: {
  clientSize?: number;
  overflow?: string;
  scrollSize?: number;
} = {}) {
  const element = document.createElement("div");

  element.style.overflowX = overflow;
  element.style.overflowY = overflow;

  Object.defineProperty(element, "scrollWidth", { value: scrollSize });
  Object.defineProperty(element, "clientWidth", { value: clientSize });
  Object.defineProperty(element, "scrollHeight", { value: scrollSize });
  Object.defineProperty(element, "clientHeight", { value: clientSize });

  return element;
}

describe("getWheelAxis", () => {
  test("it should return y when the vertical delta is larger", () => {
    expect(getWheelAxis({ deltaX: 10, deltaY: 40 })).toBe("y");
  });

  test("it should return x when the horizontal delta is larger", () => {
    expect(getWheelAxis({ deltaY: 10, deltaX: -40 })).toBe("x");
  });

  test("it should return y when both deltas are equal", () => {
    expect(getWheelAxis({ deltaX: 20, deltaY: 20 })).toBe("y");
  });
});

describe("isScrollableOnAxis", () => {
  test("it should be true for an overflowing auto element", () => {
    const box = createBox({ scrollSize: 300, overflow: "auto" });

    document.body.append(box);

    expect(isScrollableOnAxis(box, "y")).toBe(true);
    expect(isScrollableOnAxis(box, "x")).toBe(true);
  });

  test("it should be false when the content fits", () => {
    const box = createBox({ overflow: "scroll" });

    document.body.append(box);

    expect(isScrollableOnAxis(box, "y")).toBe(false);
  });

  test("it should be false when the overflow is hidden", () => {
    const box = createBox({ scrollSize: 300, overflow: "hidden" });

    document.body.append(box);

    expect(isScrollableOnAxis(box, "y")).toBe(false);
  });
});

describe("isInsideScrollableArea", () => {
  test("it should find a scrollable ancestor below the boundary", () => {
    const boundary = createBox();
    const column = createBox({ scrollSize: 300, overflow: "auto" });
    const item = document.createElement("button");

    column.append(item);
    boundary.append(column);
    document.body.append(boundary);

    expect(isInsideScrollableArea(item, boundary, "y")).toBe(true);
  });

  test("it should not check the boundary itself", () => {
    const boundary = createBox({ scrollSize: 300, overflow: "auto" });
    const item = document.createElement("button");

    boundary.append(item);
    document.body.append(boundary);

    expect(isInsideScrollableArea(item, boundary, "y")).toBe(false);
  });

  test("it should be false without a scrollable ancestor", () => {
    const boundary = createBox();
    const item = document.createElement("button");

    boundary.append(item);
    document.body.append(boundary);

    expect(isInsideScrollableArea(item, boundary, "y")).toBe(false);
  });

  test("it should be false for a target that is not an element", () => {
    const boundary = createBox();

    expect(isInsideScrollableArea(null, boundary, "y")).toBe(false);
    expect(isInsideScrollableArea(window, boundary, "y")).toBe(false);
  });
});
