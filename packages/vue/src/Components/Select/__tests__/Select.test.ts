// ** External Imports
import { flushPromises, mount } from "@vue/test-utils";
import { isNil } from "es-toolkit/compat";
import { afterEach, expect, test, vi } from "vitest";
import { defineComponent, h, ref } from "vue";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { ListItem } from "@/Components/ListItem";
import { ListSection } from "@/Components/ListSection";
import { Select as SelectField, SelectOption } from "@/Components/Select";
import BridgeUIProvider from "@/Provider/BridgeUIProvider.vue";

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

const options = [
  { label: "Active", value: "active" },
  { label: "Pending", value: "pending" },
  { label: "Done", value: "done" },
];

function mountSelect(optionsArg: Parameters<typeof mount>[1] = {}) {
  const wrapper = mount(SelectField, {
    attachTo: document.body,
    ...optionsArg,
    props: {
      options,
      ...(optionsArg.props ?? {}),
      "onUpdate:modelValue": (value: unknown) => {
        wrapper.setProps({ modelValue: value });
      },
    },
  });

  mountedWrappers.push(wrapper);

  return wrapper;
}

test("it should render a combobox trigger with FormField chrome", () => {
  const wrapper = mountSelect({
    props: {
      label: "Status",
      modelValue: undefined,
      placeholder: "Select one",
    },
  });

  expect(wrapper.text()).toContain("Status");
  expect(wrapper.find('[role="combobox"]').exists()).toBe(true);
  expect(wrapper.find('[role="combobox"]').attributes("placeholder")).toBe(
    "Select one",
  );
});

test("it should open the menu when the combobox is clicked", async () => {
  mountSelect({
    props: {
      modelValue: undefined,
      placeholder: "Select one",
    },
  });

  const combobox = document.body.querySelector('[role="combobox"]');

  expect(combobox).not.toBeNull();
  expect(combobox?.className).toContain("cursor-pointer");

  await combobox?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(document.body.querySelector('[role="listbox"]')).not.toBeNull();
});

test("it should not open the menu when readonly", async () => {
  mountSelect({
    props: { readonly: true, modelValue: "active" },
  });

  const combobox = document.body.querySelector('[role="combobox"]');

  combobox?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(document.body.querySelector('[role="listbox"]')).toBeNull();
});

test("it should open the menu and select an option", async () => {
  const wrapper = mountSelect({
    props: { modelValue: undefined },
  });

  await wrapper.find('[role="combobox"]').trigger("click");
  await flushPromises();

  const option = document.body.querySelector('[role="option"]');

  expect(option).not.toBeNull();
  expect(document.body.textContent).toContain("Active");

  await option?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(wrapper.emitted("change")).toEqual([["active"]]);
  expect(wrapper.emitted("update:modelValue")).toEqual([["active"]]);
  expect(wrapper.emitted("select")?.[0]?.[0]).toMatchObject({
    label: "Active",
    value: "active",
  });
});

test("it should keep selection draft until Apply when showFooter is set", async () => {
  const wrapper = mountSelect({
    props: { showFooter: true, modelValue: undefined },
  });

  await wrapper.find('[role="combobox"]').trigger("click");
  await flushPromises();

  expect(document.body.textContent).toContain("Apply");
  expect(document.body.textContent).toContain("Cancel");

  const option = document.body.querySelector('[role="option"]');

  await option?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  expect(document.body.querySelector('[role="listbox"]')).not.toBeNull();

  const apply = Array.from(document.body.querySelectorAll("button")).find(
    (button) => button.textContent?.includes("Apply"),
  );

  await apply?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(wrapper.emitted("update:modelValue")).toEqual([["active"]]);
});

