// ** External Imports
import { isNumber, isString } from "es-toolkit";
import { isNull, isUndefined } from "es-toolkit/compat";
import { useContext, useEffect, useRef } from "react";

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
import { derived } from "@/Utils";

function Checkbox(props: CheckboxProps) {
  const group = useContext(CheckboxGroupContext);

  const unregisterOption = useRef<undefined | (() => void)>(undefined);

  const groupValue = derived<undefined | SelectValue>(() => {
    if (isNumber(props.value) || isString(props.value)) {
      return props.value;
    }

    return undefined;
  });

  const isGrouped = derived(() => {
    return !isNull(group) && !isUndefined(groupValue);
  });

  const groupCustomProps = derived(() => {
    return group?.customProps?.option;
  });

  const registerOption = derived(() => {
    return group?.registerOption;
  });

  useEffect(() => {
    if (isGrouped && !isUndefined(groupValue) && registerOption) {
      return () => {
        unregisterOption.current?.();
        unregisterOption.current = undefined;
      };
    }

    return undefined;
  }, [isGrouped, groupValue, registerOption]);

  useEffect(() => {
    if (isGrouped && !isUndefined(groupValue)) {
      unregisterOption.current = registerOption?.(
        groupValue,
        Boolean(props.disabled),
      );
    }
  }, [isGrouped, groupValue, props.disabled, registerOption]);

  const customProps = derived(() => {
    if (isGrouped && group) {
      return {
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
      };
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
