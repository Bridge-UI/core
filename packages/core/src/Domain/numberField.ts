// ** External Imports
import { isNil, round } from "es-toolkit/compat";

// ** Local Imports
import type { FormFieldSize } from "@/Tokens/FormField";
import type { IconSize } from "@/Tokens/Icon";
import type { NumberFieldControlVariant } from "@/Tokens/NumberField";

/**
 * Icons and placement flags for NumberField stepper controls.
 */
export interface NumberFieldStepper {
  /**
   * Semantic icon for the decrement control.
   */
  decrementIcon: "minus" | "chevronDown";

  /**
   * When true, render increment before decrement (stacked column).
   */
  incrementFirst: boolean;

  /**
   * Semantic icon for the increment control.
   */
  incrementIcon: "plus" | "chevronUp";

  /**
   * When true, decrement is in the start slot and increment in the end slot.
   */
  isSplit: boolean;
}

/**
 * Inputs of one stepper press.
 */
export interface NumberFieldStepParams {
  /**
   * `1` to increment, `-1` to decrement.
   */
  direction: 1 | -1;

  /**
   * Upper bound checked when incrementing.
   */
  max?: number;

  /**
   * Lower bound checked when decrementing, and the base of an empty field.
   */
  min?: number;

  /**
   * The step increment value.
   */
  step: number;

  /**
   * The current value. Numeric strings are coerced.
   */
  value?: null | number;
}

// prettier-ignore
const stackedIconByFieldSize = {
  "lg": "sm",
  "xl": "sm",
  "md": "xs",
  "sm": "xs",
  "xs": "xs",
  "2xl": "md",
  "2xs": "xs",
} as const satisfies Record<keyof FormFieldSize, keyof IconSize>;

// prettier-ignore
const inlineIconByFieldSize = {
  "lg": "md",
  "md": "sm",
  "sm": "sm",
  "xl": "md",
  "xs": "xs",
  "2xl": "lg",
  "2xs": "xs",
} as const satisfies Record<keyof FormFieldSize, keyof IconSize>;

/**
 * Icons and placement flags for a NumberField `controlVariant`.
 */
export function getNumberFieldStepper(
  controlVariant: keyof NumberFieldControlVariant = "stacked",
): NumberFieldStepper {
  if (controlVariant === "split") {
    return {
      isSplit: true,
      incrementFirst: false,
      incrementIcon: "plus",
      decrementIcon: "minus",
    };
  }

  if (controlVariant === "inline") {
    return {
      isSplit: false,
      incrementFirst: false,
      incrementIcon: "chevronUp",
      decrementIcon: "chevronDown",
    };
  }

  return {
    isSplit: false,
    incrementFirst: true,
    incrementIcon: "chevronUp",
    decrementIcon: "chevronDown",
  };
}

/**
 * Icon size for NumberField steppers. Stacked controls use a smaller glyph
 * so chevrons sit away from the field edges.
 */
export function resolveNumberFieldStepperIconSize(
  fieldSize: keyof FormFieldSize = "md",
  controlVariant: keyof NumberFieldControlVariant = "stacked",
): keyof IconSize {
  if (controlVariant === "stacked") {
    return stackedIconByFieldSize[fieldSize];
  }

  return inlineIconByFieldSize[fieldSize];
}

/**
 * Number of decimal places of `value` (`0.1` → `1`, `1e-7` → `7`).
 */
function getPrecision(value: number): number {
  const [mantissa, exponent = "0"] = String(value).split("e");
  const decimals = mantissa.split(".")[1]?.length ?? 0;

  return Math.max(0, decimals - Number(exponent));
}

/**
 * Next value of a stepper press, rounded to the decimal places of the value
 * and of the step so `0.2 + 0.1` gives `0.3`. Returns `null` past `max` or
 * `min`.
 */
export function stepNumberFieldValue({
  min,
  max,
  step,
  value,
  direction,
}: NumberFieldStepParams): null | number {
  const base = isNil(value) ? (min ?? 0) : Number(value);
  const precision = Math.max(getPrecision(base), getPrecision(step));
  const next = round(base + step * direction, precision);

  if (direction > 0 && !isNil(max) && next > max) {
    return null;
  }

  if (direction < 0 && !isNil(min) && next < min) {
    return null;
  }

  return next;
}
