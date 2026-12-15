// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { defineComponent, h, ref } from "vue";

// ** Local Imports
import { useSwitchGroup } from "@/Components/SwitchGroup/composables/useSwitchGroup";

test("it should update uncontrolled switch values", () => {
  let currentValue: ReturnType<typeof useSwitchGroup>["currentValue"];
  let setValue: ReturnType<typeof useSwitchGroup>["setValue"];

  const Wrapper = defineComponent({
    setup() {
      const model = ref<string[]>();
      const state = useSwitchGroup(model, []);
      currentValue = state.currentValue;
      setValue = state.setValue;

      return () => h("div");
    },
  });

  mount(Wrapper);
  setValue!(["orders"]);

  expect(currentValue!.value).toEqual(["orders"]);
});
