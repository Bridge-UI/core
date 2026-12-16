// ** External Imports
import { flushPromises, mount } from "@vue/test-utils";
import { expect, test, vi } from "vitest";
import { h } from "vue";

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";

test("it should apply the card variant outside a group", () => {
  const wrapper = mount(Checkbox, { props: { variant: "card" } });

  expect(wrapper.find(".group\\/form-control").classes()).toContain("border");
  expect(
    wrapper.find('input[type="checkbox"]').attributes("variant"),
  ).toBeUndefined();
});

test("it should toggle from the card surface but not interactive content", async () => {
  const wrapper = mount(Checkbox, {
    attachTo: document.body,
    slots: { description: '<a href="#help">Help</a>' },
    props: { variant: "card", modelValue: false, endLabel: "Email" },
  });
  const input = wrapper.find('input[type="checkbox"]');

  await wrapper.find("a").trigger("click");
  expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  await wrapper.find(".group\\/form-control").trigger("click");
  expect((input.element as HTMLInputElement).checked).toBe(true);
  expect(wrapper.emitted("update:modelValue")).toEqual([[true]]);
  await wrapper.setProps({ modelValue: true });
  await wrapper.find("label").trigger("click");
  expect((input.element as HTMLInputElement).checked).toBe(false);
  expect(wrapper.emitted("update:modelValue")).toEqual([[true], [false]]);
  wrapper.unmount();
});

test("it should not toggle a disabled or readonly card", async () => {
  const wrapper = mount(Checkbox, {
    props: { disabled: true, variant: "card" },
  });

  const input = wrapper.find('input[type="checkbox"]');

  await wrapper.find(".group\\/form-control").trigger("click");
  expect((input.element as HTMLInputElement).checked).toBe(false);
  await wrapper.setProps({ readonly: true, disabled: false });
  await wrapper.find(".group\\/form-control").trigger("click");
  expect((input.element as HTMLInputElement).checked).toBe(false);
});

test("it should call the card root handler once and honor preventDefault", async () => {
  const onClick = vi.fn();
  const wrapper = mount(Checkbox, {
    attachTo: document.body,
    props: { variant: "card", customProps: { root: { onClick } } },
  });
  const input = wrapper.find('input[type="checkbox"]');

  await wrapper.find(".group\\/form-control").trigger("click");
  expect(onClick).toHaveBeenCalledTimes(1);
  expect((input.element as HTMLInputElement).checked).toBe(true);
  await wrapper.setProps({
    customProps: {
      root: { onClick: (event: Event) => event.preventDefault() },
    },
  });
  await wrapper.find(".group\\/form-control").trigger("click");
  expect((input.element as HTMLInputElement).checked).toBe(true);
  wrapper.unmount();
});

test("it should render a checkbox control", () => {
  const wrapper = mount(Checkbox, {
    props: { endLabel: "Accept terms" },
  });

  expect(wrapper.find('input[type="checkbox"]').exists()).toBe(true);
});

test("it should render end label when endLabel prop is provided", () => {
  const wrapper = mount(Checkbox, {
    props: { endLabel: "Accept terms" },
  });

  expect(wrapper.text()).toContain("Accept terms");
});

test("it should render description when description prop is provided", () => {
  const wrapper = mount(Checkbox, {
    props: {
      endLabel: "Accept",
      description: "You must accept to continue",
    },
  });

  expect(wrapper.text()).toContain("You must accept to continue");
});

test("it should render error message when error is set", () => {
  const wrapper = mount(Checkbox, {
    props: {
      error: true,
      endLabel: "Accept",
      errorMessage: "Required",
    },
  });

  expect(wrapper.text()).toContain("Required");
});

test("it should apply disabled on the input when disabled", () => {
  const wrapper = mount(Checkbox, {
    props: { disabled: true, endLabel: "Accept" },
  });

  expect(
    wrapper.find('input[type="checkbox"]').attributes("disabled"),
  ).toBeDefined();
});

