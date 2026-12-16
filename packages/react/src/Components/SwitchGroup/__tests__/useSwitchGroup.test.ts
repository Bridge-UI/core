// ** External Imports
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { useSwitchGroup } from "@/Components/SwitchGroup";

function createCheckedInput() {
  const input = document.createElement("input");

  input.type = "checkbox";
  input.checked = true;

  return input;
}

test("it should update the uncontrolled selection and notify the callback", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() =>
    useSwitchGroup({ onChange, defaultValue: ["orders"] }),
  );

  act(() => {
    result.current.contextValue.onToggle("stock", createCheckedInput());
  });

  expect(onChange).toHaveBeenCalledWith(["orders", "stock"]);
  expect(result.current.contextValue.value).toEqual(["orders", "stock"]);
});

test("it should keep the selection when the group is readonly", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() =>
    useSwitchGroup({ onChange, readonly: true, defaultValue: ["orders"] }),
  );

  act(() => {
    result.current.contextValue.onToggle("stock", createCheckedInput());
  });

  expect(onChange).not.toHaveBeenCalled();
  expect(result.current.contextValue.value).toEqual(["orders"]);
});

test("it should expose the group state to the root and the options", () => {
  const { result } = renderHook(() =>
    useSwitchGroup({ size: "lg", error: true, name: "group" }),
  );

  expect(result.current.rootBind.error).toBe(true);
  expect(result.current.contextValue.size).toBe("lg");
  expect(result.current.contextValue.error).toBe(true);
  expect(result.current.contextValue.name).toBe("group");
});
