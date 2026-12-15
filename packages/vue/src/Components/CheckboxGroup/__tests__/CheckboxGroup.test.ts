// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";
import BridgeUIProvider from "@/Provider/BridgeUIProvider.vue";

test("it should use the checkbox registry variant when the group does not specify one", () => {
  const wrapper = mount(BridgeUIProvider, {
    props: {
      components: {
        Checkbox: {
          defaultProps: { variant: "card" },
        },
      },
    },
    slots: {
      default: () =>
        h(CheckboxGroup, null, () =>
          h(Checkbox, { value: "email", endLabel: "Email" }),
        ),
    },
  });
  const option = wrapper.find(".group\\/form-control");

  expect(option.classes()).toContain("border");
  expect(option.find("p").exists()).toBe(false);
});

test("it should resolve error message visibility from the variant and explicit props", async () => {
  const wrapper = mount(CheckboxGroup, {
    props: { variant: "default" },
    slots: {
      default: () => [
        h(Checkbox, {
          error: true,
          endLabel: "Default",
          errorMessage: "Required",
        }),
        h(Checkbox, {
          error: true,
          endLabel: "Shown",
          errorMessage: "Visible",
          hideErrorMessage: false,
        }),
        h(Checkbox, {
          error: true,
          endLabel: "Hidden",
          hideErrorMessage: true,
          errorMessage: "Hidden error",
        }),
      ],
    },
  });

  expect(wrapper.text()).toContain("Required");
  expect(wrapper.text()).toContain("Visible");
  expect(wrapper.text()).not.toContain("Hidden error");
  await wrapper.setProps({ variant: "card" });
  expect(wrapper.text()).not.toContain("Required");
  expect(wrapper.text()).toContain("Visible");
  expect(wrapper.text()).not.toContain("Hidden error");
  await wrapper.setProps({ variant: "default" });
  expect(wrapper.text()).toContain("Required");
});

test("it should respect the configured checkbox error message visibility in a card", () => {
  const wrapper = mount(BridgeUIProvider, {
    props: {
      components: {
        Checkbox: { defaultProps: { hideErrorMessage: false } },
      },
    },
    slots: {
      default: () =>
        h(CheckboxGroup, { variant: "card" }, () =>
          h(Checkbox, { error: true, errorMessage: "Required" }),
        ),
    },
  });

  expect(wrapper.text()).toContain("Required");
});

test("it should reserve error space according to each resolved variant", async () => {
  const wrapper = mount(CheckboxGroup, {
    props: { variant: "default" },
    slots: {
      default: () => [
        h(Checkbox, { endLabel: "Inherited" }),
        h(Checkbox, { variant: "card", endLabel: "Card" }),
      ],
    },
  });
  const controls = wrapper.findAll(".group\\/form-control");

  expect(controls[0]?.find("p").exists()).toBe(true);
  expect(controls[1]?.find("p").exists()).toBe(false);
  await wrapper.setProps({ variant: "card" });
  expect(controls[0]?.find("p").exists()).toBe(false);
  expect(controls[1]?.find("p").exists()).toBe(false);
});

test("it should manage child selection and disable unchecked children at max", async () => {
  const wrapper = mount(CheckboxGroup, {
    props: { max: 1, modelValue: ["email"] },
    slots: {
      default: () => [
        h(Checkbox, { value: "email", endLabel: "Email" }),
        h(Checkbox, { value: "sms", endLabel: "SMS" }),
      ],
    },
  });

  expect(wrapper.props()).toHaveProperty("max", 1);
  const checkboxes = wrapper.findAll('input[type="checkbox"]');
  expect(checkboxes[0]?.attributes("name")).toBeDefined();
  expect(checkboxes[0]?.attributes("value")).toBe("email");
  expect((checkboxes[0]?.element as HTMLInputElement).checked).toBe(true);
  expect((checkboxes[1]?.element as HTMLInputElement).disabled).toBe(true);
  await checkboxes[0]?.setValue(false);

  expect(checkboxes).toHaveLength(2);
  expect(wrapper.emitted("update:modelValue")).toEqual([[[]]]);
});

test("it should preserve custom classes supplied as arrays and objects", () => {
  const wrapper = mount(CheckboxGroup, {
    attrs: { class: ["p-4", { "text-red-500": true }] },
  });

  expect(wrapper.classes()).toContain("p-4");
  expect(wrapper.element.tagName).toBe("FIELDSET");
  expect(wrapper.classes()).toContain("text-red-500");
});

