// ** External Imports
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { useCheckboxGroup } from "@/Components/CheckboxGroup";

function createCheckedInput() {
  const input = document.createElement("input");

  input.type = "checkbox";
  input.checked = true;

  return input;
}

test("it should update the uncontrolled selection and notify the callback", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() =>
    useCheckboxGroup({ onChange, defaultValue: ["email"] }),
  );

  act(() => {
    result.current.contextValue.onToggle("sms", createCheckedInput());
  });

  expect(onChange).toHaveBeenCalledWith(["email", "sms"]);
  expect(result.current.contextValue.value).toEqual(["email", "sms"]);
});

test("it should keep the selection when the group is readonly", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() =>
    useCheckboxGroup({ onChange, readonly: true, defaultValue: ["email"] }),
  );

  act(() => {
    result.current.contextValue.onToggle("sms", createCheckedInput());
  });

  expect(onChange).not.toHaveBeenCalled();
  expect(result.current.contextValue.value).toEqual(["email"]);
});

test("it should expose the group state to the root and the options", () => {
  const { result } = renderHook(() =>
    useCheckboxGroup({ size: "lg", error: true, name: "group" }),
  );

  expect(result.current.rootBind.error).toBe(true);
  expect(result.current.contextValue.size).toBe("lg");
  expect(result.current.contextValue.error).toBe(true);
  expect(result.current.contextValue.name).toBe("group");
});
