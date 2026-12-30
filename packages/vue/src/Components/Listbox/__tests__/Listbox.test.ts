// ** External Imports
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vitest";
import { h } from "vue";

// ** Core Imports
import { LISTBOX_VIRTUAL_CHILDREN_WARNING } from "@bridge-ui/core/Domain";
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { Listbox } from "@/Components/Listbox";
import { ListItem } from "@/Components/ListItem";
import { ListSection } from "@/Components/ListSection";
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
];

const manyOptions = Array.from({ length: 1000 }, (_, index) => {
  return { value: `${index}`, label: `Option ${index}` };
});

function mountListbox(optionsArg: Parameters<typeof mount>[1] = {}) {
  const anchor = document.createElement("div");
  document.body.appendChild(anchor);

  const wrapper = mount(Listbox, {
    attachTo: document.body,
    ...optionsArg,
    props: {
      options,
      anchorEl: anchor,
      listboxId: "test-listbox",
      ...(optionsArg.props ?? {}),
      "onUpdate:modelValue": (value: boolean) => {
        wrapper.setProps({ modelValue: value });
      },
    },
  });

  mountedWrappers.push(wrapper);

  return wrapper;
}

test("it should put the option id on the element with the option role", async () => {
  mountListbox({ props: { modelValue: true } });

  await flushPromises();

  const option = document.querySelectorAll('[role="option"]')[1];

  expect(option?.id).toBe("test-listbox-option-1");
  expect(option?.closest("li")?.id).toBe("");
  expect(option?.closest("li")?.getAttribute("role")).toBe("presentation");
});

test("it should update the option ids when the options change", async () => {
  const wrapper = mountListbox({ props: { modelValue: true } });

  await flushPromises();
  await wrapper.setProps({ options: [options[1]!] });

  expect(document.querySelector('[role="option"]')?.id).toBe(
    "test-listbox-option-0",
  );
});

test("it should hide the item role of a section title", async () => {
  mountListbox({
    props: {
      modelValue: true,
      entries: [{ options, type: "section", title: "Status" }],
    },
  });

  await flushPromises();

  expect(document.querySelector("li")?.getAttribute("role")).toBe(
    "presentation",
  );
});

test("it should render options inside a listbox when open", async () => {
  mountListbox({ props: { modelValue: true } });

  await flushPromises();

  const listbox = document.body.querySelector('[role="listbox"]');

  expect(listbox).not.toBeNull();
  expect(listbox?.id).toBe("test-listbox");
  expect(document.body.textContent).toContain("Active");
  expect(document.body.textContent).toContain("Pending");
});

test("it should emit select when an option is clicked", async () => {
  const wrapper = mountListbox({ props: { modelValue: true } });

  await flushPromises();

  const option = document.body.querySelector('[role="option"]');

  await option?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(wrapper.emitted("select")?.[0]?.[0]).toMatchObject({
    label: "Active",
    value: "active",
  });
});

test("it should render the empty message when there are no options", async () => {
  mountListbox({
    props: {
      options: [],
      modelValue: true,
      emptyMessage: "Nothing here",
    },
  });

  await flushPromises();

  expect(document.body.textContent).toContain("Nothing here");
});

test("it should show loading progress bar and text when loading", async () => {
  mountListbox({
    props: {
      options: [],
      loading: true,
      modelValue: true,
    },
  });

  await flushPromises();

  expect(document.body.textContent).toContain("Loading...");
  expect(document.body.querySelector('[role="progressbar"]')).not.toBeNull();
});

test("it should use loadingMessage when provided", async () => {
  mountListbox({
    props: {
      options: [],
      loading: true,
      modelValue: true,
      loadingMessage: "Fetching...",
    },
  });

  await flushPromises();

  expect(document.body.textContent).toContain("Fetching...");
});

test("it should mark selected options with aria-selected on the option", async () => {
  mountListbox({
    props: {
      modelValue: true,
      isSelected: (value: string) => value === "active",
    },
  });

  await flushPromises();

  const apple = document.body.querySelector('[role="option"]');

  expect(apple?.getAttribute("aria-selected")).toBe("true");
});

