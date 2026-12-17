// ** External Imports
import { flushPromises, mount } from "@vue/test-utils";
import { expect, test, vi } from "vitest";
import { h, nextTick } from "vue";

// ** Local Imports
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";
import { BridgeUIProvider } from "@/Provider";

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

test("it should require a radio without marking its label", () => {
  const wrapper = mount(RadioGroup, {
    slots: {
      default: () =>
        h(Radio, {
          required: true,
          value: "monthly",
          endLabel: "Monthly",
          customProps: { endLabel: { required: false } },
        }),
    },
  });

  expect(wrapper.text()).not.toContain("*");
  expect(wrapper.attributes("role")).toBe("radiogroup");
  expect(wrapper.find("input").element.required).toBe(true);
});

test("it should keep option descriptions when the group is invalid", () => {
  const wrapper = mount(RadioGroup, {
    props: { error: true },
    slots: {
      default: () =>
        h(Radio, {
          value: "monthly",
          endLabel: "Monthly",
          description: "Billed monthly",
        }),
    },
  });

  expect(wrapper.text()).toContain("Billed monthly");
  expect(wrapper.find("input").attributes("aria-invalid")).toBe("true");
});

test("it should replace the description with an error message passed to the option", () => {
  const wrapper = mount(RadioGroup, {
    props: { error: true },
    slots: {
      default: () => [
        h(Radio, {
          value: "monthly",
          endLabel: "Monthly",
          description: "Billed monthly",
          errorMessage: "Not available",
        }),
        h(Radio, {
          value: "yearly",
          endLabel: "Yearly",
          description: "Billed yearly",
        }),
      ],
    },
  });

  expect(wrapper.text()).toContain("Not available");
  expect(wrapper.text()).toContain("Billed yearly");
  expect(wrapper.text()).not.toContain("Billed monthly");
});

test("it should restore the selected radio when the parent rejects the change", async () => {
  const wrapper = mount(RadioGroup, {
    attachTo: document.body,
    props: { modelValue: "monthly", "onUpdate:modelValue": () => {} },
    slots: {
      default: () => [
        h(Radio, { value: "monthly", endLabel: "Monthly" }),
        h(Radio, { value: "yearly", endLabel: "Yearly" }),
      ],
    },
  });
  const [monthly, yearly] = wrapper.findAll("input").map((input) => {
    return input.element;
  });

  yearly?.click();
  await nextTick();
  expect(monthly?.checked).toBe(true);
  expect(yearly?.checked).toBe(false);

  yearly?.click();
  expect(wrapper.emitted("update:modelValue")).toHaveLength(2);
  wrapper.unmount();
});

test("it should match the selected value regardless of its type", () => {
  const wrapper = mount(RadioGroup, {
    props: { modelValue: "1" },
    slots: { default: () => h(Radio, { value: 1, endLabel: "One" }) },
  });

  expect(wrapper.find("input").element.checked).toBe(true);
});

test("it should expose the readonly state on the group", () => {
  const wrapper = mount(RadioGroup, { props: { readonly: true } });

  expect(wrapper.attributes("aria-readonly")).toBe("true");
});

test("it should restore the selection of cards inside a shadow root", async () => {
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "open" });
  const target = document.createElement("div");
  const errorHandler = vi.fn();

  root.append(target);
  document.body.append(host);

  const wrapper = mount(RadioGroup, {
    attachTo: target,
    global: { config: { errorHandler } },
    props: {
      variant: "card",
      modelValue: "monthly",
      "onUpdate:modelValue": () => {},
    },
    slots: {
      default: () => [
        h(Radio, { value: "monthly" }),
        h(Radio, { value: "yearly" }),
      ],
    },
  });
  const [monthly, yearly] = wrapper.findAll("input").map((input) => {
    return input.element;
  });

  await wrapper.findAll(".group\\/form-control")[1]?.trigger("click");
  await flushPromises();

  expect(yearly?.checked).toBe(false);
  expect(monthly?.checked).toBe(true);
  expect(errorHandler).not.toHaveBeenCalled();
  wrapper.unmount();
  host.remove();
});

test("it should name the group with its label and mark it as required", () => {
  const wrapper = mount(RadioGroup, {
    props: { label: "Type", required: true },
    slots: { default: () => h(Radio, { value: "order", endLabel: "Order" }) },
  });

  expect(wrapper.find("legend").text()).toBe("Type*");
  expect(wrapper.attributes("aria-required")).toBe("true");
});

test("it should replace the group description with its error message", async () => {
  const wrapper = mount(RadioGroup, {
    props: { description: "Pick one", errorMessage: "Required field" },
    slots: { default: () => h(Radio, { value: "order", endLabel: "Order" }) },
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

test("it should keep the description and the ids set on an invalid group without a message", () => {
  const wrapper = mount(RadioGroup, {
    attrs: { "aria-describedby": "hint" },
    props: { error: true, description: "Pick one" },
  });

  expect(wrapper.attributes("aria-describedby")).toBe(
    `hint ${wrapper.find("p").element.id}`,
  );
});

test("it should render the slots instead of the label and the message", () => {
  const wrapper = mount(RadioGroup, {
    props: { error: true, label: "Type", errorMessage: "Required field" },
    slots: {
      label: () => h("b", "Kind"),
      errorMessage: () => h("i", "Pick a kind"),
    },
  });

  expect(wrapper.find("p").text()).toBe("Pick a kind");
  expect(wrapper.find("legend").text()).toBe("Kind");
});

test("it should size the legend like the options configured in the provider", () => {
  const wrapper = mount(BridgeUIProvider, {
    slots: { default: () => h(RadioGroup, { label: "Type" }) },
    props: { components: { Radio: { defaultProps: { size: "sm" } } } },
  });

  expect(wrapper.find("legend").classes()).toContain("text-xs");
});
