// ** External Imports
import type { FieldsetHTMLAttributes, ReactNode } from "react";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

interface ControlGroupFrameProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  children: ReactNode;
  error?: boolean;
  readonly?: boolean;
}

export function ControlGroupFrame({
  role,
  error,
  children,
  readonly,
  className,
  ...attrs
}: ControlGroupFrameProps) {
  return (
    <fieldset
      {...attrs}
      role={role}
      data-bridge-control-group
      aria-invalid={error || undefined}
      aria-readonly={(role === "radiogroup" && readonly) || undefined}
      className={cn({
        "min-w-0 border-0 p-0": true,
        [className ?? ""]: true,
      })}
    >
      {children}
    </fieldset>
  );
}
