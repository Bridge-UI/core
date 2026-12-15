// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { useContext } from "react";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import { useCheckbox } from "@/Components/Checkbox/hooks/useCheckbox";
import { FormControl } from "@/Components/FormControl";
import { CheckboxGroupContext } from "@/Components/FormControl/controlGroup.context";
import { mergeControlGroupOptionProps } from "@/Components/FormControl/controlGroup.utils";
import { useControlGroupToggle } from "@/Components/FormControl/hooks/useControlGroupToggle";
import { derived } from "@/Utils";

function Checkbox(props: CheckboxProps) {
  const group = useContext(CheckboxGroupContext);

  const { isGrouped, groupValue } = useControlGroupToggle(
    group,
    props.value,
    props.disabled,
  );

  const groupProps = derived<CheckboxProps>(() => {
    if (group) {
      const inheritedProps: CheckboxProps = {
        ...props,
        size: props.size ?? group.size,
        color: props.color ?? group.color,
        error: props.error || group.error,
        variant: props.variant ?? group.variant,
        disabled: props.disabled || group.disabled,
        readonly: props.readonly || group.readonly,
        hideErrorMessage: props.hideErrorMessage ?? true,
        customProps: mergeControlGroupOptionProps(
          undefined,
          props.customProps,
          group.ariaDescribedBy,
        ),
      };

      if (!isGrouped || isUndefined(groupValue)) {
        return inheritedProps;
      }

      return {
        ...inheritedProps,
        name: group.name,
        checked: group.isSelected(groupValue),
        disabled: group.isOptionDisabled(groupValue, props.disabled),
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