test("it should discard draft selection on Cancel when showFooter is set", async () => {
  const wrapper = mountSelect({
    props: { showFooter: true, modelValue: "active" },
  });

  await wrapper.find('[role="combobox"]').trigger("click");
  await flushPromises();

  const pending = Array.from(
    document.body.querySelectorAll('[role="option"]'),
  ).find((el) => el.textContent?.includes("Pending"));

  await pending?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(wrapper.emitted("update:modelValue")).toBeUndefined();

  const cancel = Array.from(document.body.querySelectorAll("button")).find(
    (button) => button.textContent?.includes("Cancel"),
  );

  await cancel?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  expect(wrapper.emitted("cancel")).toHaveLength(1);
});

test("it should open a dialog when overlay is modal", async () => {
  mountSelect({
    props: {
      overlay: "modal",
      modelValue: undefined,
      customProps: {
        listbox: {
          customProps: { modal: { transition: "none" } },
        },
      },
    },
  });

  const combobox = document.body.querySelector('[role="combobox"]');

  await combobox?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
  expect(document.body.textContent).toContain("Active");
});

test("it should clear the selected value", async () => {
  const wrapper = mountSelect({
    props: { clearable: true, modelValue: "active" },
  });

  const clearButton = wrapper.find('[aria-label="Clear selection"]');

  expect(clearButton.exists()).toBe(true);

  await clearButton.trigger("click");

  expect(wrapper.emitted("clear")).toHaveLength(1);
  expect(wrapper.emitted("change")).toEqual([[""]]);
  expect(wrapper.emitted("update:modelValue")).toEqual([[""]]);
});

test("it should not show the clear control when readonly", () => {
  const wrapper = mountSelect({
    props: { readonly: true, clearable: true, modelValue: "active" },
  });

  expect(wrapper.find('[aria-label="Clear selection"]').exists()).toBe(false);
});

test("it should not show the chip remove control when readonly", () => {
  const wrapper = mountSelect({
    props: {
      readonly: true,
      multiple: true,
      modelValue: ["active", "pending"],
    },
  });

  expect(wrapper.find('[aria-label="Remove Active"]').exists()).toBe(false);
});

test("it should collect declarative SelectOption children", async () => {
  const model = ref("pending");

  const Host = defineComponent({
    components: { SelectField, SelectOption },
    setup() {
      return () =>
        h(
          SelectField,
          {
            modelValue: model.value,
            "onUpdate:modelValue": (next: string) => {
              model.value = next;
            },
          },
          () => [
            h(SelectOption, { label: "Pending", value: "pending" }),
            h(SelectOption, { label: "Done", value: "done" }),
          ],
        );
    },
  });

  const wrapper = mount(Host, { attachTo: document.body });
  mountedWrappers.push(wrapper);

  await wrapper.find('[role="combobox"]').trigger("click");
  await flushPromises();

  expect(document.body.textContent).toContain("Done");
  expect(document.body.textContent).toContain("Pending");
});

test("it should not block pointer events on the field shell when closed", () => {
  mountSelect({
    props: {
      searchable: false,
      modelValue: undefined,
    },
  });

  const root = document.body.querySelector(".group.w-full");

  expect(root?.getAttribute("aria-readonly")).not.toBe("true");
});

test("it should expose combobox aria attributes when open", async () => {
  mountSelect({ props: { modelValue: undefined } });

  const combobox = document.body.querySelector('[role="combobox"]');

  expect(combobox?.getAttribute("aria-expanded")).toBe("false");

  await combobox?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(combobox?.getAttribute("aria-expanded")).toBe("true");
  expect(combobox?.getAttribute("aria-controls")).toBeTruthy();
});

test("it should filter options when searchable", async () => {
  mountSelect({
    props: {
      searchable: true,
      modelValue: undefined,
    },
  });

  const combobox = document.body.querySelector(
    '[role="combobox"]',
  ) as HTMLInputElement;

  await combobox?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  combobox.value = "pend";
  await combobox.dispatchEvent(new Event("input", { bubbles: true }));
  await flushPromises();

  expect(document.body.textContent).toContain("Pending");
  expect(document.body.textContent).not.toContain("Active");
});

