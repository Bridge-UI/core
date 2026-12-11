// ** External Imports
import { describe, expect, test } from "vitest";

// ** Local Imports
import {
  getStepperFieldControls,
  resolveStepperFieldIconSize,
} from "@/Domain/stepperField";

describe("getStepperFieldControls", () => {
  test("it should stack increment above decrement by default", () => {
    expect(getStepperFieldControls()).toEqual({
      isSplit: false,
      incrementFirst: true,
      incrementIcon: "chevronUp",
      decrementIcon: "chevronDown",
    });
    expect(getStepperFieldControls("stacked")).toEqual(
      getStepperFieldControls(),
    );
  });

  test("it should place decrement before increment in the inline row", () => {
    expect(getStepperFieldControls("inline")).toEqual({
      isSplit: false,
      incrementFirst: false,
      incrementIcon: "chevronUp",
      decrementIcon: "chevronDown",
    });
  });

  test("it should use plus and minus icons when split", () => {
    expect(getStepperFieldControls("split")).toEqual({
      isSplit: true,
      incrementFirst: false,
      incrementIcon: "plus",
      decrementIcon: "minus",
    });
  });
});

describe("resolveStepperFieldIconSize", () => {
  test("it should use a smaller glyph for stacked md fields", () => {
    expect(resolveStepperFieldIconSize()).toBe("xs");
    expect(resolveStepperFieldIconSize("md", "stacked")).toBe("xs");
  });

  test("it should use sm icons for inline and split md fields", () => {
    expect(resolveStepperFieldIconSize("md", "inline")).toBe("sm");
    expect(resolveStepperFieldIconSize("md", "split")).toBe("sm");
  });

  test("it should scale stacked icons with field size", () => {
    expect(resolveStepperFieldIconSize("lg", "stacked")).toBe("sm");
    expect(resolveStepperFieldIconSize("2xl", "stacked")).toBe("md");
  });
});