test("it should render a scroll container with default max height", async () => {
  mountListbox({ props: { modelValue: true } });

  await flushPromises();

  const scrollContainer = document.body.querySelector(".overflow-y-auto");

  expect(scrollContainer).not.toBeNull();
  expect(scrollContainer?.classList.contains("max-h-60")).toBe(true);
});

test("it should apply size classes to empty message", async () => {
  mountListbox({
    props: {
      size: "xs",
      options: [],
      modelValue: true,
    },
  });

  await flushPromises();

  const empty = document.body.querySelector(".text-dark-500");

  expect(empty?.className).toContain("text-xs");
  expect(empty?.textContent).toContain("No options");
});

test("it should apply size classes to option rows", async () => {
  mountListbox({
    props: {
      size: "xs",
      modelValue: true,
    },
  });

  await flushPromises();

  const option = document.body.querySelector('[role="option"]');
  const primary = Array.from(document.body.querySelectorAll("span")).find(
    (el) => el.textContent === "Active",
  );

  expect(option?.className).toContain("px-2");
  expect(option?.className).toContain("text-xs");
  expect(primary?.className).toContain("text-xs");
  expect(primary?.className).toContain("font-medium");
});

test("it should match List item type on default md options", async () => {
  mountListbox({
    props: {
      modelValue: true,
    },
  });

  await flushPromises();

  const option = document.body.querySelector('[role="option"]');
  const primary = Array.from(document.body.querySelectorAll("span")).find(
    (el) => el.textContent === "Active",
  );

  expect(option?.className).toContain("text-sm");
  expect(primary?.className).toContain("text-sm");
  expect(primary?.className).toContain("font-medium");
  expect(primary?.className).toContain("leading-normal");
  expect(option?.className).not.toContain("leading-none");
});

test("it should render section headers from entries", async () => {
  mountListbox({
    props: {
      options: [],
      modelValue: true,
      entries: [
        {
          sticky: true,
          type: "section",
          title: "Status",
          options: [{ label: "Active", value: "active" }],
        },
        {
          type: "option",
          option: { label: "Other", value: "other" },
        },
      ],
    },
  });

  await flushPromises();

  expect(document.body.textContent).toContain("Other");
  expect(document.body.textContent).toContain("Status");
  expect(document.body.textContent).toContain("Active");

  const section = Array.from(document.body.querySelectorAll("li")).find((el) =>
    el.classList.contains("sticky"),
  );

  expect(section).toBeTruthy();
});

test("it should render composed ListSection and ListItem children", async () => {
  const onSelect = vi.fn();

  mountListbox({
    props: {
      onSelect,
      options: [],
      modelValue: true,
      isSelected: (value: string) => value === "pending",
    },
    slots: {
      default: () => [
        h(ListSection, { sticky: true, title: "Status" }),
        h(ListItem, { value: "active", primary: "Active" }),
        h(ListItem, { value: "pending", primary: "Pending" }),
      ],
    },
  });

  await flushPromises();

  expect(document.body.textContent).toContain("Status");

  const pending = Array.from(
    document.body.querySelectorAll('[role="option"]'),
  ).find((el) => el.textContent?.includes("Pending"));

  expect(pending?.getAttribute("aria-selected")).toBe("true");

  const active = Array.from(
    document.body.querySelectorAll('[role="option"]'),
  ).find((el) => el.textContent?.includes("Active"));

  await active?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(onSelect).toHaveBeenCalled();
});

test("it should apply listbox size padding once on composed ListItem options", async () => {
  mountListbox({
    props: {
      options: [],
      modelValue: true,
    },
    slots: {
      default: () => h(ListItem, { value: "active", primary: "Active" }),
    },
  });

  await flushPromises();

  const option = Array.from(
    document.body.querySelectorAll('[role="option"]'),
  ).find((el) => el.textContent?.includes("Active"));
  const row = option?.querySelector(":scope > div");

  expect(row?.className).not.toContain("px-2");
  expect(option?.className).toContain("min-h-8");
  expect(row?.className).not.toContain("min-h-8");
});

test("it should let interactive classes override the listbox option size", async () => {
  mountListbox({
    props: {
      options: [],
      modelValue: true,
    },
    slots: {
      default: () =>
        h(ListItem, {
          value: "active",
          primary: "Active",
          classes: { interactive: "min-h-12" },
        }),
    },
  });

  await flushPromises();

  const option = Array.from(
    document.body.querySelectorAll('[role="option"]'),
  ).find((el) => el.textContent?.includes("Active"));

  expect(option?.className).toContain("min-h-12");
  expect(option?.className).not.toContain("min-h-8");
});

