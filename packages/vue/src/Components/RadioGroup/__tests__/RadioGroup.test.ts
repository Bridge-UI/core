// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { h } from "vue";

// ** Local Imports
import { mergeControlGroupOptionProps } from "@/Components/FormControl/controlGroup.utils";
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";

test("it should share the group name and update selection from child radios", async () => {
  const wrapper = mount(RadioGroup, {
    props: { name: "billing", modelValue: null },
    slots: {
      default: () => [
        h(Radio, { value: "monthly", endLabel: "Monthly" }),
        h(Radio, { value: "yearly", endLabel: "Yearly" }),
      ],
    },
  });

  const radios = wrapper.findAll('input[type="radio"]');
  await radios[0]?.setValue();

  expect(radios).toHaveLength(2);
  expect(radios[0]?.attributes("name")).toBe("billing");
  expect(radios[1]?.attributes("name")).toBe("billing");
  expect(wrapper.emitted("update:modelValue")).toEqual([["monthly"]]);
});

test("it should merge option props and deduplicate matching descriptions", () => {
  const result = mergeControlGroupOptionProps(
    { input: { title: "group", "aria-describedby": "shared group" } },
    { input: { title: "child", "aria-describedby": "shared child" } },
    "group-description",
  );

  expect(result.input.title).toBe("child");
  expect(result.input["aria-describedby"]).toBe(
    "group-description shared group child",
  );
});

test("it should apply card and custom classes to grouped radios", () => {
  const wrapper = mount(RadioGroup, {
    props: { variant: "card" },
    slots: {
      default: () =>
        h(Radio, { value: "monthly", class: "shadow-lg", endLabel: "Monthly" }),
    },
  });
  const option = wrapper.find(".group\\/form-control");

  expect(option.classes()).toContain("border");
  expect(option.classes()).toContain("shadow-lg");
});
