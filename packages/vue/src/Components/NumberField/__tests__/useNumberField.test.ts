// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test, vi } from "vitest";
import { defineComponent, h, ref } from "vue";

// ** Local Imports
import { useNumberField } from "@/Components/NumberField";
import type { NumberFieldOwnProps } from "@/Components/NumberField/numberField.types";

function mountUseNumberField(
  model: ReturnType<typeof ref<null | number | undefined>>,
  props: Partial<NumberFieldOwnProps> = {},
  options: { onChange?: (value: number) => void } = {},
) {
  let result!: ReturnType<typeof useNumberField>;

  const Wrapper = defineComponent({
    setup() {
      result = useNumberField(props as NumberFieldOwnProps, model, options);

      return () => h("div");
    },
  });

  mount(Wrapper);

  return result;
}

test("it should return an empty stringModel when no value is set", () => {
  const model = ref<null | number | undefined>(undefined);
  const { stringModel, stepperFieldProps } = mountUseNumberField(model);

  expect(stringModel.value).toBe("");
  expect(stepperFieldProps.value.type).toBe("number");
  expect(stepperFieldProps.value.registryName).toBe("NumberField");
});

test("it should forward min, max, step and the field props", () => {
  const model = ref<null | number | undefined>(undefined);

  const { stepperFieldProps } = mountUseNumberField(model, {
    min: 0,
    max: 9,
    step: 2,
    label: "Items",
  });

  expect(stepperFieldProps.value.max).toBe(9);
  expect(stepperFieldProps.value.min).toBe(0);
  expect(stepperFieldProps.value.step).toBe(2);
  expect(stepperFieldProps.value.label).toBe("Items");
});

test("it should reflect model value", () => {
  const model = ref(5);
  const { stringModel } = mountUseNumberField(model);

  expect(stringModel.value).toBe("5");
});

test("it should increment by step", () => {
  const model = ref(2);
  const { increment } = mountUseNumberField(model, { step: 2 });

  increment();

  expect(model.value).toBe(4);
});

test("it should decrement by step", () => {
  const model = ref(4);
  const { decrement } = mountUseNumberField(model, { step: 2 });

  decrement();

  expect(model.value).toBe(2);
});

test("it should call onChange when incrementing", () => {
  const onChange = vi.fn();
  const model = ref(2);
  const { increment } = mountUseNumberField(model, { step: 2 }, { onChange });

  increment();

  expect(model.value).toBe(4);
  expect(onChange).toHaveBeenCalledWith(4);
});

test("it should respect max when incrementing", () => {
  const model = ref(8);
  const { increment } = mountUseNumberField(model, { max: 9, step: 2 });

  expect(model.value).toBe(8);
  expect(increment()).toBe(false);
});

test("it should respect min when decrementing", () => {
  const model = ref(1);
  const { decrement } = mountUseNumberField(model, { min: 0, step: 2 });

  expect(model.value).toBe(1);
  expect(decrement()).toBe(false);
});

test("it should round decimal steps", () => {
  const model = ref(0.2);
  const { increment } = mountUseNumberField(model, { step: 0.1 });

  increment();

  expect(model.value).toBe(0.3);
});
