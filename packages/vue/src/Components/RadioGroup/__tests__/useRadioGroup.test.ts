// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { defineComponent, h, ref } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { RadioGroupOwnProps } from "@/Components/RadioGroup";
import { useRadioGroup } from "@/Components/RadioGroup";

function setup(props: RadioGroupOwnProps) {
  let state: undefined | ReturnType<typeof useRadioGroup>;

  mount(
    defineComponent({
      setup() {
        state = useRadioGroup(props, ref<null | SelectValue>());

        return () => h("div");
      },
    }),
  );

  return state!;
}

test("it should update the uncontrolled selection", () => {
  const state = setup({});

  state.contextValue.value.onSelect("yearly");

  expect(state.contextValue.value.value).toBe("yearly");
});

test("it should keep the selection when the group is readonly", () => {
  const state = setup({ readonly: true, defaultValue: "monthly" });

  state.contextValue.value.onSelect("yearly");

  expect(state.contextValue.value.value).toBe("monthly");
});

test("it should expose the group state to the root and the options", () => {
  const state = setup({ size: "lg", error: true, name: "group" });

  expect(state.rootBind.value.error).toBe(true);
  expect(state.contextValue.value.size).toBe("lg");
  expect(state.contextValue.value.error).toBe(true);
  expect(state.contextValue.value.name).toBe("group");
  expect(state.rootBind.value.role).toBe("radiogroup");
});
