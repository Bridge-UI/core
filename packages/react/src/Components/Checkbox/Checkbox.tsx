// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { useContext } from "react";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import { useCheckbox } from "@/Components/Checkbox/hooks/useCheckbox";
import { CheckboxGroupContext } from "@/Components/ControlGroup/controlGroup.context";
import {
  getControlGroupOptionClass,
  mergeControlGroupOptionProps,
} from "@/Components/ControlGroup/controlGroup.utils";
import { useControlGroupToggle } from "@/Components/ControlGroup/useControlGroupToggle";
import { FormControl } from "@/Components/FormControl";
import { derived } from "@/Utils";

function Checkbox(props: CheckboxProps) {
  const group = useContext(CheckboxGroupContext);

  const { isGrouped, groupValue } = useControlGroupToggle(
    group,
    props.value,
    props.disabled,
  );

  const groupCustomProps = derived(() => {
    return group?.customProps?.option;
  });

  const customProps = derived(() => {
    if (isGrouped && group) {
      return mergeControlGroupOptionProps(
        groupCustomProps,
        props.customProps,
        group.ariaDescribedBy,
      );
    }

    return props.customProps;
  });

  const groupProps = derived<CheckboxProps>(() => {
    if (isGrouped && group && !isUndefined(groupValue)) {
      return {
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
      };
    }

    return props;
  });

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
