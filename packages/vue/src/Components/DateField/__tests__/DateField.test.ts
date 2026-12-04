// ** External Imports
import { flushPromises, mount } from "@vue/test-utils";
import { isNil } from "es-toolkit/compat";
import { afterEach, expect, test, vi } from "vitest";
import { h } from "vue";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { DateField } from "@/Components/DateField";

afterEach(async () => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount();
  }

  await flushPromises();
  resetLayerStackForTests();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

const mountedWrappers: Array<ReturnType<typeof mount>> = [];

function mountDateField(optionsArg: Parameters<typeof mount>[1] = {}) {
  const wrapper = mount(DateField, {
    attachTo: document.body,
    ...optionsArg,
    props: {
      ...(optionsArg.props ?? {}),
      "onUpdate:modelValue": (value: unknown) => {
        wrapper.setProps({ modelValue: value });
      },
    },
  });

  mountedWrappers.push(wrapper);

  return wrapper;
}

test("it should render a text input", () => {
  const wrapper = mountDateField();

  expect(wrapper.find("input").exists()).toBe(true);
});

test("it should keep the input read-only by default", () => {
  const wrapper = mountDateField();

  expect((wrapper.find("input").element as HTMLInputElement).readOnly).toBe(
    true,
  );
});

test("it should unlock the input when editable is set", () => {
  const wrapper = mountDateField({
    props: { editable: true },
  });

  expect((wrapper.find("input").element as HTMLInputElement).readOnly).toBe(
    false,
  );
});

test("it should open the picker on focus", async () => {
  mountDateField({
    props: { defaultValue: new Date(2021, 4, 21) },
  });

  const input = document.body.querySelector("input");

  expect(input).not.toBeNull();

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  expect(
    document.body.querySelector('[aria-label="Select year"]'),
  ).not.toBeNull();
});

test("it should not open the picker on focus when readonly", async () => {
  mountDateField({
    props: { readonly: true, defaultValue: new Date(2021, 4, 21) },
  });

  const input = document.body.querySelector("input");

  expect(input).not.toBeNull();

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  expect(document.body.querySelector('[role="menu"]')).toBeNull();
});

