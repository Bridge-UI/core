// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { computed, nextTick, type Ref } from "vue";

/**
 * Holds the value of a group, taken from the model when it is set.
 */
export function useControlGroupState<TValue>(
  model: Ref<TValue | undefined>,
  defaultValue: TValue,
) {
  /**
   * Value of an update that the parent did not render yet, for the updates made
   * after it in the same event.
   */
  let pendingValue: null | { value: TValue } = null;

  const currentValue = computed(() => {
    if (isUndefined(model.value)) {
      return defaultValue;
    }

    return model.value;
  });

  function updateValue(getNextValue: (previous: TValue) => TValue) {
    const previous = pendingValue ? pendingValue.value : currentValue.value;
    const nextValue = getNextValue(previous);

    if (nextValue === previous) {
      return;
    }

    const pending = { value: nextValue };

    pendingValue = pending;
    model.value = nextValue;

    // The model holds the accepted value after the parent renders.
    nextTick(() => {
      if (pendingValue === pending) {
        pendingValue = null;
      }
    });
  }

  return { updateValue, currentValue };
}
