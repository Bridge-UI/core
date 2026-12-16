// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { defineComponent, h } from "vue";

// ** Local Imports
import {
  FormControl,
  useFormControl,
  type FormControlOwnProps,
} from "@/Components/FormControl";

const libDefaults = {
  size: "md",
  error: false,
  hideErrorMessage: false,
} satisfies Partial<FormControlOwnProps>;

function mountFormControl(
  props: Omit<FormControlOwnProps, "field"> = {},
  attrs: Record<string, unknown> = {},
) {
  return mount(
    defineComponent({
      inheritAttrs: false,
      setup() {
        const field = useFormControl(
          () => ({ ...attrs, ...props }),
          libDefaults,
        );

        return () =>
          h(FormControl, { field }, () =>
            h("input", {
              ...field.controlBind.value,
              type: "checkbox",
              "aria-label": "Control",
            }),
          );
      },
    }),
    { attrs },
  );
}

test("it should render the control element", () => {
  const wrapper = mountFormControl();

  expect(wrapper.find("input").exists()).toBe(true);
  expect(wrapper.find(".group\\/form-control").exists()).toBe(true);
});

test("it should render end label when endLabel prop is provided", () => {
  const wrapper = mountFormControl({ endLabel: "Email notifications" });

  expect(wrapper.text()).toContain("Email notifications");
});

test("it should link label to inherited input id when id is provided", () => {
  const wrapper = mountFormControl(
    { endLabel: "Email notifications" },
    { id: "form-control-id" },
  );

  const input = wrapper.find("input");
  const label = wrapper.find('label[for="form-control-id"]');

  expect(label.exists()).toBe(true);
  expect(input.attributes("id")).toBe("form-control-id");
});

test("it should render start and end labels when provided", () => {
  const wrapper = mountFormControl({
    endLabel: "End",
    startLabel: "Start",
  });

  expect(wrapper.text()).toContain("End");
  expect(wrapper.text()).toContain("Start");
});

test("it should render start, control, and end in DOM order", () => {
  const wrapper = mountFormControl({
    endLabel: "End",
    startLabel: "Start",
  });

  const row = wrapper.find(".group\\/form-control > div");
  const children = row.element.children;

  expect(children).toHaveLength(3);
  expect(row.classes()).toContain("flex-row");
  expect(children[2]?.textContent).toContain("End");
  expect(children[0]?.textContent).toContain("Start");
  expect(children[1]?.getAttribute("type")).toBe("checkbox");
});

test("it should keep logical DOM order under dir=rtl", () => {
  const wrapper = mount(
    defineComponent({
      inheritAttrs: false,
      setup() {
        const field = useFormControl(
          () => ({ endLabel: "End", startLabel: "Start" }),
          libDefaults,
        );

        return () =>
          h("div", { dir: "rtl" }, [
            h(FormControl, { field }, () =>
              h("input", {
                ...field.controlBind.value,
                type: "checkbox",
                "aria-label": "Control",
              }),
            ),
          ]);
      },
    }),
  );

  const row = wrapper.find(".group\\/form-control > div");
  const children = row.element.children;

  expect(children[2]?.textContent).toContain("End");
  expect(children[0]?.textContent).toContain("Start");
  expect(children[1]?.getAttribute("type")).toBe("checkbox");
});

test("it should render a required asterisk on the end label when required", () => {
  const wrapper = mountFormControl({
    required: true,
    endLabel: "Email notifications",
  });

  expect(wrapper.text()).toContain("*");
});

test("it should render description when description prop is provided", () => {
  const wrapper = mountFormControl({ description: "Helper text" });

  expect(wrapper.text()).toContain("Helper text");
});

test("it should hide the description while the error message is shown", () => {
  const wrapper = mountFormControl({
    error: true,
    errorMessage: "Required",
    description: "Helper text",
  });

  expect(wrapper.text()).not.toContain("Helper text");
});

test("it should render error message when errorMessage prop is provided", () => {
  const wrapper = mountFormControl({
    error: true,
    errorMessage: "Required",
  });

  expect(wrapper.text()).toContain("Required");
});

test("it should hide error message content when only error is true", () => {
  const wrapper = mountFormControl({ error: true });

  const errorRegion = wrapper.find('[id$="-error"]');

  expect(errorRegion.text()).toBe("");
  expect(errorRegion.exists()).toBe(true);
  expect(errorRegion.attributes("aria-hidden")).toBe("true");
});

test("it should apply disabled attribute on the control when disabled", () => {
  const wrapper = mountFormControl({ disabled: true });

  expect(wrapper.find("input").attributes("disabled")).toBeDefined();
});

test("it should apply readonly attribute on the control when readonly", () => {
  const wrapper = mountFormControl({ readonly: true });

  expect(wrapper.find("input").attributes("readonly")).toBeDefined();
});

test("it should set aria-invalid on the control when error is set", () => {
  const wrapper = mountFormControl({ error: true });

  expect(wrapper.find("input").attributes("aria-invalid")).toBe("true");
});

test("it should set aria-describedby to description id when description is shown", () => {
  const wrapper = mountFormControl(
    { description: "Helper" },
    { controlId: "field-id" },
  );

  const input = wrapper.find("input");

  expect(wrapper.find("#field-id-description").exists()).toBe(true);
  expect(input.attributes("aria-describedby")).toBe("field-id-description");
});

test("it should set aria-describedby to error id when error is shown", () => {
  const wrapper = mountFormControl(
    { error: true, errorMessage: "Required" },
    { controlId: "field-id" },
  );

  const input = wrapper.find("input");

  expect(wrapper.find("#field-id-error").exists()).toBe(true);
  expect(input.attributes("aria-describedby")).toBe("field-id-error");
});

test("it should set data-invalid on the root when error is set", () => {
  const wrapper = mountFormControl({ error: true });

  expect(wrapper.find(".group\\/form-control").attributes("data-invalid")).toBe(
    "true",
  );
});

test("it should apply error color on labels when error is set", () => {
  const wrapper = mountFormControl({
    error: true,
    endLabel: "Label",
  });

  expect(wrapper.find("label").classes()).toContain("text-error-600");
});

test("it should not render error region when hideErrorMessage is true", () => {
  const wrapper = mountFormControl({
    error: true,
    hideErrorMessage: true,
    errorMessage: "Required",
  });

  expect(wrapper.find('[id$="-error"]').exists()).toBe(false);
});

test("it should render end label from slot", () => {
  const WithSlot = defineComponent({
    inheritAttrs: false,
    setup(_, { slots }) {
      const field = useFormControl(() => ({}), libDefaults);

      return () =>
        h(
          FormControl,
          { field },
          {
            endLabel: slots.endLabel,
            default: () =>
              h("input", {
                ...field.controlBind.value,
                type: "checkbox",
                "aria-label": "Control",
              }),
          },
        );
    },
  });

  const slotWrapper = mount(WithSlot, {
    slots: {
      endLabel: () => h("span", "Slot label"),
    },
  });

  expect(slotWrapper.text()).toContain("Slot label");
});

test("it should keep the description when the error message is hidden", () => {
  const wrapper = mountFormControl({
    error: true,
    description: "Helper",
    hideErrorMessage: true,
    errorMessage: "Required",
  });

  expect(wrapper.text()).toContain("Helper");
  expect(wrapper.text()).not.toContain("Required");
});
