// ** External Imports
import clsx from "clsx";
import type { ReactNode } from "react";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  ControlGroupCustomProps,
  ControlGroupOwnProps,
} from "@/Components/ControlGroup/controlGroup.types";
import {
  getControlGroupOptionsClass,
  getControlGroupOptionsStyle,
} from "@/Components/ControlGroup/controlGroup.utils";
import { derived } from "@/Utils";

interface ControlGroupFrameProps extends Omit<
  ControlGroupOwnProps,
  "name" | "size" | "color" | "options"
> {
  children: ReactNode;
  customProps?: ControlGroupCustomProps;
  groupId: string;
}

export function ControlGroupFrame({
  error,
  label,
  slots,
  classes,
  columns,
  groupId,
  children,
  disabled,
  readonly,
  required,
  customProps,
  description,
  errorMessage,
  hideErrorMessage,
  variant = "default",
  orientation = "vertical",
  ...fieldsetProps
}: ControlGroupFrameProps) {
  const showDescription = derived(() => {
    return Boolean(description || slots?.description) && !error;
  });

  const showError = derived(() => {
    return Boolean(error && (errorMessage || slots?.errorMessage));
  });

  const descriptionId = derived(() => {
    return `${groupId}-description`;
  });

  const errorMessageId = derived(() => {
    return `${groupId}-error`;
  });

  const describedBy = derived(() => {
    return [
      fieldsetProps["aria-describedby"],
      customProps?.fieldset?.["aria-describedby"],
      showDescription ? descriptionId : undefined,
      showError ? errorMessageId : undefined,
    ]
      .filter(Boolean)
      .join(" ");
  });

  const optionStyle = derived(() => {
    return getControlGroupOptionsStyle(columns, customProps?.options?.style);
  });

  const optionsClass = derived(() => {
    return getControlGroupOptionsClass(
      orientation,
      columns,
      customProps?.options?.className ?? classes?.options,
    );
  });

  return (
    <fieldset
      {...fieldsetProps}
      {...customProps?.fieldset}
      aria-invalid={error || undefined}
      aria-readonly={readonly || undefined}
      aria-required={required || undefined}
      aria-describedby={describedBy || undefined}
      disabled={disabled || customProps?.fieldset?.disabled}
      className={cn({
        "min-w-0 border-0 p-0": true,
        [clsx(
          fieldsetProps.className,
          customProps?.fieldset?.className,
          classes?.root,
        )]: true,
      })}
    >
      {(label || slots?.legend) && (
        <legend
          {...customProps?.legend}
          className={cn({
            "mb-2 font-medium text-dark-900 dark:text-dark-100": true,
            [clsx(customProps?.legend?.className, classes?.legend)]: true,
          })}
        >
          {slots?.legend ?? label}
          {required && (
            <span aria-hidden="true" className="ms-1 text-error-600">
              *
            </span>
          )}
        </legend>
      )}

      <div
        {...customProps?.options}
        style={optionStyle}
        data-variant={variant}
        className={cn(optionsClass, customProps?.options?.className)}
      >
        {children}
      </div>

      {showDescription && (
        <p
          {...customProps?.description}
          id={descriptionId}
          className={cn({
            "mt-2 text-sm text-dark-600 dark:text-dark-300": true,
            [clsx(customProps?.description?.className, classes?.description)]:
              true,
          })}
        >
          {slots?.description ?? description}
        </p>
      )}

      {!hideErrorMessage && (
        <p
          {...customProps?.errorMessage}
          id={errorMessageId}
          aria-hidden={showError ? undefined : true}
          className={cn({
            "mt-2 min-h-5 text-sm text-error-600": true,
            [clsx(customProps?.errorMessage?.className, classes?.errorMessage)]:
              true,
          })}
        >
          {showError ? (slots?.errorMessage ?? errorMessage) : null}
        </p>
      )}
    </fieldset>
  );
}
