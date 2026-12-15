// ** External Imports
import { isNull, isUndefined } from "es-toolkit/compat";
import { useContext } from "react";

// ** Core Imports
import { selectValuesEqual } from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { RadioGroupContext } from "@/Components/ControlGroup/controlGroup.context";
import {
  getControlGroupOptionClass,
  mergeControlGroupOptionProps,
} from "@/Components/ControlGroup/controlGroup.utils";
import { FormControl } from "@/Components/FormControl";
import { useRadio } from "@/Components/Radio/hooks/useRadio";
import type { RadioProps } from "@/Components/Radio/radio.types";
import { derived } from "@/Utils";

function Radio(props: RadioProps) {
  const group = useContext(RadioGroupContext);

  const groupCustomProps = derived(() => {
    return group?.customProps?.option;
  });

  const customProps = derived(() => {
    if (group) {
      return mergeControlGroupOptionProps(
        groupCustomProps,
        props.customProps,
        group.ariaDescribedBy,
      );
    }

    return props.customProps;
  });

  const groupProps = derived<RadioProps>(() => {
    if (group) {
      return {
        ...props,
        customProps,
        name: group.name,
        hideErrorMessage: true,
        size: props.size ?? group.size,
        color: props.color ?? group.color,
        error: props.error || group.error,
        disabled: props.disabled || group.disabled,
        readonly: props.readonly || group.readonly,
        required: props.required || group.required,
        className: cn(
          getControlGroupOptionClass(group.variant, group.classes?.option),
          props.className,
        ),
        checked:
          !isNull(group.value) &&
          !isUndefined(props.value) &&
          selectValuesEqual(group.value, props.value),
        onChange: (event) => {
          props.onChange?.(event);

          if (
            !props.disabled &&
            !group.disabled &&
            !group.readonly &&
            !isUndefined(props.value)
          ) {
            group.onSelect(props.value);
          }
        },
      };
    }

    return props;
  });

  const { dotBind, fieldBind, inputBind, formControl, controlBind } = useRadio(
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

        <span {...controlBind}>
          <span {...dotBind} />
        </span>
      </label>
    </FormControl>
  );
}

export default Radio;
