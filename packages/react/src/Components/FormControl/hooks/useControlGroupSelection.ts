// ** External Imports
import { useCallback, useMemo } from "react";

// ** Core Imports
import {
  isControlGroupLimitReached,
  isControlGroupValueSelected,
  toggleControlGroupValue,
  type ControlGroupSelectionState,
  type SelectValue,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useControlGroupState } from "@/Components/FormControl/hooks/useControlGroupState";

/**
 * Options for {@link useControlGroupSelection}.
 */
export type ControlGroupSelectionOptions = {
  defaultValue?: SelectValue[];
  disabled: boolean;
  max?: number;
  onChange?: (value: SelectValue[]) => void;
  readonly: boolean;
  value?: SelectValue[];
};

/**
 * Holds the selected values of a group.
 */
export function useControlGroupSelection({
  max,
  value,
  disabled,
  onChange,
  readonly,
  defaultValue = [],
}: ControlGroupSelectionOptions): ControlGroupSelectionState {
  const { updateValue, currentValue } = useControlGroupState(
    value,
    defaultValue,
    onChange,
  );

  const isSelected = useCallback(
    (optionValue: SelectValue) => {
      return isControlGroupValueSelected(currentValue, optionValue);
    },
    [currentValue],
  );

  const isOptionDisabled = useCallback(
    (optionValue: SelectValue, optionDisabled = false) => {
      if (disabled || optionDisabled) {
        return true;
      }

      return (
        !isSelected(optionValue) &&
        isControlGroupLimitReached(currentValue, max)
      );
    },
    [max, disabled, isSelected, currentValue],
  );

  const onToggle = useCallback(
    (optionValue: SelectValue, input: HTMLInputElement) => {
      if (disabled || readonly) {
        return;
      }

      updateValue((previous) => {
        return toggleControlGroupValue(previous, optionValue, input, max);
      });
    },
    [max, disabled, readonly, updateValue],
  );

  return useMemo(() => {
    return {
      onToggle,
      isSelected,
      isOptionDisabled,
      value: currentValue,
    };
  }, [onToggle, isSelected, currentValue, isOptionDisabled]);
}
