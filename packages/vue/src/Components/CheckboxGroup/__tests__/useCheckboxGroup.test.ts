// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { defineComponent, h, ref } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { CheckboxGroupOwnProps } from "@/Components/CheckboxGroup";
import { useCheckboxGroup } from "@/Components/CheckboxGroup";

function createCheckedInput() {
  const input = document.createElement("input");

  input.type = "checkbox";
  input.checked = true;

  return input;
}

function setup(props: CheckboxGroupOwnProps) {
  let state: undefined | ReturnType<typeof useCheckboxGroup>;

  mount(
    defineComponent({
      setup() {
        state = useCheckboxGroup(props, ref<SelectValue[]>());

        return () => h("div");
      },
    }),
  );

  return state!;
}

test("it should update the uncontrolled selection", () => {
  const state = setup({ defaultValue: ["email"] });

  state.contextValue.value.onToggle("sms", createCheckedInput());

  expect(state.contextValue.value.value).toEqual(["email", "sms"]);
});

test("it should keep the selection when the group is readonly", () => {
  const state = setup({ readonly: true, defaultValue: ["email"] });

  state.contextValue.value.onToggle("sms", createCheckedInput());

  expect(state.contextValue.value.value).toEqual(["email"]);
});

test("it should expose the group state to the root and the options", () => {
  const state = setup({ size: "lg", error: true, name: "group" });

  expect(state.rootBind.value.error).toBe(true);
  expect(state.contextValue.value.size).toBe("lg");
  expect(state.contextValue.value.error).toBe(true);
  expect(state.contextValue.value.name).toBe("group");
});
