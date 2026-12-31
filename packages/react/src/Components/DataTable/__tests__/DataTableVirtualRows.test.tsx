// ** External Imports
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

// ** Local Imports
import { DataTable } from "@/Components/DataTable";

vi.mock("@/Components/DataTable/DataTableVirtualRows", () => {
  throw new Error("Failed to fetch dynamically imported module");
});

afterEach(() => {
  cleanup();
});

const rows = Array.from({ length: 100 }, (_, index) => {
  return { id: `${index}`, name: `User ${index}` };
});

test("it should render the first rows and then every row when the virtual rows do not load", async () => {
  render(
    <DataTable
      virtual
      rows={rows}
      getRowId={(row) => row.id}
      columns={[{ id: "name", header: "Name" }]}
    />,
  );

  expect(screen.getByText("User 0")).toBeTruthy();
  expect(screen.queryByText("User 99")).toBeNull();
  expect(await screen.findByText("User 99")).toBeTruthy();
});