test("it should show footer actions when showFooter is set", async () => {
  mountListbox({
    props: {
      modelValue: true,
      showFooter: true,
    },
  });

  await flushPromises();

  expect(document.body.textContent).toContain("Cancel");
  expect(document.body.textContent).toContain("Apply");
});

test("it should show footer actions for dialog overlays when showFooter is unset", async () => {
  mountListbox({
    props: {
      overlay: "modal",
      modelValue: true,
    },
  });

  await flushPromises();

  expect(document.body.textContent).toContain("Cancel");
  expect(document.body.textContent).toContain("Apply");
});

test("it should render a custom footer slot and close on apply", async () => {
  const onApply = vi.fn();

  const wrapper = mountListbox({
    props: {
      onApply,
      overlay: "modal",
      showFooter: true,
      modelValue: true,
    },
    slots: {
      footer: (props: { apply: () => void }) => {
        return h("button", { type: "button", onClick: props.apply }, "Save");
      },
    },
  });

  await flushPromises();

  expect(document.body.textContent).toContain("Save");
  expect(document.body.textContent).not.toContain("Apply");

  const save = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "Save",
  );

  save?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(onApply).toHaveBeenCalled();
  expect(wrapper.emitted("apply")).toBeTruthy();
});

test("it should keep the menu content-sized when matchWidth is unset", async () => {
  mountListbox({
    props: {
      overlay: "menu",
      modelValue: true,
    },
  });

  await flushPromises();

  const panel = document.body.querySelector('[role="menu"]');

  expect(panel?.className).toContain("w-max");
  expect(panel?.className).not.toContain("w-full");
});

test("it should stretch the menu to the anchor when matchWidth is set", async () => {
  mountListbox({
    props: {
      overlay: "menu",
      matchWidth: true,
      modelValue: true,
    },
  });

  await flushPromises();

  const panel = document.body.querySelector('[role="menu"]');

  expect(panel?.className).toContain("w-full");
  expect(panel?.className).not.toContain("w-max");
});

test("it should stretch the menu when the provider sets matchWidth", async () => {
  const anchor = document.createElement("div");
  document.body.appendChild(anchor);

  const wrapper = mount(BridgeUIProvider, {
    attachTo: document.body,
    props: {
      components: { Listbox: { defaultProps: { matchWidth: true } } },
    },
    slots: {
      default: () => {
        return h(Listbox, {
          options,
          overlay: "menu",
          modelValue: true,
          anchorEl: anchor,
          listboxId: "test-listbox",
        });
      },
    },
  });

  mountedWrappers.push(wrapper);

  await flushPromises();

  const panel = document.body.querySelector('[role="menu"]');

  expect(panel?.className).toContain("w-full");
  expect(panel?.className).not.toContain("w-max");
});

test("it should let customProps.menu override matchWidth", async () => {
  mountListbox({
    props: {
      overlay: "menu",
      matchWidth: true,
      modelValue: true,
      customProps: { menu: { matchWidth: false } },
    },
  });

  await flushPromises();

  const panel = document.body.querySelector('[role="menu"]');

  expect(panel?.className).toContain("w-max");
  expect(panel?.className).not.toContain("w-full");
});

test("it should keep non-option rows off the global List size", async () => {
  const anchor = document.createElement("div");
  document.body.appendChild(anchor);

  const wrapper = mount(BridgeUIProvider, {
    attachTo: document.body,
    props: { components: { List: { defaultProps: { size: "lg" } } } },
    slots: {
      default: () => {
        return h(
          Listbox,
          {
            options: [],
            anchorEl: anchor,
            modelValue: true,
            listboxId: "test-listbox",
          },
          {
            default: () => [
              h(ListItem, { value: "apple", primary: "Apple" }),
              h(ListItem, { interactive: true, primary: "Create fruit" }),
            ],
          },
        );
      },
    },
  });

  mountedWrappers.push(wrapper);

  await flushPromises();

  const primary = Array.from(document.body.querySelectorAll("span")).find(
    (el) => el.textContent === "Create fruit",
  );

  expect(primary?.className).toContain("text-sm");
  expect(primary?.className).not.toContain("text-base");
});

