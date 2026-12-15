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
import { ControlGroupFrame } from "@/Components/ControlGroup/ControlGroupFrame";
import { SwitchGroupContext } from "@/Components/ControlGroup/controlGroup.context";
import type { ControlGroupSlots } from "@/Components/ControlGroup/controlGroup.types";
import { getControlGroupName } from "@/Components/ControlGroup/controlGroup.utils";
import { useSwitchGroup } from "@/Components/SwitchGroup/hooks/useSwitchGroup";
import type { SwitchGroupProps } from "@/Components/SwitchGroup/switchGroup.types";
import { derived } from "@/Utils";

function SwitchGroup(props: SwitchGroupProps) {
  const groupId = useId();
  const {
    id,
    name,
    color,
    label,
    slots,
    value,
    classes,
    columns,
    children,
    onChange,
    customProps,
    description,
    size = "md",
    defaultValue,
    errorMessage,
    error = false,
    disabled = false,
    readonly = false,
    required = false,
    variant = "default",
    hideErrorMessage = false,
    orientation = "vertical",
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
  const inputName = derived(() => {
    return getControlGroupName(name, groupId);
  });

  const selected = derived(() => {
    return currentValue;
  });

  const showDescription = derived(() => {
    return Boolean(description || slots?.description) && !error;
  });

  const showError = derived(() => {
    return Boolean(error && (errorMessage || slots?.errorMessage));
  });

  const ariaDescribedBy = derived(() => {
    return [
      showDescription ? `${groupId}-description` : undefined,
      showError ? `${groupId}-error` : undefined,
    ]
      .filter(Boolean)
      .join(" ");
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
    [],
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
      classes,
      variant,
      disabled,
      onToggle,
      readonly,
      required,
      isSelected,
      customProps,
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
    classes,
    variant,
    disabled,
    onToggle,
    readonly,
    required,
    selected,
    inputName,
    isSelected,
    customProps,
    registerOption,
    ariaDescribedBy,
    isOptionDisabled,
  ]);

  return (
    <ControlGroupFrame
      id={id}
      error={error}
      label={label}
      classes={classes}
      columns={columns}
      groupId={groupId}
      variant={variant}
      disabled={disabled}
      readonly={readonly}
      required={required}
      customProps={customProps}
      description={description}
      orientation={orientation}
      errorMessage={errorMessage}
      slots={slots as ControlGroupSlots}
      hideErrorMessage={hideErrorMessage}
      {...fieldsetAttrs}
    >
      <SwitchGroupContext.Provider value={contextValue}>
        {children}
      </SwitchGroupContext.Provider>
    </ControlGroupFrame>
  );
}

export default SwitchGroup;
