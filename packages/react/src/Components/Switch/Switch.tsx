// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { useContext } from "react";

// ** Core Imports
// ** Local Imports
import { FormControl } from "@/Components/FormControl";
import { SwitchGroupContext } from "@/Components/FormControl/controlGroup.context";
import { mergeControlGroupOptionProps } from "@/Components/FormControl/controlGroup.utils";
import { useControlGroupToggle } from "@/Components/FormControl/hooks/useControlGroupToggle";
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

  const groupProps = derived<SwitchProps>(() => {
    if (group) {
      const inheritedProps: SwitchProps = {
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
