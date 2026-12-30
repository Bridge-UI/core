// ** External Imports
import { mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { Listbox } from "@/Components/Listbox";

vi.mock("@/Components/Listbox/ListboxVirtualRows.vue", () => {
  throw new Error("Failed to fetch dynamically imported module");
});

afterEach(() => {
  resetLayerStackForTests();
  document.body.innerHTML = "";
});

test("it should render every option when the virtual rows do not load", async () => {
  const options = Array.from({ length: 100 }, (_, index) => {
    return { value: `${index}`, label: `Option ${index}` };
  });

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
