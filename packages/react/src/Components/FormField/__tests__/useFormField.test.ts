// ** External Imports
import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { expect, test } from "vitest";

// ** Local Imports
import { useFormField, type FormFieldOwnProps } from "@/Components/FormField";
import { BridgeUIProvider } from "@/Provider";

const libDefaults = {
  size: "md",
  rounded: "md",
  color: "primary",
  variant: "outline",
  showErrorIcon: true,
} satisfies Partial<FormFieldOwnProps>;

function renderUseFormField(
  props: Omit<FormFieldOwnProps, "field"> = {},
  options: Parameters<typeof useFormField>[2] = {},
) {
  return renderHook(() => useFormField(props, libDefaults, options));
}

test("it should merge default color, size, rounded, and variant", () => {
  const { result } = renderUseFormField();

  expect(result.current.merged.size).toBe("md");
  expect(result.current.merged.rounded).toBe("md");
  expect(result.current.merged.color).toBe("primary");
  expect(result.current.merged.variant).toBe("outline");
});

test("it should default control to input", () => {
  const { result } = renderUseFormField();

  expect(result.current.control).toBe("input");
});

test("it should use textarea control when option is set", () => {
  const { result } = renderUseFormField({}, { control: () => "textarea" });

  expect(result.current.control).toBe("textarea");
});

test("it should apply textarea size classes when control is textarea", () => {
  const { result } = renderUseFormField({}, { control: () => "textarea" });

  expect(result.current.inputBind.className).toContain("py-2");
});

