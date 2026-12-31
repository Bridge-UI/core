// ** External Imports
import { flushPromises, mount } from "@vue/test-utils";
import { expect, test, vi } from "vitest";

// ** Local Imports
import { DataTable } from "@/Components/DataTable";

vi.mock("@/Components/DataTable/DataTableVirtualRows.vue", () => {
  throw new Error("Failed to fetch dynamically imported module");
});

const rows = Array.from({ length: 100 }, (_, index) => {
  return { id: `${index}`, name: `User ${index}` };
});

test("it should render the first rows and then every row when the virtual rows do not load", async () => {
  const wrapper = mount(DataTable, {
    props: {
      rows,
      virtual: true,
      columns: [{ id: "name", header: "Name" }],
    },
  });

  expect(wrapper.text()).toContain("User 0");
  expect(wrapper.text()).not.toContain("User 99");

  await vi.waitFor(async () => {
    await flushPromises();
    expect(wrapper.text()).toContain("User 99");
  });

  wrapper.unmount();
});
