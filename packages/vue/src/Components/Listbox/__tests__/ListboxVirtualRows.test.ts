// ** External Imports
import { mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { scrollListboxOptionIntoView } from "@bridge-ui/core/Domain";
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { Listbox } from "@/Components/Listbox";

vi.mock("@/Components/Listbox/ListboxVirtualRows.vue", () => {
  throw new Error("Failed to fetch dynamically imported module");
});

vi.mock("@bridge-ui/core/Domain", async (importOriginal) => {
  return {
    ...(await importOriginal<typeof import("@bridge-ui/core/Domain")>()),
    scrollListboxOptionIntoView: vi.fn(),
  };
});

afterEach(() => {
  resetLayerStackForTests();
  document.body.innerHTML = "";
});

const options = Array.from({ length: 100 }, (_, index) => {
  return { value: `${index}`, label: `Option ${index}` };
});

test("it should render every option when the virtual rows do not load", async () => {
  const wrapper = mount(Listbox, {
    attachTo: document.body,
    props: {
      options,
      virtual: true,
      modelValue: true,
      listboxId: "test-listbox",
    },
  });

  await vi.waitFor(() => {
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(100);
  });

  wrapper.unmount();
});

test("it should keep the highlighted option in view when the virtual rows do not load", async () => {
  const wrapper = mount(Listbox, {
    attachTo: document.body,
    props: {
      options,
      virtual: true,
      modelValue: true,
      highlightedIndex: 0,
      listboxId: "test-listbox",
    },
  });

  await vi.waitFor(() => {
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(100);
  });

  await wrapper.setProps({ highlightedIndex: 90 });

  expect(scrollListboxOptionIntoView).toHaveBeenLastCalledWith(
    "test-listbox-option-90",
  );

  wrapper.unmount();
});