test("it should set aria-invalid when error is set", () => {
  const wrapper = mount(Checkbox, {
    props: { error: true, endLabel: "Accept" },
  });

  expect(
    wrapper.find('input[type="checkbox"]').attributes("aria-invalid"),
  ).toBe("true");
});

test("it should emit update:modelValue when toggled", async () => {
  const wrapper = mount(Checkbox, {
    props: { modelValue: false, endLabel: "Accept" },
  });

  await wrapper.find('input[type="checkbox"]').setValue(true);

  expect(wrapper.emitted("update:modelValue")).toEqual([[true]]);
});

test("it should not toggle when readonly", async () => {
  const wrapper = mount(Checkbox, {
    props: { readonly: true, modelValue: false, endLabel: "Accept" },
  });

  const input = wrapper.find('input[type="checkbox"]');

  (input.element as HTMLInputElement).click();
  await wrapper.vm.$nextTick();

  expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  expect((input.element as HTMLInputElement).checked).toBe(false);
});

test("it should reflect checked state from modelValue", () => {
  const wrapper = mount(Checkbox, {
    props: { modelValue: true, endLabel: "Accept" },
  });

  expect(
    (wrapper.find('input[type="checkbox"]').element as HTMLInputElement)
      .checked,
  ).toBe(true);
});

test("it should set indeterminate on the native input when indeterminate is true", async () => {
  const wrapper = mount(Checkbox, {
    props: { modelValue: false, indeterminate: true, endLabel: "Select all" },
  });

  await wrapper.vm.$nextTick();

  expect(
    (wrapper.find('input[type="checkbox"]').element as HTMLInputElement)
      .indeterminate,
  ).toBe(true);
});

test("it should start checked when defaultChecked is set without v-model", () => {
  const wrapper = mount(Checkbox, {
    props: { endLabel: "Accept", defaultChecked: true },
  });

  expect(
    (wrapper.find('input[type="checkbox"]').element as HTMLInputElement)
      .checked,
  ).toBe(true);
});

test("it should toggle freely when defaultChecked is set without v-model", async () => {
  const wrapper = mount(Checkbox, {
    props: { endLabel: "Accept", defaultChecked: true },
  });

  await wrapper.find('input[type="checkbox"]').setValue(false);

  expect(
    (wrapper.find('input[type="checkbox"]').element as HTMLInputElement)
      .checked,
  ).toBe(false);
});

test("it should ignore defaultChecked when modelValue is bound", () => {
  const wrapper = mount(Checkbox, {
    props: { modelValue: false, endLabel: "Accept", defaultChecked: true },
  });

  expect(
    (wrapper.find('input[type="checkbox"]').element as HTMLInputElement)
      .checked,
  ).toBe(false);
});

test("it should not forward defaultChecked to the native input", () => {
  const wrapper = mount(Checkbox, {
    props: { endLabel: "Accept", defaultChecked: true },
  });

  expect(
    wrapper.find('input[type="checkbox"]').attributes("defaultchecked"),
  ).toBeUndefined();
});

test("it should link end label to control id", () => {
  const wrapper = mount(Checkbox, {
    attrs: { controlId: "terms-checkbox" },
    props: { endLabel: "Accept", controlId: "terms-checkbox" },
  });

  const inputId = wrapper.find('input[type="checkbox"]').attributes("id");

  expect(wrapper.find(`label[for="${inputId}"]`).exists()).toBe(true);
});

test("it should forward fallthrough attrs only to the checkbox input", () => {
  const wrapper = mount(Checkbox, {
    attrs: {
      id: "field-attrs",
      name: "field-attrs",
      "data-test": "field-attrs",
      "aria-describedby": "field-help",
    },
  });

  const control = wrapper.find('input[type="checkbox"]');
  const tagged = wrapper.findAll('[data-test="field-attrs"]');

  expect(tagged).toHaveLength(1);
  expect(tagged[0]?.element).toBe(control.element);
  expect(control.attributes("id")).toBe("field-attrs");
  expect(control.attributes("name")).toBe("field-attrs");
  expect(wrapper.findAll("#field-attrs")).toHaveLength(1);
  expect(control.attributes("aria-describedby")).toBe("field-help");
});

