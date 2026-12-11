// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test, vi } from "vitest";
import { defineComponent, h } from "vue";

// ** Local Imports
import { useStepperField } from "@/Components/StepperField";
import type { StepperFieldOwnProps } from "@/Components/StepperField/stepperField.types";

function mountUseStepperField(props: Partial<StepperFieldOwnProps> = {}) {
  let result!: ReturnType<typeof useStepperField>;

  const Wrapper = defineComponent({
    setup() {
      result = useStepperField(props as StepperFieldOwnProps);

      return () => h("div");
    },
  });

  mount(Wrapper);

  return result;
}

test("it should stack the controls at the end by default", () => {
  const { isSplit, incrementIcon, incrementFirst } = mountUseStepperField();

  expect(isSplit.value).toBe(false);
  expect(incrementFirst.value).toBe(true);
  expect(incrementIcon.value).toBe("chevronUp");
});

test("it should expose split stepper flags when controlVariant is split", () => {
  const { isSplit, incrementIcon, decrementIcon, incrementFirst } =
    mountUseStepperField({ controlVariant: "split" });

  expect(isSplit.value).toBe(true);
  expect(incrementFirst.value).toBe(false);
  expect(incrementIcon.value).toBe("plus");
  expect(decrementIcon.value).toBe("minus");
});

test("it should call the callbacks on increment and decrement", () => {
  const onDecrement = vi.fn();
  const onIncrement = vi.fn();

  const { increment, decrement } = mountUseStepperField({
    onDecrement,
    onIncrement,
  });

  const incremented = increment();
  const decremented = decrement();

  expect(decremented).toBe(true);
  expect(incremented).toBe(true);
  expect(onDecrement).toHaveBeenCalledOnce();
  expect(onIncrement).toHaveBeenCalledOnce();
});

test("it should report a stop when a callback returns false", () => {
  const { increment } = mountUseStepperField({ onIncrement: () => false });

  expect(increment()).toBe(false);
});

test("it should step with the arrow keys", () => {
  const onDecrement = vi.fn();
  const onIncrement = vi.fn();

  const { inputBind } = mountUseStepperField({ onDecrement, onIncrement });

  inputBind.value.onKeydown(new KeyboardEvent("keydown", { key: "ArrowUp" }));
  inputBind.value.onKeydown(new KeyboardEvent("keydown", { key: "ArrowDown" }));

  expect(onDecrement).toHaveBeenCalledOnce();
  expect(onIncrement).toHaveBeenCalledOnce();
});

test("it should lock the steppers when readonly", () => {
  const onIncrement = vi.fn();

  const { inputBind, steppersLocked } = mountUseStepperField({
    onIncrement,
    readonly: true,
  });

  inputBind.value.onKeydown(new KeyboardEvent("keydown", { key: "ArrowUp" }));

  expect(steppersLocked.value).toBe(true);
  expect(onIncrement).not.toHaveBeenCalled();
});
