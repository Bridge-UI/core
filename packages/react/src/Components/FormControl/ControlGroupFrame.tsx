// ** External Imports
import type { FieldsetHTMLAttributes, ReactNode } from "react";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { ControlGroupLegend } from "@/Components/FormControl/ControlGroupLegend";
import type { UseControlGroupFieldReturn } from "@/Components/FormControl/hooks/useControlGroupField";

interface ControlGroupFrameProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  children: ReactNode;
  error?: boolean;
  field: UseControlGroupFieldReturn;
  groupName: string;
  readonly?: boolean;
  required?: boolean;
}

export function ControlGroupFrame({
  role,
  error,
  field,
  children,
  readonly,
  required,
  className,
  groupName,
  "aria-invalid": ariaInvalid,
  "aria-required": ariaRequired,
  ...attrs
}: ControlGroupFrameProps) {
  return (
    <fieldset
      {...attrs}
      role={role}
      aria-invalid={error || ariaInvalid}
      aria-describedby={field.describedBy}
      data-bridge-control-group={groupName}
      aria-readonly={(role === "radiogroup" && readonly) || undefined}
      aria-required={(role === "radiogroup" && required) || ariaRequired}
      className={cn({
        "min-w-0 border-0 p-0": true,
        [className ?? ""]: true,
      })}
    >
      {field.showLegend && <ControlGroupLegend {...field.legendProps} />}

      {children}

      {field.showDescription && (
        <p {...field.descriptionBind}>{field.description}</p>
      )}

      {field.showErrorMessage && (
        <p {...field.errorMessageBind}>{field.errorMessage}</p>
      )}
    </fieldset>
  );
}
