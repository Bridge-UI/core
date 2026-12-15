// ** External Imports
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { useSwitchGroup } from "@/Components/SwitchGroup";

test("it should update uncontrolled switch values and notify the callback", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useSwitchGroup({ onChange }));

  act(() => {
    result.current.setValue(["orders"]);
  });

  expect(result.current.currentValue).toEqual(["orders"]);
  expect(onChange).toHaveBeenCalledWith(["orders"]);
});