/**
 * The rows of a virtual list load on demand, so the first render is empty.
 */
async function waitForOptions() {
  await vi.waitFor(() => {
    expect(document.querySelector('[role="option"]')).toBeTruthy();
  });

  return Array.from(document.querySelectorAll('[role="option"]'));
}

test("it should render only some options when virtual is set", async () => {
  mountListbox({
    props: { virtual: true, modelValue: true, options: manyOptions },
  });

  const rendered = await waitForOptions();

  expect(rendered.length).toBeLessThan(50);
  expect(rendered[1]?.getAttribute("aria-setsize")).toBe("1000");
  expect(rendered[1]?.getAttribute("aria-posinset")).toBe("2");
});

test("it should render the highlighted option of a virtual list", async () => {
  mountListbox({
    props: {
      virtual: true,
      modelValue: true,
      options: manyOptions,
      highlightedIndex: 900,
    },
  });

  await waitForOptions();

  expect(
    document.getElementById("test-listbox-option-900")?.textContent,
  ).toContain("Option 900");
});

test("it should render every option when disableMaxHeight is set", async () => {
  mountListbox({
    props: {
      virtual: true,
      modelValue: true,
      disableMaxHeight: true,
      options: manyOptions.slice(0, 200),
    },
  });

  const rendered = await waitForOptions();

  expect(rendered).toHaveLength(200);
  expect(rendered[0]?.hasAttribute("aria-setsize")).toBe(false);
});

test("it should warn and ignore virtual with composed children", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

  mountListbox({
    props: { virtual: true, modelValue: true },
    slots: { default: () => h(ListItem, { value: "open", primary: "Open" }) },
  });

  const rendered = await waitForOptions();

  expect(rendered).toHaveLength(1);
  expect(warn).toHaveBeenCalledWith(LISTBOX_VIRTUAL_CHILDREN_WARNING);

  warn.mockRestore();
});

test("it should not scroll back when a repeated option of a virtual list mounts", async () => {
  mountListbox({
    props: {
      virtual: true,
      modelValue: true,
      highlightedIndex: 0,
      entries: [
        { type: "section", title: "Recent", options: [manyOptions[500]!] },
        { title: "All", type: "section", options: manyOptions },
      ],
    },
  });

  await waitForOptions();

  const area = document.getElementById("test-listbox")!.parentElement!;
  const setScrollTop = vi.fn();

  Object.defineProperty(area, "scrollTop", {
    get: () => 16100,
    set: setScrollTop,
  });
  vi.spyOn(area, "offsetHeight", "get").mockReturnValue(240);
  vi.spyOn(area, "clientHeight", "get").mockReturnValue(240);
  vi.spyOn(area, "scrollHeight", "get").mockReturnValue(34000);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, -16000, 100, 32),
  );
  area.getBoundingClientRect = () => new DOMRect(0, 0, 100, 240);
  area.style.overflowY = "auto";
  area.dispatchEvent(new Event("scroll"));

  await vi.waitFor(async () => {
    const repeated = (await waitForOptions()).filter((option) => {
      return option.textContent?.includes("Option 500");
    });

    expect(repeated).toHaveLength(2);
  });

  expect(setScrollTop).not.toHaveBeenCalled();

  vi.restoreAllMocks();
});

test("it should use the modal sizes of the provider in a virtual list", async () => {
  const wrapper = mount(BridgeUIProvider, {
    attachTo: document.body,
    slots: {
      default: () => {
        return h(Listbox, {
          overlay: "modal",
          modelValue: true,
          options: manyOptions,
          listboxId: "test-listbox",
        });
      },
    },
    props: {
      components: {
        Listbox: { defaultProps: { virtual: true } },
        Modal: {
          defaultProps: { size: "lg" },
          tokens: { size: { lg: "sm:max-w-[50rem]" } },
        },
      },
    },
  });

  mountedWrappers.push(wrapper);

  await flushPromises();

  const panel = document.querySelector('[role="dialog"]');

  expect(panel?.className).toContain("sm:max-w-[50rem]");
  expect(panel?.className).not.toContain("sm:max-w-full");
});
