// ** External Imports
import { renderHook } from "@testing-library/react";
import { expect, test, vi } from "vitest";

// ** Local Imports
import { useStepperField } from "@/Components/StepperField";

test("it should stack the controls at the end by default", () => {
  const { result } = renderHook(() => useStepperField({}));

  expect(result.current.isSplit).toBe(false);
  expect(result.current.incrementFirst).toBe(true);
  expect(result.current.incrementIcon).toBe("chevronUp");
});

test("it should expose split stepper flags when controlVariant is split", () => {
  const { result } = renderHook(() =>
    useStepperField({ controlVariant: "split" }),
  );

  expect(result.current.isSplit).toBe(true);
  expect(result.current.incrementFirst).toBe(false);
  expect(result.current.incrementIcon).toBe("plus");
  expect(result.current.decrementIcon).toBe("minus");
});

test("it should call the callbacks on increment and decrement", () => {
  const onDecrement = vi.fn();
  const onIncrement = vi.fn();

  const { result } = renderHook(() =>
    useStepperField({ onDecrement, onIncrement }),
  );

  const incremented = result.current.increment();
  const decremented = result.current.decrement();

  expect(decremented).toBe(true);
  expect(incremented).toBe(true);
  expect(onDecrement).toHaveBeenCalledOnce();
  expect(onIncrement).toHaveBeenCalledOnce();
});

test("it should report a stop when a callback returns false", () => {
  const onIncrement = () => false;
  const { result } = renderHook(() => useStepperField({ onIncrement }));

  expect(result.current.increment()).toBe(false);
});

test("it should lock the steppers when disabled or readonly", () => {
  const { result: disabled } = renderHook(() =>
    useStepperField({ disabled: true }),
  );
  const { result: readonly } = renderHook(() =>
    useStepperField({ readonly: true }),
  );

  expect(disabled.current.steppersLocked).toBe(true);
  expect(readonly.current.steppersLocked).toBe(true);
});
