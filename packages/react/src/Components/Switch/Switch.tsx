// ** External Imports
import clsx from "clsx";
import { isNumber, isString } from "es-toolkit";
import { useContext, useEffect } from "react";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { SwitchGroupContext } from "@/Components/ControlGroup/controlGroup.context";
import {
  getControlGroupOptionClass,
  mergeControlGroupDescriptionIds,
} from "@/Components/ControlGroup/controlGroup.utils";
import { FormControl } from "@/Components/FormControl";
import { useSwitch } from "@/Components/Switch/hooks/useSwitch";
import type { SwitchProps } from "@/Components/Switch/switch.types";

function Switch(props: SwitchProps) {
  const group = useContext(SwitchGroupContext);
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
        }
      : props.customProps;
  const groupProps: SwitchProps =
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
        }
      : props;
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
