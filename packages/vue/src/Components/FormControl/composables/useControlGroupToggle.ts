// ** External Imports
import { isNil, isUndefined } from "es-toolkit/compat";
import {
  computed,
  nextTick,
  ref,
  watch,
  type ComputedRef,
  type Ref,
} from "vue";

// ** Core Imports
import {
  resolveControlGroupValue,
  type ControlGroupSelectionState,
  type SelectValue,
} from "@bridge-ui/core/Domain";

/**
 * Holds the checked state of a checkbox or switch, taken from its group when it
 * has a value.
 */
export function useControlGroupToggle(
  group: null | ComputedRef<ControlGroupSelectionState>,
  props: { defaultChecked?: boolean; value?: SelectValue },
  model: Ref<boolean | undefined>,
) {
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

  // The model owns the state once it has a value, so clearing it unchecks.
  watch(
    model,
    (value) => {
      if (!isNil(value)) {
        uncontrolledChecked.value = false;
      }
    },
    { immediate: true },
  );

  async function onChange(event: Event) {
    const target = event.target as HTMLInputElement;

    if (group && !isUndefined(groupValue.value)) {
      group.value.onToggle(groupValue.value, target);
    } else {
      model.value = target.checked;

      // A bound model that stays empty, as in a wrapper without `v-model`.
      uncontrolledChecked.value = isNil(model.value) && target.checked;
    }

    // Vue leaves the native state alone when the parent rejects the change.
    await nextTick();
    target.checked = checked.value;
  }

  return { checked, onChange };
}
