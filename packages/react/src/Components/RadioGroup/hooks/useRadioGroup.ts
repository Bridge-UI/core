// ** External Imports
import { useCallback, useId, useMemo } from "react";

// ** Core Imports
import { getControlGroupName, type SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { RadioGroupContextValue } from "@/Components/FormControl/controlGroup.context";
import { useControlGroupField } from "@/Components/FormControl/hooks/useControlGroupField";
import { useControlGroupState } from "@/Components/FormControl/hooks/useControlGroupState";
import type { RadioGroupProps } from "@/Components/RadioGroup/radioGroup.types";
import { derived } from "@/Utils";

export function useRadioGroup(props: RadioGroupProps) {
  const groupId = useId();

  const {
    name,
    size,
    color,
    label,
    slots,
    value,
    variant,
    children,
    onChange,
    description,
    errorMessage,
    error = false,
    disabled = false,
    readonly = false,
    required = false,
    defaultValue = null,
    ...inheritedAttrs
  } = props;

  const { updateValue, currentValue } = useControlGroupState(
    value,
    defaultValue,
    onChange,
  );

  const inputName = derived(() => {
    return getControlGroupName(name, groupId);
  });

  const field = useControlGroupField({
    size,
    error,
    label,
    slots,
    groupId,
    required,
    description,
    errorMessage,
    componentName: "Radio",
    ariaDescribedBy: inheritedAttrs["aria-describedby"],
  });

  const ariaDescribedBy = field.describedBy;

  const onSelect = useCallback(
    (nextValue: SelectValue) => {
      if (!disabled && !readonly) {
        updateValue(() => nextValue);
      }
    },
    [disabled, readonly, updateValue],
  );

  const contextValue = useMemo((): RadioGroupContextValue => {
    return {
      size,
      color,
      error,
      variant,
      disabled,
      readonly,
      onSelect,
      name: inputName,
      ariaDescribedBy,
      value: currentValue,
    };
  }, [
    size,
    color,
    error,
    variant,
    disabled,
    onSelect,
    readonly,
    inputName,
    currentValue,
    ariaDescribedBy,
  ]);

  const rootBind = derived(() => {
    return {
      role: "radiogroup",
      ...inheritedAttrs,
      error,
      field,
      disabled,
      readonly,
      required,
      groupName: inputName,
    };
  });

  return {
    children,
    rootBind,
    contextValue,
  };
}
