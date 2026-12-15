// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { h } from "vue";

// ** Local Imports
import { Switch } from "@/Components/Switch";
import { SwitchGroup } from "@/Components/SwitchGroup";

test("it should share the group name and update values from child switches", async () => {
  const wrapper = mount(SwitchGroup, {
    props: { modelValue: [], label: "Notifications" },
    slots: {
      default: () => [
        h(Switch, { value: "orders", endLabel: "Orders" }),
        h(Switch, { value: "stock", endLabel: "Stock" }),
      ],
    },
  });

  const switches = wrapper.findAll('input[type="checkbox"]');
  await switches[0]?.setValue(true);

  expect(switches).toHaveLength(2);
  expect(switches[0]?.attributes("name")).toBe(switches[1]?.attributes("name"));
  expect(wrapper.emitted("update:modelValue")).toEqual([[["orders"]]]);
});

test("it should preserve option order when a child becomes disabled", async () => {
  let firstDisabled = false;
  const wrapper = mount(SwitchGroup, {
    props: { label: "Before", modelValue: ["third", "first"] },
    slots: {
      default: () => [
        h(Switch, {
          value: "first",
          endLabel: "First",
          disabled: firstDisabled,
        }),
        h(Switch, { value: "second", endLabel: "Second" }),
        h(Switch, { value: "third", endLabel: "Third" }),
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

test("it should unregister the previous option when its value changes", async () => {
  let firstValue = "first";
  const wrapper = mount(SwitchGroup, {
    props: { label: "Before", modelValue: ["first", "third"] },
    slots: {
      default: () => [
        h(Switch, { value: firstValue, endLabel: "First" }),
        h(Switch, { value: "second", endLabel: "Second" }),
        h(Switch, { value: "third", endLabel: "Third" }),
      ],
    },
  });

  firstValue = "updated";
  await wrapper.setProps({ label: "After" });
  await wrapper.findAll('input[type="checkbox"]')[1]?.setValue(true);

  expect(wrapper.emitted("update:modelValue")).toEqual([[["second", "third"]]]);
});