test("it should render grouped options with section titles", async () => {
  mountSelect({
    props: {
      modelValue: undefined,
      options: [
        {
          sticky: true,
          title: "Status",
          options: [
            { label: "Active", value: "active" },
            { label: "Pending", value: "pending" },
          ],
        },
        { label: "Other", value: "other" },
      ],
    },
  });

  const combobox = document.body.querySelector('[role="combobox"]');

  await combobox?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(document.body.textContent).toContain("Other");
  expect(document.body.textContent).toContain("Status");
  expect(document.body.textContent).toContain("Active");
});

test("it should display composed ListItem primary in the trigger when closed", () => {
  mountSelect({
    props: {
      options: [],
      modelValue: "low",
    },
    slots: {
      default: () => [
        h(ListSection, { title: "Severity" }),
        h(ListItem, { value: "low", primary: "Low" }),
        h(ListItem, { value: "medium", primary: "Medium" }),
      ],
    },
  });

  const combobox = document.body.querySelector(
    '[role="combobox"]',
  ) as HTMLInputElement;

  expect(combobox.value).toBe("Low");
});

test("it should prefer composed ListItem primary over options labels", () => {
  mountSelect({
    slots: {
      default: () => [h(ListItem, { value: "low", primary: "Low" })],
    },
    props: {
      modelValue: "low",
      options: [{ value: "low", label: "low" }],
    },
  });

  const combobox = document.body.querySelector(
    '[role="combobox"]',
  ) as HTMLInputElement;

  expect(combobox.value).toBe("Low");
});

test("it should update the trigger when composed primary changes", async () => {
  const primary = ref("Low");

  const Host = defineComponent({
    setup() {
      return () => {
        return h(
          SelectField,
          {
            options: [],
            modelValue: "low",
          },
          {
            default: () => {
              return [h(ListItem, { value: "low", primary: primary.value })];
            },
          },
        );
      };
    },
  });

  const wrapper = mount(Host, { attachTo: document.body });

  mountedWrappers.push(wrapper);

  const combobox = document.body.querySelector(
    '[role="combobox"]',
  ) as HTMLInputElement;

  expect(combobox.value).toBe("Low");

  primary.value = "Lowest";
  await flushPromises();

  expect(combobox.value).toBe("Lowest");

  await combobox.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  primary.value = "Critical";
  await flushPromises();

  expect(combobox.value).toBe("Critical");
});

test("it should select from composed default slot", async () => {
  const onChange = vi.fn();

  mountSelect({
    props: {
      onChange,
      options: [],
      modelValue: undefined,
    },
    slots: {
      default: () => [
        h(ListSection, { title: "Status" }),
        h(ListItem, { value: "active", primary: "Active" }),
        h(ListItem, { value: "pending", primary: "Pending" }),
      ],
    },
  });

  const combobox = document.body.querySelector('[role="combobox"]');

  await combobox?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(document.body.textContent).toContain("Status");

  const active = Array.from(
    document.body.querySelectorAll('[role="option"]'),
  ).find((el) => el.textContent?.includes("Active"));

  await active?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(onChange).toHaveBeenCalledWith("active");
});

test("it should start with defaultValue when v-model is not bound", () => {
  mountSelect({
    props: { defaultValue: "pending" },
  });

  const combobox = document.body.querySelector(
    '[role="combobox"]',
  ) as HTMLInputElement;

  expect(combobox.value).toBe("Pending");
});

test("it should select freely when defaultValue is set without v-model", async () => {
  const wrapper = mountSelect({
    props: { defaultValue: "pending" },
  });

  await wrapper.find('[role="combobox"]').trigger("click");
  await flushPromises();

  const active = Array.from(
    document.body.querySelectorAll('[role="option"]'),
  ).find((el) => el.textContent?.includes("Active"));

  await active?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  const combobox = document.body.querySelector(
    '[role="combobox"]',
  ) as HTMLInputElement;

  expect(combobox.value).toBe("Active");
});

test("it should ignore defaultValue when modelValue is bound", () => {
  mountSelect({
    props: { modelValue: "active", defaultValue: "pending" },
  });

  const combobox = document.body.querySelector(
    '[role="combobox"]',
  ) as HTMLInputElement;

  expect(combobox.value).toBe("Active");
});

