// ** External Imports
import { describe, expect, test } from "vitest";

// ** Local Imports
import {
  getNumberFieldStepper,
  resolveNumberFieldStepperIconSize,
  stepNumberFieldValue,
} from "@/Domain/numberField";

describe("getNumberFieldStepper", () => {
  test("it should stack increment above decrement by default", () => {
    expect(getNumberFieldStepper()).toEqual({
      isSplit: false,
      incrementFirst: true,
      incrementIcon: "chevronUp",
      decrementIcon: "chevronDown",
    });
    expect(getNumberFieldStepper("stacked")).toEqual(getNumberFieldStepper());
  });

  test("it should place decrement before increment in the inline row", () => {
    expect(getNumberFieldStepper("inline")).toEqual({
      isSplit: false,
      incrementFirst: false,
      incrementIcon: "chevronUp",
      decrementIcon: "chevronDown",
    });
  });

  test("it should use plus and minus icons when split", () => {
    expect(getNumberFieldStepper("split")).toEqual({
      isSplit: true,
      incrementFirst: false,
      incrementIcon: "plus",
      decrementIcon: "minus",
    });
  });
});

describe("resolveNumberFieldStepperIconSize", () => {
  test("it should use a smaller glyph for stacked md fields", () => {
    expect(resolveNumberFieldStepperIconSize()).toBe("xs");
    expect(resolveNumberFieldStepperIconSize("md", "stacked")).toBe("xs");
  });

  test("it should use sm icons for inline and split md fields", () => {
    expect(resolveNumberFieldStepperIconSize("md", "inline")).toBe("sm");
    expect(resolveNumberFieldStepperIconSize("md", "split")).toBe("sm");
  });

  test("it should scale stacked icons with field size", () => {
    expect(resolveNumberFieldStepperIconSize("lg", "stacked")).toBe("sm");
    expect(resolveNumberFieldStepperIconSize("2xl", "stacked")).toBe("md");
  });
});

describe("stepNumberFieldValue", () => {
  test("it should round decimal steps", () => {
    expect(stepNumberFieldValue({ step: 0.1, value: 0.2, direction: 1 })).toBe(
      0.3,
    );
    expect(stepNumberFieldValue({ step: 0.1, value: 0.3, direction: -1 })).toBe(
      0.2,
    );
  });

  test("it should round exponent steps", () => {
    expect(stepNumberFieldValue({ value: 1, step: 1e-7, direction: 1 })).toBe(
      1.0000001,
    );
  });

  test("it should keep the decimals of the value", () => {
    expect(stepNumberFieldValue({ step: 1, value: 452.8, direction: 1 })).toBe(
      453.8,
    );
  });

  test("it should coerce a numeric string value", () => {
    const value = "452.80" as unknown as number;

    expect(stepNumberFieldValue({ value, step: 1, direction: 1 })).toBe(453.8);
  });

  test("it should start from min when the value is empty", () => {
    expect(stepNumberFieldValue({ step: 1, direction: 1 })).toBe(1);
    expect(stepNumberFieldValue({ min: 5, step: 1, direction: 1 })).toBe(6);
  });

  test("it should return null past the bounds", () => {
    expect(
      stepNumberFieldValue({ max: 5, step: 1, value: 5, direction: 1 }),
    ).toBeNull();
    expect(
      stepNumberFieldValue({ min: 0, step: 1, value: 0, direction: -1 }),
    ).toBeNull();
  });
});
