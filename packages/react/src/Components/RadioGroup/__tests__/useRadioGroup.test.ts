// ** External Imports
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { useRadioGroup } from "@/Components/RadioGroup";

test("it should update uncontrolled selection and notify the callback", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useRadioGroup({ onChange }));

  act(() => {
    result.current.setValue("yearly");
  });

  expect(result.current.currentValue).toBe("yearly");
  expect(onChange).toHaveBeenCalledWith("yearly");
});
