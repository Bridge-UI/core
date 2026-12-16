// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { computed, nextTick, ref, type ComputedRef, type Ref } from "vue";

// ** Core Imports
import {
  resolveControlGroupValue,
  type ControlGroupSelectionState,
  type SelectValue,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useModelEmit } from "@/Components/FormControl/composables/useModelEmit";

/**
 * Holds the checked state of a checkbox or switch, taken from its group when it
 * has a value.
 */
export function useControlGroupToggle(
  group: null | ComputedRef<ControlGroupSelectionState>,
  props: { defaultChecked?: boolean; value?: SelectValue },
  model: Ref<boolean | undefined>,
) {
  const emitModel = useModelEmit<boolean>();

  const uncontrolledChecked = ref(Boolean(props.defaultChecked));

  const groupValue = computed(() => {
    return resolveControlGroupValue(props.value);
  });

  const checked = computed(() => {
    if (group && !isUndefined(groupValue.value)) {
      return group.value.isSelected(groupValue.value);
    }

    return model.value ?? uncontrolledChecked.value;
  });

  async function onChange(event: Event) {
    const target = event.target as HTMLInputElement;

    if (group && !isUndefined(groupValue.value)) {
      emitModel(target.checked);
      group.value.onToggle(groupValue.value, target);
    } else {
      model.value = target.checked;
      uncontrolledChecked.value = target.checked;
    }

    // Vue leaves the native state alone when the parent rejects the change.
    await nextTick();
    target.checked = checked.value;
  }

  return { checked, onChange };
}
