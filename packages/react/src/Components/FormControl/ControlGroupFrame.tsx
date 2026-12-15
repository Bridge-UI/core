// ** External Imports
import type { FieldsetHTMLAttributes, ReactNode } from "react";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

interface ControlGroupFrameProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  children: ReactNode;
  error?: boolean;
  readonly?: boolean;
  required?: boolean;
}

export function ControlGroupFrame({
  error,
  children,
  readonly,
  required,
  className,
  ...attrs
}: ControlGroupFrameProps) {
  return (
    <fieldset
      {...attrs}
      aria-invalid={error || undefined}
      aria-readonly={readonly || undefined}
      aria-required={required || undefined}
      className={cn("min-w-0 border-0 p-0", className)}
    >
      {children}
    </fieldset>
  );
}
