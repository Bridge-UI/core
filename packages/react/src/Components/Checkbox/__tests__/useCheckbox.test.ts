// ** External Imports
import { renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { expect, test } from "vitest";

// ** Local Imports
import { useCheckbox, type CheckboxOwnProps } from "@/Components/Checkbox";
import { BridgeUIProvider } from "@/Provider/BridgeUIProvider";

const libDefaults = {
  size: "md",
  rounded: "sm",
  color: "primary",
} as const satisfies Partial<CheckboxOwnProps>;

function renderUseCheckbox(props: CheckboxOwnProps = {}, lib = libDefaults) {
  return renderHook(() => useCheckbox(props, lib));
}

test("it should apply default md size classes on control", () => {
  const { result } = renderUseCheckbox();

  expect(result.current.controlBind.className).toContain("w-5");
  expect(result.current.controlBind.className).toContain("h-5");
});

test("it should inherit size from FormControl registry defaultProps", () => {
  const { result } = renderHook(() => useCheckbox({}, libDefaults), {
    wrapper: ({ children }: { children: ReactNode }) =>
      createElement(BridgeUIProvider, {
        children,
        components: { FormControl: { defaultProps: { size: "lg" } } },
      }),
  });

  expect(result.current.controlBind.className).toContain("w-6");
  expect(result.current.controlBind.className).toContain("h-6");
});

test("it should default to unchecked in uncontrolled mode", () => {
  const { result } = renderUseCheckbox();

  expect(result.current.checked).toBe(false);
});

test("it should reflect checked prop in controlled mode", () => {
  const { result } = renderUseCheckbox({ checked: true });

  expect(result.current.checked).toBe(true);
});

test("it should set checkbox type on inputBind", () => {
  const { result } = renderUseCheckbox();

  expect(result.current.inputBind.type).toBe("checkbox");
});

test("it should hide native input visually", () => {
  const { result } = renderUseCheckbox();

  expect(result.current.inputBind.className).toContain("sr-only");
});

test("it should use error color on control when invalid and checked", () => {
  const { result } = renderUseCheckbox({ error: true, checked: true });

  expect(result.current.controlBind.className).toContain("bg-error-600");
});

test("it should fill the control when indeterminate and unchecked", () => {
  const { result } = renderUseCheckbox({ checked: false, indeterminate: true });

  expect(result.current.checked).toBe(false);
  expect(result.current.controlBind.className).toContain("bg-primary-600");
  expect(result.current.controlBind.className).not.toContain("border-dark-300");
});

test("it should draw the indeterminate bar in the icon color", () => {
  const { result } = renderUseCheckbox({ color: "black", indeterminate: true });

  expect(result.current.indeterminateBind.className).toContain("bg-current");
  expect(result.current.indeterminateBind.className).toContain(
    "dark:text-black",
  );
});