test("it should keep picker chrome inside an unstyled menu overlay", async () => {
  mountDateField({
    props: { rounded: "full", defaultValue: new Date(2021, 4, 21) },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  const menu = document.body.querySelector('[role="menu"]');

  expect(menu?.className).toContain("rounded-none");
  expect(menu?.className).toContain("bg-transparent");
  expect(menu?.firstElementChild?.className).toContain("bg-white");
  expect(menu?.firstElementChild?.className).toContain("rounded-panel-full");
});

test("it should call change when a day is selected", async () => {
  const onChange = vi.fn();

  mountDateField({
    props: {
      onChange,
      defaultValue: new Date(2021, 4, 1),
    },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  const day = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "21",
  );

  day?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(onChange).toHaveBeenCalled();
});

test("it should close the overlay after Apply when showFooter is set", async () => {
  const onApply = vi.fn();
  const onChange = vi.fn();
  const onClose = vi.fn();

  mountDateField({
    props: {
      onApply,
      onClose,
      onChange,
      showFooter: true,
      defaultValue: new Date(2021, 4, 1),
    },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  const day = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "21",
  );

  day?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(onChange).not.toHaveBeenCalled();

  const apply = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "Apply",
  );

  apply?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(onApply).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(
    Array.from(document.body.querySelectorAll("button")).some(
      (node) => node.textContent === "Apply",
    ),
  ).toBe(false);
});

test("it should close the overlay after Cancel without applying", async () => {
  const onChange = vi.fn();
  const onCancel = vi.fn();
  const onClose = vi.fn();

  mountDateField({
    props: {
      onClose,
      onChange,
      onCancel,
      showFooter: true,
      defaultValue: new Date(2021, 4, 1),
    },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  const day = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "21",
  );

  day?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  const cancel = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "Cancel",
  );

  cancel?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onChange).not.toHaveBeenCalled();
  expect(
    Array.from(document.body.querySelectorAll("button")).some(
      (node) => node.textContent === "Cancel",
    ),
  ).toBe(false);
});

test("it should pass color to the nested DatePicker", async () => {
  mountDateField({
    props: {
      color: "secondary",
      defaultValue: new Date(2021, 4, 21),
    },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  const day = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "15",
  );

  expect(day).toBeTruthy();
  expect(String(day?.className)).toMatch(/secondary/);
});

test("it should show the clear control when a value is present", () => {
  mountDateField({
    props: { clearable: true, defaultValue: new Date(2021, 4, 21) },
  });

  expect(document.body.querySelector('[aria-label="Clear"]')).not.toBeNull();
});

test("it should not show the clear control when there is no value", () => {
  mountDateField();

  expect(document.body.querySelector('[aria-label="Clear"]')).toBeNull();
});

test("it should emit change and clear when the clear control is clicked", async () => {
  const onChange = vi.fn();
  const onClear = vi.fn();

  mountDateField({
    props: {
      onClear,
      onChange,
      clearable: true,
      defaultValue: new Date(2021, 4, 21),
    },
  });

  const clearControl = document.body.querySelector('[aria-label="Clear"]');

  clearControl?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(onChange).toHaveBeenCalledWith(null);
  expect(onClear).toHaveBeenCalled();
});

test("it should not show the clear control when clearable is false", () => {
  mountDateField({
    props: { clearable: false, defaultValue: new Date(2021, 4, 21) },
  });

  expect(document.body.querySelector('[aria-label="Clear"]')).toBeNull();
});

test("it should fill the picker in a drawer overlay by default", async () => {
  mountDateField({
    props: {
      overlay: "drawer",
      defaultValue: new Date(2021, 4, 21),
      customProps: { drawer: { transition: "none" } },
    },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  const yearButton = document.body.querySelector('[aria-label="Select year"]');
  const picker = yearButton?.closest(".shadow-none");

  expect(picker).not.toBeNull();
  expect(picker?.className).toContain("w-full");
  expect(picker?.className).not.toContain("w-fit");
  expect(picker?.className).toContain("overflow-visible");
});

test("it should open a dialog when overlay is modal", async () => {
  mountDateField({
    props: {
      overlay: "modal",
      defaultValue: new Date(2021, 4, 21),
      customProps: { modal: { transition: "none" } },
    },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
});

test("it should show footer actions when overlay is modal", async () => {
  mountDateField({
    props: {
      overlay: "modal",
      defaultValue: new Date(2021, 4, 1),
      customProps: { modal: { transition: "none" } },
    },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  expect(
    Array.from(document.body.querySelectorAll("button")).some(
      (node) => node.textContent === "Apply",
    ),
  ).toBe(true);
  expect(
    Array.from(document.body.querySelectorAll("button")).some(
      (node) => node.textContent === "Cancel",
    ),
  ).toBe(true);
});

test("it should apply the value and close the modal overlay after Apply", async () => {
  const onChange = vi.fn();

  mountDateField({
    props: {
      onChange,
      overlay: "modal",
      defaultValue: new Date(2021, 4, 1),
      customProps: { modal: { transition: "none" } },
    },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  const day = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "21",
  );

  day?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  const apply = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "Apply",
  );

  apply?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(onChange).toHaveBeenCalled();
  expect(document.body.querySelector('[role="dialog"]')).toBeNull();
});

test("it should close the modal overlay after Cancel without applying", async () => {
  const onChange = vi.fn();

  mountDateField({
    props: {
      onChange,
      overlay: "modal",
      defaultValue: new Date(2021, 4, 1),
      customProps: { modal: { transition: "none" } },
    },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  const day = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "21",
  );

  day?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  const cancel = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "Cancel",
  );

  cancel?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(onChange).not.toHaveBeenCalled();
  expect(document.body.querySelector('[role="dialog"]')).toBeNull();
});

test("it should close the modal overlay when clicking outside the picker", async () => {
  mountDateField({
    props: {
      overlay: "modal",
      defaultValue: new Date(2021, 4, 21),
      customProps: { modal: { transition: "none" } },
    },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();

  const wrapper = document.body.querySelector(
    '[data-modal-part="overlay"]',
  )?.nextElementSibling;

  expect(wrapper).not.toBeNull();

  wrapper?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(document.body.querySelector('[role="dialog"]')).toBeNull();
});

test("it should close the modal overlay from a custom footer apply", async () => {
  const onChange = vi.fn();

  mountDateField({
    props: {
      onChange,
      overlay: "modal",
      defaultValue: new Date(2021, 4, 1),
      customProps: { modal: { transition: "none" } },
    },
    slots: {
      footer: (props: { apply: () => void }) => {
        return h("button", { type: "button", onClick: props.apply }, "Save");
      },
    },
  });

  const input = document.body.querySelector("input");

  input?.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
  await flushPromises();

  const day = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "21",
  );

  day?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  const save = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "Save",
  );

  save?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(onChange).toHaveBeenCalled();
  expect(document.body.querySelector('[role="dialog"]')).toBeNull();
});

test("it should format the input at month granularity", () => {
  const wrapper = mountDateField({
    props: { granularity: "month", modelValue: new Date(2021, 8, 20) },
  });

  expect((wrapper.find("input").element as HTMLInputElement).value).toBe(
    "September 2021",
  );
});

test("it should format the input at year granularity", () => {
  const wrapper = mountDateField({
    props: { granularity: "year", modelValue: new Date(2021, 8, 20) },
  });

  expect((wrapper.find("input").element as HTMLInputElement).value).toBe(
    "2021",
  );
});

test("it should mark Escape handled only while the picker is open", async () => {
  const wrapper = mountDateField();
  const input = wrapper.find("input").element;
  const handled: boolean[] = [];

  // Read before the layer stack's window listener, which would close the
  // picker (and prevent the default) on its own.
  function record(event: KeyboardEvent) {
    handled.push(event.defaultPrevented);
  }

  function pressEscape() {
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    );
  }

  document.addEventListener("keydown", record);

  pressEscape();
  await wrapper.find("input").trigger("focus");
  await flushPromises();
  pressEscape();

  document.removeEventListener("keydown", record);

  expect(handled).toEqual([false, true]);
});

test("it should forward fallthrough attrs only to the input", () => {
  const wrapper = mountDateField({
    attrs: {
      id: "field-attrs",
      name: "field-attrs",
      "data-test": "field-attrs",
      "aria-describedby": "field-help",
    },
  });

  const control = wrapper.find("input");
  const tagged = wrapper.findAll('[data-test="field-attrs"]');

  expect(tagged).toHaveLength(1);
  expect(tagged[0]?.element).toBe(control.element);
  expect(control.attributes("name")).toBeUndefined();
  expect(control.attributes("id")).toBe("field-attrs");
  expect(wrapper.findAll("#field-attrs")).toHaveLength(1);
  expect(control.attributes("aria-describedby")).toBe("field-help");
});

test("it should apply class and style to the root, not the input", () => {
  const wrapper = mountDateField({
    attrs: { class: "field-root", style: "width: 240px" },
  });

  const root = wrapper.find(".field-root");
  const control = wrapper.find("input");

  expect(control.attributes("style")).toBeUndefined();
  expect(control.classes()).not.toContain("field-root");
  expect(root.element.contains(control.element)).toBe(true);
  expect(root.attributes("style")).toContain("width: 240px");
});

function hiddenValues(wrapper: ReturnType<typeof mount>, name: string) {
  return wrapper
    .findAll(`input[type="hidden"][name="${name}"]`)
    .filter((input) => isNil(input.attributes("disabled")))
    .map((input) => (input.element as HTMLInputElement).value);
}

test("it should submit the date as YYYY-MM-DD through a hidden input", () => {
  const wrapper = mount(DateField, {
    attrs: { name: "dob" },
    props: {
      timeZone: "UTC",
      modelValue: new Date("2024-03-05T12:00:00Z"),
    },
  });

  expect(hiddenValues(wrapper, "dob")).toEqual(["2024-03-05"]);
});
