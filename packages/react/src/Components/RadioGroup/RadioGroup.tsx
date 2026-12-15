// ** External Imports
import { useId, useMemo } from "react";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import { RadioGroupContext } from "@/Components/ControlGroup/controlGroup.context";
import type { ControlGroupSlots } from "@/Components/ControlGroup/controlGroup.types";
import { getControlGroupName } from "@/Components/ControlGroup/controlGroup.utils";
import { ControlGroupFrame } from "@/Components/ControlGroup/ControlGroupFrame";
import { useRadioGroup } from "@/Components/RadioGroup/hooks/useRadioGroup";
import type { RadioGroupProps } from "@/Components/RadioGroup/radioGroup.types";
import { derived } from "@/Utils";

function RadioGroup(props: RadioGroupProps) {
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
  const { setValue, currentValue } = useRadioGroup({
    value,
    onChange,
    defaultValue,
  });
  const inputName = derived(() => {
    return getControlGroupName(name, groupId);
  });

  const showDescription = derived(() => {
    return Boolean(description || slots?.description) && !error;
  });

  const showError = derived(() => {
    return Boolean(error && (errorMessage || slots?.errorMessage));
  });

  const contextValue = useMemo(() => {
    return {
      size,
      color,
      error,
      classes,
      variant,
      disabled,
      readonly,
      required,
      customProps,
      name: inputName,
      value: currentValue,
      onSelect: (nextValue: SelectValue) => {
        if (!disabled && !readonly) {
          setValue(nextValue);
        }
      },
      ariaDescribedBy: [
        showDescription ? `${groupId}-description` : undefined,
        showError ? `${groupId}-error` : undefined,
      ]
        .filter(Boolean)
        .join(" "),
    };
  }, [
    size,
    color,
    error,
    classes,
    groupId,
    variant,
    disabled,
    readonly,
    required,
    setValue,
    inputName,
    showError,
    customProps,
    currentValue,
    showDescription,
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
      <RadioGroupContext.Provider value={contextValue}>
        {children}
      </RadioGroupContext.Provider>
    </ControlGroupFrame>
  );
}

export default RadioGroup;
