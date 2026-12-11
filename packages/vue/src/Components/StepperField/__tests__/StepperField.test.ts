// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test, vi } from "vitest";
import { h } from "vue";

// ** Local Imports
import { NumberField } from "@/Components/NumberField";
import { StepperField } from "@/Components/StepperField";
import { createBridgeUI } from "@/Provider/createBridgeUI";

test("it should render a text input with stepper buttons", () => {
  const wrapper = mount(StepperField);

  expect(wrapper.find('input[type="number"]').exists()).toBe(false);
  expect(wrapper.find('button[aria-label="Increment value"]').exists()).toBe(
    true,
  );
  expect(wrapper.find('button[aria-label="Decrement value"]').exists()).toBe(
    true,
  );
});

test("it should call the callbacks when the buttons are clicked", async () => {
  const onDecrement = vi.fn();
  const onIncrement = vi.fn();

  const wrapper = mount(StepperField, { props: { onDecrement, onIncrement } });

  await wrapper.find('button[aria-label="Increment value"]').trigger("click");
  await wrapper.find('button[aria-label="Decrement value"]').trigger("click");

  expect(onDecrement).toHaveBeenCalledOnce();
  expect(onIncrement).toHaveBeenCalledOnce();
});

test("it should step with the arrow keys", async () => {
  const onIncrement = vi.fn();

  const wrapper = mount(StepperField, { props: { onIncrement } });

  await wrapper.find("input").trigger("keydown", { key: "ArrowUp" });

  expect(onIncrement).toHaveBeenCalledOnce();
});

test("it should leave the arrow keys to a number input", async () => {
  const onIncrement = vi.fn();

  const wrapper = mount(StepperField, {
    props: { onIncrement },
    attrs: { type: "number" },
  });

  await wrapper.find("input").trigger("keydown", { key: "ArrowUp" });

  expect(onIncrement).not.toHaveBeenCalled();
});

test("it should bind the text with v-model", async () => {
  const wrapper = mount(StepperField, {
    attrs: { role: "spinbutton", inputmode: "decimal" },
    props: {
      modelValue: "12,50",
      "onUpdate:modelValue": (value: null | number | string | undefined) => {
        wrapper.setProps({ modelValue: value });
      },
    },
  });

  const input = wrapper.find("input");

  expect(input.element.value).toBe("12,50");
  expect(input.attributes("role")).toBe("spinbutton");
  expect(input.attributes("inputmode")).toBe("decimal");

  await input.setValue("13,00");

  expect(wrapper.props("modelValue")).toBe("13,00");
});

test("it should place decrement before the input when split", () => {
  const wrapper = mount(StepperField, {
    props: { controlVariant: "split" },
  });

  const input = wrapper.find("input").element;
  const increment = wrapper.find(
    'button[aria-label="Increment value"]',
  ).element;
  const decrement = wrapper.find(
    'button[aria-label="Decrement value"]',
  ).element;

  expect(decrement.compareDocumentPosition(input)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
  expect(input.compareDocumentPosition(increment)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
});

test("it should read its own registry config apart from NumberField", () => {
  const wrapper = mount(
    {
      render: () => [h(NumberField), h(StepperField)],
    },
    {
      global: {
        plugins: [
          createBridgeUI({
            components: {
              NumberField: {
                defaultProps: { controlVariant: "split" },
                classes: { increment: "number-increment" },
              },
              StepperField: {
                defaultProps: { controlVariant: "inline" },
                classes: { increment: "stepper-increment" },
              },
            },
          }),
        ],
      },
    },
  );

  const [number, stepper] = wrapper.findAll(
    'button[aria-label="Increment value"]',
  );

  expect(number.classes()).toContain("number-increment");
  expect(number.find(".lucide-plus").exists()).toBe(true);
  expect(stepper.classes()).toContain("stepper-increment");
  expect(stepper.classes()).not.toContain("number-increment");
  expect(stepper.find(".lucide-chevron-up").exists()).toBe(true);
});

test("it should not step when a keydown listener prevents the default", async () => {
  const onIncrement = vi.fn();

  const wrapper = mount(StepperField, {
    props: { onIncrement },
    attrs: { onKeydown: (event: KeyboardEvent) => event.preventDefault() },
  });

  await wrapper.find("input").trigger("keydown", { key: "ArrowUp" });

  expect(onIncrement).not.toHaveBeenCalled();
});
