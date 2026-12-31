// ** External Imports
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { scrollListboxOptionIntoView } from "@bridge-ui/core/Domain";
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { Listbox } from "@/Components/Listbox";

vi.mock("@/Components/Listbox/ListboxVirtualRows", () => {
  throw new Error("Failed to fetch dynamically imported module");
});

vi.mock("@bridge-ui/core/Domain", async (importOriginal) => {
  return {
    ...(await importOriginal<typeof import("@bridge-ui/core/Domain")>()),
    scrollListboxOptionIntoView: vi.fn(),
  };
});

afterEach(() => {
  cleanup();
  resetLayerStackForTests();
});

const options = Array.from({ length: 100 }, (_, index) => {
  return { value: `${index}`, label: `Option ${index}` };
});

test("it should render every option when the virtual rows do not load", async () => {
  render(<Listbox show virtual options={options} listboxId="test-listbox" />);

  expect(await screen.findAllByRole("option")).toHaveLength(100);
});

test("it should keep the highlighted option in view when the virtual rows do not load", async () => {
  const props = { options, listboxId: "test-listbox" };
  const { rerender } = render(
    <Listbox show virtual highlightedIndex={0} {...props} />,
  );

  await screen.findAllByRole("option");
  rerender(<Listbox show virtual highlightedIndex={90} {...props} />);

  expect(scrollListboxOptionIntoView).toHaveBeenLastCalledWith(
    "test-listbox-option-90",
  );
});
