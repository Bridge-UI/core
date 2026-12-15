// ** External Imports
import { useCallback, useId, useMemo, useState } from "react";

// ** Core Imports
import {
  isControlGroupValueSelected,
  toggleControlGroupValue,
  type ControlGroupOption,
  type SelectValue,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { ControlGroupFrame } from "@/Components/FormControl/ControlGroupFrame";
import { SwitchGroupContext } from "@/Components/FormControl/controlGroup.context";
import { getControlGroupName } from "@/Components/FormControl/controlGroup.utils";
import { useSwitchGroup } from "@/Components/SwitchGroup/hooks/useSwitchGroup";
import type { SwitchGroupProps } from "@/Components/SwitchGroup/switchGroup.types";
import { derived } from "@/Utils";

function SwitchGroup(props: SwitchGroupProps) {
  const groupId = useId();

  const {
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

  const { setValue, currentValue } = useSwitchGroup({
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
      return disabled || optionDisabled;
    },
    [disabled],
  );

  const onToggle = useCallback(
    (optionValue: SelectValue, checked: boolean) => {
      if (readonly || disabled || isSelected(optionValue) === checked) {
        return;
      }

      setValue(
        toggleControlGroupValue(selected, optionValue, registeredOptions),
      );
    },
    [disabled, readonly, selected, setValue, isSelected, registeredOptions],
  );

  const contextValue = useMemo(() => {
    return {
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
      <SwitchGroupContext.Provider value={contextValue}>
        {children}
      </SwitchGroupContext.Provider>
    </ControlGroupFrame>
  );
}

export default SwitchGroup;
