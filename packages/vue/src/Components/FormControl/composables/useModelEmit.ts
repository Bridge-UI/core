// ** External Imports
import { getCurrentInstance } from "vue";

/**
 * Returns a function that emits `update:modelValue`. `defineModel` emits only
 * when its own value changes, which misses the changes of a control whose state
 * lives elsewhere, such as in its group.
 */
export function useModelEmit<TValue>() {
  const instance = getCurrentInstance();

  return (value: TValue) => {
    instance?.emit("update:modelValue", value);
  };
}
