// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { h, nextTick, ref } from "vue";

// ** Local Imports
import { Switch } from "@/Components/Switch";
import { SwitchGroup } from "@/Components/SwitchGroup";

test("it should share the group name and update values from child switches", async () => {
  const wrapper = mount(SwitchGroup, {
    props: { modelValue: [] },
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
  expect(wrapper.emitted("update:modelValue")).toEqual([[["orders"]]]);
  expect(switches[0]?.attributes("name")).toBe(switches[1]?.attributes("name"));
});

test("it should apply card and custom classes to grouped switches", () => {
  const wrapper = mount(SwitchGroup, {
    props: { variant: "card" },
    slots: {
      default: () =>
        h(Switch, { value: "orders", endLabel: "Orders", class: "shadow-lg" }),
    },
  });
  const option = wrapper.find(".group\\/form-control");

  expect(option.classes()).toContain("border");
  expect(option.classes()).toContain("shadow-lg");
});

test("it should preserve label placement and omit dividers in both variants", async () => {
  const wrapper = mount(SwitchGroup, {
    slots: {
      default: () => [
        h(Switch, { value: "start", startLabel: "Start" }),
        h(Switch, { value: "end", endLabel: "End" }),
      ],
    },
  });
  const switches = wrapper.findAll('input[role="switch"]');

  const endRow = switches[1]?.element.parentElement?.parentElement;
  const startRow = switches[0]?.element.parentElement?.parentElement;

  const options = [startRow?.parentElement, endRow?.parentElement];

  expect(endRow?.lastElementChild?.textContent).toBe("End");
  expect(startRow?.firstElementChild?.textContent).toBe("Start");
  expect(endRow?.classList.contains("justify-between")).toBe(false);
  expect(startRow?.classList.contains("justify-between")).toBe(false);

  for (const option of options) {
    expect(option?.classList.contains("border-b")).toBe(false);
    expect(option?.classList.contains("last:border-b-0")).toBe(false);
  }

  await wrapper.setProps({ variant: "card" });

  for (const option of options) {
    expect(option?.classList.contains("border")).toBe(true);
    expect(option?.classList.contains("last:border-b-0")).toBe(false);
  }
});

test("it should apply child row customization", () => {
  const wrapper = mount(SwitchGroup, {
    slots: {
      default: () =>
        h(Switch, {
          value: "orders",
          endLabel: "Orders",
          customProps: { row: { class: "justify-end" } },
        }),
    },
  });

  const row = wrapper.find('input[role="switch"]').element.parentElement
    ?.parentElement;

  expect(row?.classList.contains("justify-end")).toBe(true);
});

test("it should preserve option order when a child becomes disabled", async () => {
  let firstDisabled = false;
  const wrapper = mount(SwitchGroup, {
    props: { modelValue: ["third", "first"] },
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
  await wrapper.setProps({ modelValue: ["third", "first"] });
  await wrapper.findAll('input[type="checkbox"]')[1]?.setValue(true);

  expect(wrapper.emitted("update:modelValue")).toEqual([
    [["first", "second", "third"]],
  ]);
});

test("it should unregister the previous option when its value changes", async () => {
  let firstValue = "first";
  const wrapper = mount(SwitchGroup, {
    props: { modelValue: ["first", "third"] },
    slots: {
      default: () => [
        h(Switch, { value: firstValue, endLabel: "First" }),
        h(Switch, { value: "second", endLabel: "Second" }),
        h(Switch, { value: "third", endLabel: "Third" }),
      ],
    },
  });

  firstValue = "updated";
  await wrapper.setProps({ modelValue: ["first", "third"] });
  await wrapper.findAll('input[type="checkbox"]')[1]?.setValue(true);

  expect(wrapper.emitted("update:modelValue")).toEqual([
    [["second", "third", "first"]],
  ]);
});

test("it should keep selected values without a rendered option", async () => {
  const wrapper = mount(SwitchGroup, {
    props: { modelValue: ["email", "sms"] },
    slots: {
      default: () => [
        h(Switch, { value: "email", endLabel: "Email" }),
        h(Switch, { value: "push", endLabel: "Push" }),
      ],
    },
  });

  await wrapper.findAll("input")[1]?.setValue(true);

  expect(wrapper.emitted("update:modelValue")).toEqual([
    [["email", "push", "sms"]],
  ]);
});

test("it should emit values in the rendered order when an option mounts later", async () => {
  const showSms = ref(false);

  const wrapper = mount(SwitchGroup, {
    props: { modelValue: ["email", "push"] },
    slots: {
      default: () => [
        h(Switch, { key: "email", value: "email", endLabel: "Email" }),
        showSms.value
          ? h(Switch, { key: "sms", value: "sms", endLabel: "SMS" })
          : null,
        h(Switch, { key: "push", value: "push", endLabel: "Push" }),
      ],
    },
  });

  showSms.value = true;
  await nextTick();
  await wrapper.findAll("input")[1]?.setValue(true);

  expect(wrapper.emitted("update:modelValue")).toEqual([
    [["email", "sms", "push"]],
  ]);
});

test("it should keep option descriptions when the group is invalid", () => {
  const wrapper = mount(SwitchGroup, {
    props: { error: true },
    slots: {
      default: () =>
        h(Switch, {
          value: "email",
          endLabel: "Email",
          description: "Daily summary",
        }),
    },
  });
  const input = wrapper.find("input");

  expect(wrapper.text()).toContain("Daily summary");
  expect(input.attributes("aria-invalid")).toBe("true");
  expect(input.attributes("aria-describedby")).toBe(
    `${input.attributes("id")}-description`,
  );
});

test("it should name the group with its label and mark it as required", () => {
  const wrapper = mount(SwitchGroup, {
    props: { label: "Type", required: true },
    slots: { default: () => h(Switch, { value: "order", endLabel: "Order" }) },
  });

  expect(wrapper.find("legend").text()).toBe("Type*");
  expect(wrapper.attributes("aria-required")).toBeUndefined();
});

test("it should replace the group description with its error message", async () => {
  const wrapper = mount(SwitchGroup, {
    props: { description: "Pick one", errorMessage: "Required field" },
    slots: { default: () => h(Switch, { value: "order", endLabel: "Order" }) },
  });
  const option = wrapper.find("input");
  const description = wrapper.find("p");

  expect(description.text()).toBe("Pick one");
  expect(wrapper.text()).not.toContain("Required field");
  expect(option.attributes("aria-describedby")).toBe(description.element.id);
  expect(wrapper.attributes("aria-describedby")).toBe(description.element.id);

  await wrapper.setProps({ error: true });
  const message = wrapper.find("p");

  expect(message.text()).toBe("Required field");
  expect(wrapper.text()).not.toContain("Pick one");
  expect(option.attributes("aria-describedby")).toBe(message.element.id);
  expect(wrapper.attributes("aria-describedby")).toBe(message.element.id);
});
