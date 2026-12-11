// ** External Imports
import { describe, expect, test } from "vitest";

// ** Local Imports
import { stepNumberFieldValue } from "@/Domain/numberField";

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