test("it should not forward defaultValue to the trigger input", () => {
  mountSelect({
    props: { defaultValue: "pending" },
  });

  const combobox = document.body.querySelector('[role="combobox"]');

  expect(combobox?.getAttribute("defaultvalue")).toBeNull();
});

test("it should show the placeholder in multiple mode while nothing is selected", () => {
  const wrapper = mountSelect({
    props: { multiple: true, modelValue: [], placeholder: "Pick one" },
  });

  expect(wrapper.find('[role="combobox"]').attributes("placeholder")).toBe(
    "Pick one",
  );
});

test("it should hide the placeholder in multiple mode once a value is selected", () => {
  const wrapper = mountSelect({
    props: { multiple: true, modelValue: ["active"], placeholder: "Pick one" },
  });

  expect(
    wrapper.find('[role="combobox"]').attributes("placeholder"),
  ).toBeUndefined();
});

test("it should keep the placeholder next to the chips when persistentPlaceholder is set", () => {
  const wrapper = mountSelect({
    props: {
      multiple: true,
      modelValue: ["active"],
      placeholder: "Pick one",
      persistentPlaceholder: true,
    },
  });

  expect(wrapper.find('[role="combobox"]').attributes("placeholder")).toBe(
    "Pick one",
  );
});

test("it should forward fallthrough attrs only to the combobox input", () => {
  const wrapper = mountSelect({
    attrs: {
      id: "field-attrs",
      name: "field-attrs",
      "data-test": "field-attrs",
      "aria-describedby": "field-help",
    },
  });

  const control = wrapper.find('input[role="combobox"]');
  const tagged = wrapper.findAll('[data-test="field-attrs"]');

  expect(tagged).toHaveLength(1);
  expect(tagged[0]?.element).toBe(control.element);
  expect(control.attributes("name")).toBeUndefined();
  expect(control.attributes("id")).toBe("field-attrs");
  expect(wrapper.findAll("#field-attrs")).toHaveLength(1);
  expect(control.attributes("aria-describedby")).toBe("field-help");
});

test("it should apply class and style to the root, not the combobox input", () => {
  const wrapper = mountSelect({
    attrs: { class: "field-root", style: "width: 240px" },
  });

  const root = wrapper.find(".field-root");
  const control = wrapper.find('input[role="combobox"]');

  expect(control.attributes("style")).toBeUndefined();
  expect(control.classes()).not.toContain("field-root");
  expect(root.element.contains(control.element)).toBe(true);
  expect(root.attributes("style")).toContain("width: 240px");
});

test("it should use controlId as the combobox id", () => {
  const wrapper = mountSelect({
    props: { label: "Status", controlId: "status-control" },
  });

  const combobox = wrapper.find('input[role="combobox"]');

  expect(combobox.attributes("id")).toBe("status-control");
  expect(combobox.attributes("controlid")).toBeUndefined();
  expect(wrapper.find('label[for="status-control"]').exists()).toBe(true);
});

test("it should call consumer keydown and input listeners on the combobox", async () => {
  const onInput = vi.fn();
  const onKeydown = vi.fn();

  const wrapper = mountSelect({
    props: { searchable: true },
    attrs: { onInput, onKeydown },
  });

  const combobox = wrapper.find('input[role="combobox"]');

  await combobox.trigger("keydown", { key: "ArrowDown" });
  await combobox.setValue("pe");
  await flushPromises();

  expect(onInput).toHaveBeenCalledTimes(1);
  expect(onKeydown).toHaveBeenCalledTimes(1);
  expect(combobox.attributes("aria-expanded")).toBe("true");
});

test("it should call every keydown listener when several are attached", async () => {
  const first = vi.fn();
  const second = vi.fn();

  const wrapper = mountSelect({
    attrs: { onKeydown: [first, second] },
  });

  const combobox = wrapper.find('input[role="combobox"]');

  await combobox.trigger("keydown", { key: "ArrowDown" });

  expect(first).toHaveBeenCalledTimes(1);
  expect(second).toHaveBeenCalledTimes(1);
  expect(combobox.attributes("aria-expanded")).toBe("true");
});

