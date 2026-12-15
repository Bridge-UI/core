// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { useCallback, useId, useMemo, useState } from "react";

// ** Core Imports
import {
  isControlGroupValueSelected,
  toggleAllControlGroupValues,
  toggleControlGroupValue,
  type ControlGroupOption,
  type SelectValue,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import type { CheckboxGroupProps } from "@/Components/CheckboxGroup/checkboxGroup.types";
import { useCheckboxGroup } from "@/Components/CheckboxGroup/hooks/useCheckboxGroup";
import { CheckboxGroupContext } from "@/Components/ControlGroup/controlGroup.context";
import type { ControlGroupSlots } from "@/Components/ControlGroup/controlGroup.types";
import {
  getControlGroupName,
  getControlGroupOptionClass,
  mergeControlGroupDescriptionIds,
} from "@/Components/ControlGroup/controlGroup.utils";
import { ControlGroupFrame } from "@/Components/ControlGroup/ControlGroupFrame";
import { derived } from "@/Utils";

function CheckboxGroup(props: CheckboxGroupProps) {
  const groupId = useId();
  const {
    id,
    max,
    name,
    color,
    label,
    slots,
    value,
    classes,
    columns,
    children,
    onChange,
    selectAll,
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
  const { setValue, currentValue } = useCheckboxGroup({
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

  const enabledOptions = derived(() => {
    return registeredOptions.filter((option) => {
      return !option.disabled;
    });
  });

  const enabledSelectedCount = derived(() => {
    return enabledOptions.filter((option) => {
      return isControlGroupValueSelected(selected, option.value);
    }).length;
  });

  const allEnabledSelected = derived(() => {
    return (
      enabledOptions.length > 0 &&
      enabledSelectedCount === enabledOptions.length
    );
  });

  const partiallySelected = derived(() => {
    return enabledSelectedCount > 0 && !allEnabledSelected;
  });

  const showDescription = derived(() => {
    return Boolean(description || slots?.description) && !error;
  });

  const showError = derived(() => {
    return Boolean(error && (errorMessage || slots?.errorMessage));
  });

  const ariaDescribedBy = derived(() => {
    return mergeControlGroupDescriptionIds(
      showDescription ? `${groupId}-description` : undefined,
      showError ? `${groupId}-error` : undefined,
    );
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
    max,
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
      {!isUndefined(selectAll) && (
        <Checkbox
          size={size}
          color={color}
          error={error}
          hideErrorMessage
          checked={allEnabledSelected}
          indeterminate={partiallySelected}
          slots={{ startLabel: selectAll }}
          disabled={disabled || enabledOptions.length === 0}
          className={getControlGroupOptionClass(variant, classes?.option)}
          onChange={() => {
            if (!disabled && !readonly) {
              setValue(
                toggleAllControlGroupValues(selected, registeredOptions, max),
              );
            }
          }}
          customProps={{
            ...customProps?.option,
            input: {
              ...customProps?.option?.input,
              "aria-describedby": mergeControlGroupDescriptionIds(
                ariaDescribedBy,
                customProps?.option?.input?.["aria-describedby"],
              ),
            },
          }}
        />
      )}
      <CheckboxGroupContext.Provider value={contextValue}>
        {children}
      </CheckboxGroupContext.Provider>
    </ControlGroupFrame>
  );
}

export default CheckboxGroup;