test("it should apply class and style to the root, not the checkbox input", () => {
  const wrapper = mount(Checkbox, {
    attrs: { class: "field-root", style: "width: 240px" },
  });

  const root = wrapper.find(".field-root");
  const control = wrapper.find('input[type="checkbox"]');

  expect(control.attributes("style")).toBeUndefined();
  expect(control.classes()).not.toContain("field-root");
  expect(root.element.contains(control.element)).toBe(true);
  expect(root.attributes("style")).toContain("width: 240px");
});

test("it should keep a consumer aria-describedby next to the description id", () => {
  const wrapper = mount(Checkbox, {
    props: { endLabel: "Accept", description: "Helper" },
    attrs: { id: "field-id", "aria-describedby": "field-help" },
  });

  expect(
    wrapper.find('input[type="checkbox"]').attributes("aria-describedby"),
  ).toBe("field-id-description field-help");
});

test("it should not render FormControl props as attributes on the checkbox input", () => {
  const wrapper = mount(Checkbox, {
    props: { error: true, endLabel: "Accept", description: "Helper" },
  });

  const control = wrapper.find('input[type="checkbox"]');

  expect(control.attributes("error")).toBeUndefined();
  expect(control.attributes("endlabel")).toBeUndefined();
  expect(control.attributes("description")).toBeUndefined();
  expect(control.attributes("hideerrormessage")).toBeUndefined();
});

test("it should let classes.root override the card classes", () => {
  const wrapper = mount(Checkbox, {
    props: { variant: "card", classes: { root: "p-6" } },
  });

  expect(wrapper.classes()).toContain("p-6");
  expect(wrapper.classes()).not.toContain("p-3");
});

test("it should restore the native state when the parent rejects the change", async () => {
  const wrapper = mount(Checkbox, {
    props: { modelValue: false, "onUpdate:modelValue": () => {} },
  });

  await wrapper.find("input").setValue(true);

  expect(wrapper.find("input").element.checked).toBe(false);
});

test("it should follow the color and the invalid state in the card", async () => {
  const wrapper = mount(Checkbox, {
    props: { variant: "card", color: "success" },
  });
  const card = wrapper.find(".group\\/form-control");

  expect(card.attributes("class")).not.toContain("primary");
  expect(card.classes()).toContain("data-checked:border-success-500");

  await wrapper.setProps({ error: true });
  expect(card.classes()).toContain("data-checked:border-error-500");
});

test("it should stay indeterminate when the parent rejects the change", async () => {
  const wrapper = mount(Checkbox, {
    attachTo: document.body,
    props: {
      modelValue: false,
      indeterminate: true,
      "onUpdate:modelValue": () => {},
    },
  });
  const input = wrapper.find("input").element;

  input.click();
  await flushPromises();

  expect(input.checked).toBe(false);
  expect(input.indeterminate).toBe(true);
  wrapper.unmount();
});

test("it should mark the card only while its own control is checked", async () => {
  const wrapper = mount(Checkbox, {
    props: { variant: "card" },
    slots: { description: () => h("select", [h("option", "Monthly")]) },
  });
  const card = wrapper.find(".group\\/form-control");

  expect(card.attributes("data-checked")).toBeUndefined();

  await wrapper.find("input").setValue(true);
  expect(card.attributes("data-checked")).toBeDefined();
});

test("it should not show a pointer on a readonly card", async () => {
  const wrapper = mount(Checkbox, { props: { variant: "card" } });

  expect(wrapper.classes()).toContain("cursor-pointer");

  await wrapper.setProps({ readonly: true });
  expect(wrapper.classes()).not.toContain("cursor-pointer");
});

test.each(["card", "default"] as const)(
  "it should call every root click listener in the %s variant",
  async (variant) => {
    const first = vi.fn();
    const second = vi.fn();

    const wrapper = mount(Checkbox, {
      props: {
        variant,
        customProps: { root: { onClick: [first, second] as never } },
      },
    });

    await wrapper.trigger("click");

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  },
);