test("it should allow a controlled checkbox without a value to select all", async () => {
  const wrapper = mount(
    defineComponent({
      setup() {
        const selected = ref<(number | string)[]>(["email"]);

        return () =>
          h(
            CheckboxGroup,
            {
              modelValue: selected.value,
              "onUpdate:modelValue": (values) => (selected.value = values),
            },
            () => [
              h(Checkbox, {
                endLabel: "Select all",
                modelValue: selected.value.length === 2,
                indeterminate: selected.value.length === 1,
                "onUpdate:modelValue": (checked) => {
                  selected.value = checked ? ["email", "sms"] : [];
                },
              }),
              h(Checkbox, { value: "email", endLabel: "Email" }),
              h(Checkbox, { value: "sms", endLabel: "SMS" }),
            ],
          );
      },
    }),
  );
  const checkboxes = wrapper.findAll('input[type="checkbox"]');

  await nextTick();
  expect((checkboxes[0]?.element as HTMLInputElement).indeterminate).toBe(true);
  await checkboxes[0]?.setValue(true);
  expect((checkboxes[2]?.element as HTMLInputElement).checked).toBe(true);
  await checkboxes[0]?.setValue(false);
  expect((checkboxes[2]?.element as HTMLInputElement).checked).toBe(false);
});

test("it should update card styles for grouped options", async () => {
  const wrapper = mount(CheckboxGroup, {
    props: { variant: "card" },
    slots: {
      default: () =>
        h(Checkbox, { value: "email", endLabel: "Email", class: "shadow-lg" }),
    },
  });

  const options = wrapper.findAll(".group\\/form-control");

  expect(options).toHaveLength(1);
  for (const option of options) {
    expect(option.classes()).toContain("border");
    expect(option.classes()).toContain("shadow-lg");
  }

  await wrapper.setProps({ variant: "default" });

  for (const option of options) {
    expect(option.classes()).not.toContain("border");
    expect(option.classes()).toContain("shadow-lg");
  }
});

test("it should preserve option order when a child becomes disabled", async () => {
  let firstDisabled = false;
  const wrapper = mount(CheckboxGroup, {
    props: { modelValue: ["third", "first"] },
    slots: {
      default: () => [
        h(Checkbox, {
          value: "first",
          endLabel: "First",
          disabled: firstDisabled,
        }),
        h(Checkbox, { value: "second", endLabel: "Second" }),
        h(Checkbox, { value: "third", endLabel: "Third" }),
      ],
    },
  });

  firstDisabled = true;
  await wrapper.setProps({ modelValue: ["third", "first"] });
  await wrapper.findAll('input[type="checkbox"]')[1]?.setValue(true);

  expect(wrapper.emitted("update:modelValue")).toEqual([
    [["first", "second", "third"]],
  ]);
});

test("it should inherit group size and color unless a child overrides them", () => {
  const wrapper = mount(CheckboxGroup, {
    props: { size: "lg", color: "secondary" },
    slots: {
      default: () => [
        h(Checkbox, { value: "email", endLabel: "Email" }),
        h(Checkbox, {
          size: "sm",
          value: "sms",
          endLabel: "SMS",
          color: "success",
        }),
      ],
    },
  });

  const inputs = wrapper.findAll('input[type="checkbox"]');
  const firstLabel = inputs[0]?.element.parentElement;
  const secondLabel = inputs[1]?.element.parentElement;

  expect(firstLabel?.classList.contains("ring-secondary-500/30")).toBe(true);
  expect(secondLabel?.classList.contains("ring-success-500/30")).toBe(true);
  expect(firstLabel?.querySelector("span")?.classList.contains("w-6")).toBe(
    true,
  );
  expect(secondLabel?.querySelector("span")?.classList.contains("w-4")).toBe(
    true,
  );
});

test("it should inherit group state and variant without adding a valueless checkbox to selection", async () => {
  const wrapper = mount(CheckboxGroup, {
    attrs: { "aria-describedby": "hint" },
    props: { error: true, variant: "card" },
    slots: {
      default: () => [
        h(Checkbox, {
          endLabel: "All",
          customProps: { input: { "aria-describedby": "extra" } },
        }),
        h(Checkbox, { value: "email", endLabel: "Email", variant: "default" }),
      ],
    },
  });
  const inputs = wrapper.findAll('input[type="checkbox"]');
  const options = wrapper.findAll(".group\\/form-control");

  expect(options[0]?.classes()).toContain("border");
  expect(options[1]?.classes()).not.toContain("border");
  expect(inputs[0]?.attributes("aria-invalid")).toBe("true");
  expect(inputs[0]?.attributes("aria-describedby")).toContain("hint");
  expect(inputs[0]?.attributes("aria-describedby")).toContain("extra");
  await inputs[0]?.setValue(true);
  expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  await wrapper.setProps({ variant: "default" });
  expect(options[0]?.classes()).not.toContain("border");
});
