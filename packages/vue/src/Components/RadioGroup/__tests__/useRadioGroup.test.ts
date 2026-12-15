// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { defineComponent, h, ref } from "vue";

// ** Local Imports
import { useRadioGroup } from "@/Components/RadioGroup/composables/useRadioGroup";

test("it should update an uncontrolled radio selection", () => {
  let currentValue: ReturnType<typeof useRadioGroup>["currentValue"];
  let setValue: ReturnType<typeof useRadioGroup>["setValue"];

  const Wrapper = defineComponent({
    setup() {
      const model = ref<null | string>();
      const state = useRadioGroup(model, null);
      currentValue = state.currentValue;
      setValue = state.setValue;

      return () => h("div");
    },
  });

  mount(Wrapper);
  setValue!("monthly");

  expect(currentValue!.value).toBe("monthly");
});