test("it should apply textareaLikeInput padding when likeInput is true", () => {
  const { result } = renderUseFormField(
    {},
    {
      likeInput: () => true,
      control: () => "textarea",
    },
  );

  expect(result.current.inputBind.className).toMatch(/py-\[calc/);
});

test("it should be disabled when disabled prop is true", () => {
  const { result } = renderUseFormField({ disabled: true });

  expect(result.current.isDisabled).toBe(true);
});

test("it should apply the variant disabled background after the variant container", () => {
  const { result } = renderUseFormField({ disabled: true });

  expect(result.current.containerBind.className).toMatch(/\bbg-dark-100\b/);
  expect(result.current.containerBind.className).not.toMatch(/\bbg-white\b/);
});

test("it should use a lighter disabled background on filled fields", () => {
  const { result } = renderUseFormField({ disabled: true, variant: "filled" });

  expect(result.current.containerBind.className).toMatch(/\bbg-dark-50\b/);
  expect(result.current.containerBind.className).not.toMatch(/\bbg-dark-100\b/);
});

test("it should keep underlined fields transparent when disabled", () => {
  const { result } = renderUseFormField({
    disabled: true,
    variant: "underlined",
  });

  expect(result.current.containerBind.className).toMatch(/\bbg-transparent\b/);
});

test("it should skip the disabled background while invalid", () => {
  const { result } = renderUseFormField({ error: true, disabled: true });

  expect(result.current.containerBind.className).toMatch(/\bbg-error-50\b/);
  expect(result.current.containerBind.className).not.toMatch(/\bbg-dark-100\b/);
});

test("it should split the notched label background when disabled", () => {
  const { result } = renderUseFormField({ disabled: true, variant: "notched" });

  expect(result.current.fieldLabelProps.classes?.root).toMatch(
    /\bbg-linear-to-b\b/,
  );
  expect(result.current.fieldCornerProps.classes?.root).toMatch(
    /\bbg-linear-to-b\b/,
  );
});

test("it should keep the input transparent while the browser autofills it", () => {
  const { result } = renderUseFormField();

  expect(result.current.inputBind.className).toContain(
    "autofill:[transition:background-color_9999s,color_9999s]",
  );
});

test("it should paint the autofill background on the container", () => {
  const { result } = renderUseFormField();

  expect(result.current.containerBind.className).toContain(
    "has-[:autofill]:bg-primary-50",
  );
});

test("it should skip the autofill background while invalid", () => {
  const { result } = renderUseFormField({ error: true });

  expect(result.current.containerBind.className).not.toContain(
    "has-[:autofill]:bg-primary-50",
  );
});

test("it should split the notched label background while autofilled", () => {
  const { result } = renderUseFormField({ variant: "notched" });

  expect(result.current.fieldLabelProps.classes?.root).toContain(
    "group-has-[:autofill]/field:to-primary-50",
  );
  expect(result.current.fieldCornerProps.classes?.root).toContain(
    "group-has-[:autofill]/field:to-primary-50",
  );
});

test("it should be invalidated when error prop is true", () => {
  const { result } = renderUseFormField({ error: true });

  expect(result.current.invalidated).toBe(true);
});

test("it should set aria-invalid on input when error is true", () => {
  const { result } = renderUseFormField({ error: true });

  expect(result.current.inputBind["aria-invalid"]).toBe(true);
});

test("it should set aria-describedby to description id when description is shown", () => {
  const { result } = renderUseFormField({ description: "Helper" });

  expect(result.current.inputBind["aria-describedby"]).toBe(
    `${result.current.controlId}-description`,
  );
});

test("it should set aria-describedby to error id when errorMessage is shown", () => {
  const { result } = renderUseFormField({
    error: true,
    errorMessage: "Required",
  });

  expect(result.current.inputBind["aria-describedby"]).toBe(
    `${result.current.controlId}-error`,
  );
});

test("it should use id prop for controlId", () => {
  const { result } = renderUseFormField({ id: "custom-field" });

  expect(result.current.controlId).toBe("custom-field");
  expect(result.current.inputBind.id).toBe("custom-field");
});

test("it should apply stacked insets on stackedBody instead of container padding", () => {
  const { result } = renderUseFormField({
    label: "Quantity",
    variant: "stacked",
  });

  expect(result.current.containerBind.className).not.toMatch(/\bpx-/);
  expect(result.current.stackedBodyBind.className).toContain("ps-2.5");
  expect(result.current.stackedBodyBind.className).toContain("pe-2.5");
});

test("it should apply stacked insets on stackedBody when end slot is present", () => {
  const { result } = renderUseFormField({
    label: "Quantity",
    variant: "stacked",
    slots: {
      end: () => null,
    },
  });

  expect(result.current.containerBind.className).not.toMatch(/\bpx-/);
  expect(result.current.stackedBodyBind.className).toContain("ps-2.5");
});

test("it should be readonly when readonly prop is true", () => {
  const { result } = renderUseFormField({ readonly: true });

  expect(result.current.isReadonly).toBe(true);
  expect(result.current.inputBind.readOnly).toBe(true);
});

test("it should expose variantKey for filled variant", () => {
  const { result } = renderUseFormField({ variant: "filled" });

  expect(result.current.variantKey).toBe("filled");
});

test("it should expose variantKey for notched variant", () => {
  const { result } = renderUseFormField({ variant: "notched" });

  expect(result.current.variantKey).toBe("notched");
});

test("it should expose variantKey for underlined variant", () => {
  const { result } = renderUseFormField({ variant: "underlined" });

  expect(result.current.variantKey).toBe("underlined");
});

test("it should set data-bridge-rounded on the container", () => {
  const { result } = renderUseFormField();

  expect(result.current.containerBind["data-bridge-rounded"]).toBe("md");
  expect(result.current.containerBind["data-bridge-variant"]).toBe("outline");
});

test("it should keep data-bridge-rounded when variant is underlined", () => {
  const { result } = renderUseFormField({ variant: "underlined" });

  expect(result.current.containerBind["data-bridge-rounded"]).toBe("md");
  expect(result.current.containerBind["data-bridge-variant"]).toBe(
    "underlined",
  );
});

test("it should not set aria-describedby when error is true without errorMessage", () => {
  const { result } = renderUseFormField({ error: true });

  expect(result.current.inputBind["aria-describedby"]).toBeUndefined();
});

test("it should set htmlFor on fieldLabelProps to control id", () => {
  const { result } = renderUseFormField({
    label: "Email",
    controlId: "email-field",
  });

  expect(result.current.fieldLabelProps.htmlFor).toBe(result.current.controlId);
});

test("it should set error and required on fieldLabelProps", () => {
  const { result } = renderUseFormField({
    error: true,
    label: "Email",
    required: true,
  });

  expect(result.current.fieldLabelProps.error).toBe(true);
  expect(result.current.fieldLabelProps.required).toBe(true);
});

test("it should merge customProps.label into fieldLabelProps", () => {
  const { result } = renderUseFormField({
    label: "Email",
    customProps: {
      label: {
        classes: {
          root: "text-orange-600",
        },
      },
    },
  });

  expect(result.current.fieldLabelProps.classes?.root).toContain(
    "text-orange-600",
  );
});

test("it should set htmlFor on fieldCornerProps to control id", () => {
  const { result } = renderUseFormField({
    corner: "Optional",
    controlId: "email-field",
  });

  expect(result.current.fieldCornerProps.htmlFor).toBe(
    result.current.controlId,
  );
});

test("it should merge customProps.corner into fieldCornerProps", () => {
  const { result } = renderUseFormField({
    corner: "Optional",
    customProps: {
      corner: {
        classes: {
          root: "text-orange-600",
        },
      },
    },
  });

  expect(result.current.fieldCornerProps.classes?.root).toContain(
    "text-orange-600",
  );
});

test("it should apply helper inset and tighter type on description bind", () => {
  const { result } = renderUseFormField({ description: "Helper" });

  expect(result.current.descriptionBind.className).toContain("mt-1");
  expect(result.current.descriptionBind.className).toContain("text-xs");
  expect(result.current.descriptionBind.className).toContain("ps-2.5");
  expect(result.current.descriptionBind.className).toContain("pe-2.5");
});

test("it should apply helper inset and tighter type on error bind", () => {
  const { result } = renderUseFormField({
    error: true,
    errorMessage: "Required",
  });

  expect(result.current.errorBind.className).toContain("mt-1");
  expect(result.current.errorBind.className).toContain("text-xs");
  expect(result.current.errorBind.className).toContain("ps-2.5");
  expect(result.current.errorBind.className).toContain("pe-2.5");
});

test("it should apply FormField registry defaultProps", () => {
  const { result } = renderHook(() => useFormField({}, libDefaults), {
    wrapper: ({ children }) => {
      return createElement(BridgeUIProvider, {
        children,
        components: {
          FormField: { defaultProps: { variant: "filled" } },
        },
      });
    },
  });

  expect(result.current.merged.variant).toBe("filled");
});

test("it should let TextField registry override FormField chrome", () => {
  const { result } = renderHook(
    () => useFormField({}, libDefaults, { componentName: "TextField" }),
    {
      wrapper: ({ children }) => {
        return createElement(BridgeUIProvider, {
          children,
          components: {
            FormField: { defaultProps: { variant: "filled" } },
            TextField: { defaultProps: { variant: "outline" } },
          },
        });
      },
    },
  );

  expect(result.current.merged.variant).toBe("outline");
});

test("it should merge chrome, public, and instance classes on TextField", () => {
  const { result } = renderHook(
    () =>
      useFormField(
        { classes: { container: "instance-container" } },
        libDefaults,
        { componentName: "TextField" },
      ),
    {
      wrapper: ({ children }) => {
        return createElement(BridgeUIProvider, {
          children,
          components: {
            TextField: { classes: { root: "public-root" } },
            FormField: {
              classes: {
                root: "chrome-root",
                container: "chrome-container",
              },
            },
          },
        });
      },
    },
  );

  expect(result.current.rootBind.className).toContain("public-root");
  expect(result.current.rootBind.className).not.toContain("chrome-root");
  expect(result.current.containerBind.className).toContain(
    "instance-container",
  );
  expect(result.current.containerBind.className).not.toContain(
    "chrome-container",
  );
});
