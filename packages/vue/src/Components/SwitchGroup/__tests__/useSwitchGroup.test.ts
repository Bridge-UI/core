// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { defineComponent, h, ref } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { SwitchGroupOwnProps } from "@/Components/SwitchGroup";
import { useSwitchGroup } from "@/Components/SwitchGroup";

function createCheckedInput() {
  const input = document.createElement("input");

  input.type = "checkbox";
  input.checked = true;

  return input;
}

function setup(props: SwitchGroupOwnProps) {
  let state: undefined | ReturnType<typeof useSwitchGroup>;

  mount(
    defineComponent({
      setup() {
        state = useSwitchGroup(props, ref<SelectValue[]>());

        return () => h("div");
      },
    }),
  );

  return state!;
}

test("it should update the uncontrolled selection", () => {
  const state = setup({ defaultValue: ["orders"] });

  state.contextValue.value.onToggle("stock", createCheckedInput());

  expect(state.contextValue.value.value).toEqual(["orders", "stock"]);
});

test("it should keep the selection when the group is readonly", () => {
  const state = setup({ readonly: true, defaultValue: ["orders"] });

  state.contextValue.value.onToggle("stock", createCheckedInput());

  expect(state.contextValue.value.value).toEqual(["orders"]);
});

test("it should expose the group state to the root and the options", () => {
  const state = setup({ size: "lg", error: true, name: "group" });

  expect(state.rootBind.value.error).toBe(true);
  expect(state.contextValue.value.size).toBe("lg");
  expect(state.contextValue.value.error).toBe(true);
  expect(state.contextValue.value.name).toBe("group");
});
