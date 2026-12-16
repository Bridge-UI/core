// ** External Imports
import { computed, type Ref } from "vue";

// ** Core Imports
import {
  isControlGroupLimitReached,
  isControlGroupValueSelected,
  toggleControlGroupValue,
  type ControlGroupSelectionState,
  type SelectValue,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useControlGroupState } from "@/Components/FormControl/composables/useControlGroupState";

type ControlGroupSelectionProps = {
  defaultValue?: SelectValue[];
  disabled?: boolean;
  max?: number;
  readonly?: boolean;
};

/**
 * Holds the selected values of a group.
 */
export function useControlGroupSelection(
  props: ControlGroupSelectionProps,
  model: Ref<undefined | SelectValue[]>,
) {
  const { setValue, currentValue } = useControlGroupState(
    model,
    props.defaultValue ?? [],
  );

  function isSelected(value: SelectValue) {
    return isControlGroupValueSelected(currentValue.value, value);
  }

  function isOptionDisabled(value: SelectValue, disabled = false) {
    if (props.disabled || disabled) {
      return true;
    }

    return (
      !isSelected(value) &&
      isControlGroupLimitReached(currentValue.value, props.max)
    );
  }

  function onToggle(value: SelectValue, input: HTMLInputElement) {
    if (props.disabled || props.readonly) {
      return;
    }

    const nextValue = toggleControlGroupValue(
      currentValue.value,
      value,
      input,
      props.max,
    );

    if (nextValue !== currentValue.value) {
      setValue(nextValue);
    }
  }

  return computed((): ControlGroupSelectionState => {
    return {
      onToggle,
      isSelected,
      isOptionDisabled,
      value: currentValue.value,
    };
  });
}
