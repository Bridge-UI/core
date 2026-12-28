// ** External Imports
import { act, renderHook } from "@testing-library/react";
import { expect, test, vi } from "vitest";

// ** Local Imports
import { useNumberField } from "@/Components/NumberField";

test("it should return empty input value when no value is set", () => {
  const { result } = renderHook(() => useNumberField({}));

  expect(result.current.stepperFieldProps.value).toBe("");
  expect(result.current.stepperFieldProps.type).toBe("number");
  expect(result.current.stepperFieldProps.registryName).toBe("NumberField");
});

test("it should reflect controlled value", () => {
  const { result } = renderHook(() => useNumberField({ value: 5 }));

  expect(result.current.stepperFieldProps.value).toBe("5");
});

test("it should forward min, max, step and the field props", () => {
  const { result } = renderHook(() =>
    useNumberField({ min: 0, max: 9, step: 2, label: "Items" }),
  );

  expect(result.current.stepperFieldProps.max).toBe(9);
  expect(result.current.stepperFieldProps.min).toBe(0);
  expect(result.current.stepperFieldProps.step).toBe(2);
  expect(result.current.stepperFieldProps.label).toBe("Items");
});

test("it should increment by step", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() =>
    useNumberField({ step: 2, onChange, value: 2 }),
  );

  act(() => {
    result.current.increment();
  });

  expect(onChange).toHaveBeenCalledWith(4);
});

test("it should respect max when incrementing", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() =>
    useNumberField({ max: 9, step: 2, onChange, value: 8 }),
  );

  let didIncrement = false;

  act(() => {
    didIncrement = result.current.increment();
  });

  expect(didIncrement).toBe(false);
  expect(onChange).not.toHaveBeenCalled();
});

test("it should round decimal steps", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() =>
    useNumberField({ onChange, step: 0.1, value: 0.2 }),
  );

  act(() => {
    result.current.increment();
  });

  expect(onChange).toHaveBeenCalledWith(0.3);
});

test("it should keep a null value empty", () => {
  const { result } = renderHook(() =>
    useNumberField({ value: null, defaultValue: 3 }),
  );

  expect(result.current.stepperFieldProps.value).toBe("");
});
