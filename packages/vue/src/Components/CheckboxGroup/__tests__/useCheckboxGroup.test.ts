// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { defineComponent, h, ref } from "vue";

// ** Local Imports
import { useCheckboxGroup } from "@/Components/CheckboxGroup/composables/useCheckboxGroup";

test("it should update an uncontrolled checkbox selection", () => {
  let currentValue: ReturnType<typeof useCheckboxGroup>["currentValue"];
  let setValue: ReturnType<typeof useCheckboxGroup>["setValue"];

  const Wrapper = defineComponent({
    setup() {
      const model = ref<string[]>();
      const state = useCheckboxGroup(model, []);
      currentValue = state.currentValue;
      setValue = state.setValue;

      return () => h("div");
    },
  });

  mount(Wrapper);
  setValue!(["email", "sms"]);

  expect(currentValue!.value).toEqual(["email", "sms"]);
});
