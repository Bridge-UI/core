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
  const { isSplit, stringModel, incrementFirst } = mountUseNumberField(model);

  expect(isSplit.value).toBe(false);
  expect(stringModel.value).toBe("");
  expect(incrementFirst.value).toBe(true);
});

test("it should expose split stepper flags when controlVariant is split", () => {
  const model = ref<null | number | undefined>(undefined);
  const { isSplit, incrementIcon, decrementIcon, incrementFirst } =
    mountUseNumberField(model, { controlVariant: "split" });

  expect(isSplit.value).toBe(true);
  expect(incrementFirst.value).toBe(false);
  expect(incrementIcon.value).toBe("plus");
  expect(decrementIcon.value).toBe("minus");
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
