// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { useCallback, useId, useMemo, useState } from "react";

// ** Core Imports
import {
  isControlGroupValueSelected,
  toggleControlGroupValue,
  type ControlGroupOption,
  type SelectValue,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import type { CheckboxGroupProps } from "@/Components/CheckboxGroup/checkboxGroup.types";
import { useCheckboxGroup } from "@/Components/CheckboxGroup/hooks/useCheckboxGroup";
import { CheckboxGroupContext } from "@/Components/FormControl/controlGroup.context";
import { getControlGroupName } from "@/Components/FormControl/controlGroup.utils";
import { ControlGroupFrame } from "@/Components/FormControl/ControlGroupFrame";
import { derived } from "@/Utils";

function CheckboxGroup(props: CheckboxGroupProps) {
  const groupId = useId();

  const {
    max,
    name,
    color,
    value,
    variant,
    children,
    onChange,
    size = "md",
    defaultValue,
    error = false,
    disabled = false,
    readonly = false,
    required = false,
    ...fieldsetAttrs
  } = props;

  const { setValue, currentValue } = useCheckboxGroup({
    value,
    onChange,
    defaultValue,
  });

  const [registeredOptions, setRegisteredOptions] = useState<
    ControlGroupOption[]
  >([]);

  const selected = derived(() => {
    return currentValue;
  });

  const inputName = derived(() => {
    return getControlGroupName(name, groupId);
  });

  const ariaDescribedBy = derived(() => {
    return fieldsetAttrs["aria-describedby"];
  });

  const registerOption = useCallback(
    (optionValue: SelectValue, optionDisabled: boolean) => {
      const option: ControlGroupOption = {
        value: optionValue,
        disabled: optionDisabled,
        label: String(optionValue),
      };
      const key = String(optionValue);

      setRegisteredOptions((previous) => {
        const index = previous.findIndex((entry) => {
          return String(entry.value) === key;
        });

        if (index < 0) {
          return [...previous, option];
        }

        if (previous[index]?.disabled === optionDisabled) {
          return previous;
        }

        const next = [...previous];
        next[index] = option;
        return next;
      });

      return () => {
        setRegisteredOptions((previous) => {
          return previous.filter((entry) => String(entry.value) !== key);
        });
      };
    },
    [setRegisteredOptions],
  );

  const isSelected = useCallback(
    (optionValue: SelectValue) => {
      return isControlGroupValueSelected(selected, optionValue);
    },
    [selected],
  );

  const isOptionDisabled = useCallback(
    (optionValue: SelectValue, optionDisabled = false) => {
      const maxReached = !isUndefined(max) && selected.length >= max;

      return (
        disabled || optionDisabled || (maxReached && !isSelected(optionValue))
      );
    },
    [max, disabled, isSelected, selected.length],
  );

  const onToggle = useCallback(
    (optionValue: SelectValue, checked: boolean) => {
      const currentlySelected = isSelected(optionValue);

      if (
        disabled ||
        readonly ||
        currentlySelected === checked ||
        isOptionDisabled(optionValue)
      ) {
        return;
      }

      setValue(
        toggleControlGroupValue(selected, optionValue, registeredOptions, max),
      );
    },
    [
      max,
      disabled,
      readonly,
      selected,
      setValue,
      isSelected,
      isOptionDisabled,
      registeredOptions,
    ],
  );

  const contextValue = useMemo(() => {
    return {
      max,
      size,
      color,
      error,
      variant,
      disabled,
      onToggle,
      readonly,
      required,
      isSelected,
      registerOption,
      ariaDescribedBy,
      name: inputName,
      value: selected,
      isOptionDisabled,
    };
  }, [
    max,
    size,
    color,
    error,
    variant,
    disabled,
    onToggle,
    readonly,
    required,
    selected,
    inputName,
    isSelected,
    registerOption,
    ariaDescribedBy,
    isOptionDisabled,
  ]);

  return (
    <ControlGroupFrame
      error={error}
      disabled={disabled}
      readonly={readonly}
      required={required}
      {...fieldsetAttrs}
    >
      <CheckboxGroupContext.Provider value={contextValue}>
        {children}
      </CheckboxGroupContext.Provider>
    </ControlGroupFrame>
  );
}

export default CheckboxGroup;
