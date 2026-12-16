// ** External Imports
import type { FieldsetHTMLAttributes, ReactNode } from "react";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

interface ControlGroupFrameProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  children: ReactNode;
  error?: boolean;
  groupName: string;
  readonly?: boolean;
}

export function ControlGroupFrame({
  role,
  error,
  children,
  readonly,
  className,
  groupName,
  ...attrs
}: ControlGroupFrameProps) {
  return (
    <fieldset
      {...attrs}
      role={role}
      aria-invalid={error || undefined}
      data-bridge-control-group={groupName}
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
