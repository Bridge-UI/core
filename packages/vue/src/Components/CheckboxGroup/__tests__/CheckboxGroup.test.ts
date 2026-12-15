// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { h, nextTick } from "vue";

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";

test("it should manage child selection and disable unchecked children at max", async () => {
  const wrapper = mount(CheckboxGroup, {
    props: { max: 1, label: "Channels", modelValue: ["email"] },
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
    props: {
      classes: { root: "rounded-lg" },
      customProps: { fieldset: { class: { "border-2": true } } },
    },
  });

  expect(wrapper.classes()).toContain("p-4");
  expect(wrapper.classes()).toContain("border-2");
  expect(wrapper.classes()).toContain("rounded-lg");
  expect(wrapper.classes()).toContain("text-red-500");
});

test("it should allow custom option classes to override the orientation", () => {
  const wrapper = mount(CheckboxGroup, {
    props: {
      classes: {
        options:
          "grid grid-cols-1 sm:grid-cols-[repeat(var(--bridge-control-group-columns),minmax(0,1fr))]",
      },
    },
  });
  const options = wrapper.find("[data-variant]");

  expect(options.classes()).toContain("grid");
  expect(options.classes()).not.toContain("flex");
});

test("it should select enabled child checkboxes with selectAll", async () => {
  const wrapper = mount(CheckboxGroup, {
    props: { modelValue: [], selectAll: "Select all" },
    slots: {
      default: () => [
        h(Checkbox, { value: "email", endLabel: "Email" }),
        h(Checkbox, { value: "sms", disabled: true, endLabel: "SMS" }),
      ],
    },
  });

  await nextTick();
  const checkboxes = wrapper.findAll('input[type="checkbox"]');
  expect(checkboxes).toHaveLength(3);
  expect((checkboxes[0]?.element as HTMLInputElement).disabled).toBe(false);
  await checkboxes[0]?.setValue(true);

  expect(wrapper.emitted("update:modelValue")).toEqual([[["email"]]]);
});

test("it should preserve option order when a child becomes disabled", async () => {
  let firstDisabled = false;
  const wrapper = mount(CheckboxGroup, {
    props: { label: "Before", modelValue: ["third", "first"] },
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
  await wrapper.setProps({ label: "After" });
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
