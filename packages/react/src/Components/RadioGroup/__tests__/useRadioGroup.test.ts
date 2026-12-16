// ** External Imports
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { useRadioGroup } from "@/Components/RadioGroup";

test("it should update the uncontrolled selection and notify the callback", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useRadioGroup({ onChange }));

  act(() => {
    result.current.contextValue.onSelect("yearly");
  });

  expect(onChange).toHaveBeenCalledWith("yearly");
  expect(result.current.contextValue.value).toBe("yearly");
});

test("it should keep the selection when the group is readonly", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() =>
    useRadioGroup({ onChange, readonly: true, defaultValue: "monthly" }),
  );

  act(() => {
    result.current.contextValue.onSelect("yearly");
  });

  expect(onChange).not.toHaveBeenCalled();
  expect(result.current.contextValue.value).toBe("monthly");
});

test("it should expose the group state to the root and the options", () => {
  const { result } = renderHook(() =>
    useRadioGroup({ size: "lg", error: true, name: "group" }),
  );

  expect(result.current.rootBind.error).toBe(true);
  expect(result.current.contextValue.size).toBe("lg");
  expect(result.current.contextValue.error).toBe(true);
  expect(result.current.contextValue.name).toBe("group");
  expect(result.current.rootBind.role).toBe("radiogroup");
});
