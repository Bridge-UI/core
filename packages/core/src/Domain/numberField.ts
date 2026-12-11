// ** External Imports
import { isNil, round } from "es-toolkit/compat";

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
