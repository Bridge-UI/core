// ** External Imports
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { createListboxVirtual } from "@bridge-ui/core/Domain";

// ** Local Imports
import { useListboxVirtual } from "@/Components/Listbox/hooks/useListboxVirtual";

vi.mock("@bridge-ui/core/Domain", async (importOriginal) => {
  return {
    ...(await importOriginal<object>()),
    createListboxVirtual: vi.fn(() => {
      return { sync: vi.fn(), destroy: vi.fn(), getItems: vi.fn(() => []) };
    }),
  };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function setup() {
  renderHook(() => {
    return useListboxVirtual({
      rows: [],
      listboxId: "list",
      highlightedIndex: -1,
    });
  });

  const { calls, results } = vi.mocked(createListboxVirtual).mock;

  return {
    onChange: calls[0]![0].onChange,
    getItems: vi.mocked(results[0]!.value.getItems),
  };
}

test("it should render at once when the scroll was corrected", async () => {
  const { getItems, onChange } = setup();

  await act(async () => {
    getItems.mockClear();
    onChange(true);
    expect(getItems).toHaveBeenCalledTimes(1);
  });
});

test("it should leave the other renders to React", async () => {
  const { getItems, onChange } = setup();

  await act(async () => {
    getItems.mockClear();
    onChange(false);
    expect(getItems).not.toHaveBeenCalled();
  });

  expect(getItems).toHaveBeenCalledTimes(1);
});
