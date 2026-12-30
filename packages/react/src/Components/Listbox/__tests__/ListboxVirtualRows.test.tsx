// ** External Imports
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { Listbox } from "@/Components/Listbox";

vi.mock("@/Components/Listbox/ListboxVirtualRows", () => {
  throw new Error("Failed to fetch dynamically imported module");
});

afterEach(() => {
  cleanup();
  resetLayerStackForTests();
});

test("it should render every option when the virtual rows do not load", async () => {
  const options = Array.from({ length: 100 }, (_, index) => {
    return { value: `${index}`, label: `Option ${index}` };
  });

  render(<Listbox show virtual options={options} listboxId="test-listbox" />);

  expect(await screen.findAllByRole("option")).toHaveLength(100);
});
