// ** External Imports
import { useId, useMemo } from "react";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import { RadioGroupContext } from "@/Components/FormControl/controlGroup.context";
import { getControlGroupName } from "@/Components/FormControl/controlGroup.utils";
import { ControlGroupFrame } from "@/Components/FormControl/ControlGroupFrame";
import { useRadioGroup } from "@/Components/RadioGroup/hooks/useRadioGroup";
import type { RadioGroupProps } from "@/Components/RadioGroup/radioGroup.types";
import { derived } from "@/Utils";

function RadioGroup(props: RadioGroupProps) {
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

  const { setValue, currentValue } = useRadioGroup({
    value,
    onChange,
    defaultValue,
  });

  const inputName = derived(() => {
    return getControlGroupName(name, groupId);
  });

  const ariaDescribedBy = derived(() => {
    return fieldsetAttrs["aria-describedby"];
  });

  const contextValue = useMemo(() => {
    return {
      size,
      color,
      error,
      variant,
      disabled,
      readonly,
      required,
      name: inputName,
      ariaDescribedBy,
      value: currentValue,
      onSelect: (nextValue: SelectValue) => {
        if (!disabled && !readonly) {
          setValue(nextValue);
        }
      },
    };
  }, [
    size,
    color,
    error,
    variant,
    disabled,
    readonly,
    required,
    setValue,
    inputName,
    currentValue,
    ariaDescribedBy,
  ]);

  return (
    <ControlGroupFrame
      error={error}
      disabled={disabled}
      readonly={readonly}
      required={required}
      {...fieldsetAttrs}
    >
      <RadioGroupContext.Provider value={contextValue}>
        {children}
      </RadioGroupContext.Provider>
    </ControlGroupFrame>
  );
}

export default RadioGroup;
