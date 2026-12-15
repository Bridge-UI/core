// ** External Imports
import { isNull, isUndefined } from "es-toolkit/compat";
import { useContext } from "react";

// ** Core Imports
import { selectValuesEqual } from "@bridge-ui/core/Domain";

// ** Local Imports
import { FormControl } from "@/Components/FormControl";
import { RadioGroupContext } from "@/Components/FormControl/controlGroup.context";
import { mergeControlGroupOptionProps } from "@/Components/FormControl/controlGroup.utils";
import { useRadio } from "@/Components/Radio/hooks/useRadio";
import type { RadioProps } from "@/Components/Radio/radio.types";
import { derived } from "@/Utils";

function Radio(props: RadioProps) {
  const group = useContext(RadioGroupContext);

  const customProps = derived(() => {
    if (group) {
      return mergeControlGroupOptionProps(
        undefined,
        props.customProps,
        group.ariaDescribedBy,
      );
    }

    return props.customProps;
  });

  const groupProps = derived<RadioProps>(() => {
    if (group) {
      const inheritedProps: RadioProps = {
        ...props,
        customProps,
        size: props.size ?? group.size,
        color: props.color ?? group.color,
        error: props.error || group.error,
        variant: props.variant ?? group.variant,
        disabled: props.disabled || group.disabled,
        readonly: props.readonly || group.readonly,
        required: props.required || group.required,
        hideErrorMessage: props.hideErrorMessage ?? true,
      };

      if (isUndefined(props.value)) {
        return inheritedProps;
      }

      return {
        ...inheritedProps,
        name: group.name,
        checked:
          !isNull(group.value) && selectValuesEqual(group.value, props.value),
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
