// ** External Imports
import clsx from "clsx";
import { isUndefined } from "es-toolkit/compat";
import { useContext } from "react";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { SwitchGroupContext } from "@/Components/ControlGroup/controlGroup.context";
import {
  getControlGroupOptionClass,
  mergeControlGroupOptionProps,
} from "@/Components/ControlGroup/controlGroup.utils";
import { useControlGroupToggle } from "@/Components/ControlGroup/useControlGroupToggle";
import { FormControl } from "@/Components/FormControl";
import { useSwitch } from "@/Components/Switch/hooks/useSwitch";
import type { SwitchProps } from "@/Components/Switch/switch.types";
import { derived } from "@/Utils";

function Switch(props: SwitchProps) {
  const group = useContext(SwitchGroupContext);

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
      return {
        ...mergeControlGroupOptionProps(
          groupCustomProps,
          props.customProps,
          group.ariaDescribedBy,
        ),
        row: {
          ...groupCustomProps?.row,
          ...props.customProps?.row,
          className: cn({
            "w-full items-center justify-between": true,
            [clsx(
              groupCustomProps?.row?.className,
              props.customProps?.row?.className,
            )]: true,
          }),
        },
      };
    }

    return props.customProps;
  });

  const groupProps = derived<SwitchProps>(() => {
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
        onChange: (event) => {
          props.onChange?.(event);
          group.onToggle(groupValue, event.target.checked);
        },
        className: cn(
          getControlGroupOptionClass(group.variant, group.classes?.option),
          {
            "border-b border-dark-200 pb-3 last:border-b-0 dark:border-dark-700": true,
            "w-full": true,
          },
          props.className,
        ),
      };
    }

    return props;
  });

  const { fieldBind, inputBind, thumbBind, trackBind, formControl } = useSwitch(
    groupProps,
    {
      size: "md",
      rounded: "full",
      color: "primary",
    },
  );

  return (
    <FormControl field={formControl}>
      <label htmlFor={formControl.controlId} {...fieldBind}>
        <input {...inputBind} />

        <span {...trackBind} />

        <span {...thumbBind} />
      </label>
    </FormControl>
  );
}

export default Switch;
