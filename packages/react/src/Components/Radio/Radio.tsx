// ** External Imports
import { useContext } from "react";

// ** Core Imports
import { selectValuesEqual } from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { RadioGroupContext } from "@/Components/ControlGroup/controlGroup.context";
import {
  getControlGroupOptionClass,
  mergeControlGroupDescriptionIds,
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
    return group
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
  });

  const groupProps = derived<RadioProps>(() => {
    return group
      ? {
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
            props.value !== undefined &&
            group.value !== null &&
            selectValuesEqual(group.value, props.value),
          onChange: (event) => {
            props.onChange?.(event);

            if (
              props.value !== undefined &&
              !group.readonly &&
              !group.disabled &&
              !props.disabled
            ) {
              group.onSelect(props.value);
            }
          },
        }
      : props;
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
