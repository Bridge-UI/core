// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import { useCheckbox } from "@/Components/Checkbox/hooks/useCheckbox";
import { FormControl } from "@/Components/FormControl";

function Checkbox(props: CheckboxProps) {
  const {
    checked,
    iconBind,
    CheckIcon,
    fieldBind,
    inputBind,
    formControl,
    controlBind,
    indeterminateBind,
  } = useCheckbox(props, {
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

          {props.indeterminate && <span {...indeterminateBind} />}
        </span>
      </label>
    </FormControl>
  );
}

export default Checkbox;
