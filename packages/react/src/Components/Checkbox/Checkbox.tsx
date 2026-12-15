// ** External Imports
import { isNumber, isString } from "es-toolkit";
import { useContext, useEffect } from "react";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import { useCheckbox } from "@/Components/Checkbox/hooks/useCheckbox";
import { CheckboxGroupContext } from "@/Components/ControlGroup/controlGroup.context";
import {
  getControlGroupOptionClass,
  mergeControlGroupDescriptionIds,
} from "@/Components/ControlGroup/controlGroup.utils";
import { FormControl } from "@/Components/FormControl";

function Checkbox(props: CheckboxProps) {
  const group = useContext(CheckboxGroupContext);
  const groupValue: undefined | SelectValue =
    isNumber(props.value) || isString(props.value) ? props.value : undefined;
  const isGrouped = group !== null && groupValue !== undefined;
  const groupCustomProps = group?.customProps?.option;
  const registerOption = group?.registerOption;

  useEffect(() => {
    if (isGrouped && groupValue !== undefined) {
      return registerOption?.(groupValue, Boolean(props.disabled));
    }

    return undefined;
  }, [groupValue, isGrouped, registerOption]);

  useEffect(() => {
    if (isGrouped && groupValue !== undefined) {
      registerOption?.(groupValue, Boolean(props.disabled));
    }
  }, [groupValue, isGrouped, props.disabled, registerOption]);

  const customProps =
    isGrouped && group
      ? {
          ...groupCustomProps,
          ...props.customProps,
          input: {
            ...groupCustomProps?.input,
            ...props.customProps?.input,
            "aria-describedby": mergeControlGroupDescriptionIds(
              group.ariaDescribedBy,
              groupCustomProps?.input?.["aria-describedby"],
              props.customProps?.input?.["aria-describedby"],
            ),
          },
        }
      : props.customProps;
  const groupProps: CheckboxProps =
    isGrouped && group && groupValue !== undefined
      ? {
          ...props,
          customProps,
          name: group.name,
          hideErrorMessage: true,
          size: props.size ?? group.size,
          color: props.color ?? group.color,
          error: props.error || group.error,
          checked: group.isSelected(groupValue),
          readonly: props.readonly || group.readonly,
          disabled: group.isOptionDisabled(groupValue, props.disabled),
          className: cn(
            getControlGroupOptionClass(group.variant, group.classes?.option),
            props.className,
          ),
          onChange: (event) => {
            props.onChange?.(event);
            group.onToggle(groupValue, event.target.checked);
          },
        }
      : props;
  const {
    checked,
    iconBind,
    CheckIcon,
    fieldBind,
    inputBind,
    formControl,
    controlBind,
  } = useCheckbox(groupProps, {
    size: "md",
    rounded: "sm",
    color: "primary",
  });

  return (
    <FormControl field={formControl}>
      <label htmlFor={formControl.controlId} {...fieldBind}>
        <input {...inputBind} />

        <span {...controlBind}>
          {checked && !props.indeterminate && (
            <CheckIcon
              strokeWidth={3}
              className={cn({
                "h-[65%] w-[65%]": true,
                [iconBind.className ?? ""]: true,
              })}
            />
          )}

          {props.indeterminate && (
            <span className="block h-0.5 w-[55%] rounded-full bg-white" />
          )}
        </span>
      </label>
    </FormControl>
  );
}

export default Checkbox;
