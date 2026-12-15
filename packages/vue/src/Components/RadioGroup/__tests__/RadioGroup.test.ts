// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { h } from "vue";

// ** Local Imports
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";

test("it should share the group name and update selection from child radios", async () => {
  const wrapper = mount(RadioGroup, {
    props: { name: "billing", label: "Billing", modelValue: null },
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
