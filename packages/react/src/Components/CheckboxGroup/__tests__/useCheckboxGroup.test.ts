// ** External Imports
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { useCheckboxGroup } from "@/Components/CheckboxGroup";

test("it should update uncontrolled selections and notify the callback", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() =>
    useCheckboxGroup({ onChange, defaultValue: ["email"] }),
  );

  act(() => {
    result.current.setValue(["email", "sms"]);
  });

  expect(result.current.currentValue).toEqual(["email", "sms"]);
  expect(onChange).toHaveBeenCalledWith(["email", "sms"]);
});
