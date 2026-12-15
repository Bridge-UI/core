// ** External Imports
import { computed, type Ref } from "vue";

export function useControlGroupState<TValue>(
  model: Ref<TValue | undefined>,
  defaultValue: TValue,
) {
  const currentValue = computed(() => {
    return model.value === undefined ? defaultValue : model.value;
  });

  function setValue(nextValue: TValue) {
    model.value = nextValue;
  }

  return { setValue, currentValue };
}