function hiddenValues(wrapper: ReturnType<typeof mount>, name: string) {
  return wrapper
    .findAll(`input[type="hidden"][name="${name}"]`)
    .filter((input) => isNil(input.attributes("disabled")))
    .map((input) => (input.element as HTMLInputElement).value);
}

test("it should submit the selected values through hidden inputs", () => {
  const wrapper = mountSelect({
    attrs: { name: "status" },
    props: { multiple: true, modelValue: ["active", "done"] },
  });

  const combobox = wrapper.find('[role="combobox"]');

  expect(combobox.attributes("name")).toBeUndefined();
  expect(hiddenValues(wrapper, "status")).toEqual(["active", "done"]);
});

test("it should not submit a disabled or empty Select", () => {
  const empty = mountSelect({ attrs: { name: "empty" } });

  const disabled = mountSelect({
    attrs: { name: "disabled" },
    props: { disabled: true, modelValue: "active" },
  });

  expect(hiddenValues(empty, "empty")).toEqual([]);
  expect(hiddenValues(disabled, "disabled")).toEqual([]);
});

test("it should match the field width when the provider sets matchWidth", async () => {
  const wrapper = mount(BridgeUIProvider, {
    attachTo: document.body,
    props: {
      components: { Listbox: { defaultProps: { matchWidth: true } } },
    },
    slots: {
      default: () => {
        return h(SelectField, {
          options,
          overlay: "menu",
        });
      },
    },
  });

  mountedWrappers.push(wrapper);

  await wrapper.get('[role="combobox"]').trigger("click");
  await flushPromises();

  const panel = document.body.querySelector('[role="menu"]');

  expect(panel?.className).toContain("w-full");
});

test("it should let the field override the matchWidth of the provider", async () => {
  const wrapper = mount(BridgeUIProvider, {
    attachTo: document.body,
    props: {
      components: { Listbox: { defaultProps: { matchWidth: true } } },
    },
    slots: {
      default: () => {
        return h(SelectField, {
          options,
          overlay: "menu",
          customProps: { listbox: { matchWidth: false } },
        });
      },
    },
  });

  mountedWrappers.push(wrapper);

  await wrapper.get('[role="combobox"]').trigger("click");
  await flushPromises();

  const panel = document.body.querySelector('[role="menu"]');

  expect(panel?.className).toContain("w-max");
});

test("it should apply maxHeight to the options list", async () => {
  const wrapper = mountSelect({ props: { maxHeight: "max-h-80" } });

  await wrapper.find('[role="combobox"]').trigger("click");
  await flushPromises();

  const area = document.querySelector('[role="listbox"]')?.parentElement;

  expect(area?.className).toContain("max-h-80");
  expect(area?.className).not.toContain("max-h-60");
});

test("it should not limit the options list when disableMaxHeight is set", async () => {
  const wrapper = mountSelect({ props: { disableMaxHeight: true } });

  await wrapper.find('[role="combobox"]').trigger("click");
  await flushPromises();

  const area = document.querySelector('[role="listbox"]')?.parentElement;

  expect(area).toBeTruthy();
  expect(area?.className).not.toContain("max-h-");
});

test("it should render composed items added after the mount when virtual is set", async () => {
  const loaded = ref(false);
  const wrapper = mount(
    defineComponent({
      setup() {
        return () => {
          return h(
            SelectField,
            { virtual: true },
            {
              default: () => {
                return loaded.value
                  ? [h(ListItem, { value: "open", primary: "Open" })]
                  : [];
              },
            },
          );
        };
      },
    }),
    { attachTo: document.body },
  );

  mountedWrappers.push(wrapper);

  await flushPromises();
  loaded.value = true;
  await flushPromises();

  await wrapper.find('[role="combobox"]').trigger("click");
  await flushPromises();

  expect(document.querySelector('[role="option"]')?.textContent).toContain(
    "Open",
  );
});
