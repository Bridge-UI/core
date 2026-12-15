// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { computed, type Ref } from "vue";

export function useControlGroupState<TValue>(
  model: Ref<TValue | undefined>,
  defaultValue: TValue,
) {
  const currentValue = computed(() => {
    if (isUndefined(model.value)) {
      return defaultValue;
    }

    return model.value;
  });

  function setValue(nextValue: TValue) {
    model.value = nextValue;
  }

  return { setValue, currentValue };
}
