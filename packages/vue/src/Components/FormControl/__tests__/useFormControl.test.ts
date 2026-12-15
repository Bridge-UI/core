// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";

// ** Local Imports
import {
  useFormControl,
  type FormControlOwnProps,
} from "@/Components/FormControl";

const libDefaults = {
  size: "md",
  error: false,
  hideErrorMessage: false,
} satisfies Partial<FormControlOwnProps>;

function mountUseFormControl(
  props: Omit<FormControlOwnProps, "field"> = {},
  attrs: Record<string, unknown> = {},
) {
  let result!: ReturnType<typeof useFormControl>;

  const Wrapper = defineComponent({
    inheritAttrs: false,
    setup() {
      result = useFormControl(() => ({ ...attrs, ...props }), libDefaults);

      return () => h("div");
    },
  });

  mount(Wrapper, { attrs });

  return result;
}

test("it should merge default size and error flags", () => {
  const { merged } = mountUseFormControl();

  expect(merged.value.size).toBe("md");
  expect(merged.value.error).toBe(false);
  expect(merged.value.hideErrorMessage).toBe(false);
});

test("it should apply reactive card styling with custom class precedence", async () => {
  const variant = ref<"card" | "default">("card");
  let result!: ReturnType<typeof useFormControl>;
  const Wrapper = defineComponent({
    setup() {
      result = useFormControl(
        () => ({
          class: "p-5",
          classes: { root: "p-4" },
          customProps: { root: { class: "shadow-lg" } },
        }),
        libDefaults,
        { variant },
      );

      return () => h("div");
    },
  });

  mount(Wrapper);

  expect(result.isCard.value).toBe(true);
  expect(result.rootBind.value.class).toContain("p-5");
  expect(result.rootBind.value.class).toContain("border");
  expect(result.rootBind.value.class).not.toContain("p-3");
  expect(result.rootBind.value.class).not.toContain("p-4");
  expect(result.rootBind.value.class).toContain("shadow-lg");
  variant.value = "default";
  await nextTick();
  expect(result.isCard.value).toBe(false);
  expect(result.rootBind.value.class).not.toContain("border");
});

test("it should override size when prop is passed", () => {
  const { merged } = mountUseFormControl({ size: "lg" });

  expect(merged.value.size).toBe("lg");
});

test("it should mark field as invalidated when error is true", () => {
  const { invalidated } = mountUseFormControl({ error: true });

  expect(invalidated.value).toBe(true);
});

test("it should expose control id from controlId prop", () => {
  const { controlId } = mountUseFormControl({}, { controlId: "custom-id" });

  expect(controlId.value).toBe("custom-id");
});

test("it should fallback controlId to inherited id when controlId is not provided", () => {
  const { controlId } = mountUseFormControl({}, { id: "inherited-id" });

  expect(controlId.value).toBe("inherited-id");
});

test("it should forward disabled and readonly on controlBind", () => {
  const { controlBind } = mountUseFormControl({
    disabled: true,
    readonly: true,
  });

  expect(controlBind.value.disabled).toBe(true);
  expect(controlBind.value.readonly).toBe(true);
});

test("it should set aria-invalid on controlBind when error is set", () => {
  const { controlBind } = mountUseFormControl({ error: true });

  expect(controlBind.value["aria-invalid"]).toBe(true);
});

test("it should set aria-describedby on controlBind when description is provided", () => {
  const { controlBind } = mountUseFormControl(
    { description: "Helper" },
    { controlId: "form-control-id" },
  );

  expect(controlBind.value["aria-describedby"]).toBe(
    "form-control-id-description",
  );
});

test("it should set label for attribute to control id", () => {
  const { controlId, fieldLabelProps } = mountUseFormControl(
    { endLabel: "Label" },
    { controlId: "form-control-id" },
  );

  expect(fieldLabelProps.value.endLabel.for).toBe(controlId.value);
});

test("it should set error on end label props when invalidated", () => {
  const { fieldLabelProps } = mountUseFormControl({
    error: true,
    endLabel: "Label",
  });

  expect(fieldLabelProps.value.endLabel.error).toBe(true);
});

test("it should set required on end label props when required is true", () => {
  const { fieldLabelProps } = mountUseFormControl({
    required: true,
    endLabel: "Label",
  });

  expect(fieldLabelProps.value.endLabel.required).toBe(true);
});

test("it should merge customProps.endLabel into fieldLabelProps", () => {
  const { fieldLabelProps } = mountUseFormControl({
    endLabel: "Label",
    customProps: {
      endLabel: {
        classes: {
          root: "text-orange-600",
        },
      },
    },
  });

  expect(fieldLabelProps.value.endLabel.classes?.root).toContain(
    "text-orange-600",
  );
});

test("it should reserve error message space by default", () => {
  const { reservesErrorMessageSpace } = mountUseFormControl();

  expect(reservesErrorMessageSpace.value).toBe(true);
});

test("it should not reserve error message space when hideErrorMessage is true", () => {
  const { reservesErrorMessageSpace } = mountUseFormControl({
    hideErrorMessage: true,
  });

  expect(reservesErrorMessageSpace.value).toBe(false);
});
