// ** External Imports
import type { FieldsetHTMLAttributes, HTMLAttributes, ReactNode } from "react";

export type ControlGroupOrientation = "vertical" | "horizontal";

export type ControlGroupVariant = "card" | "default";

export interface ControlGroupClasses {
  /**
   * Classes merged onto the group description.
   */
  description?: string;

  /**
   * Classes merged onto the group error message.
   */
  errorMessage?: string;

  /**
   * Classes merged onto the legend.
   */
  legend?: string;

  /**
   * Classes merged onto each option control.
   */
  option?: string;

  /**
   * Classes merged onto the option list.
   */
  options?: string;

  /**
   * Classes merged onto the fieldset.
   */
  root?: string;
}

export interface ControlGroupCustomProps {
  /**
   * Props forwarded to the group description.
   */
  description?: HTMLAttributes<HTMLParagraphElement>;

  /**
   * Props forwarded to the group error message.
   */
  errorMessage?: HTMLAttributes<HTMLParagraphElement>;

  /**
   * Props forwarded to the fieldset.
   */
  fieldset?: FieldsetHTMLAttributes<HTMLFieldSetElement>;

  /**
   * Props forwarded to the legend.
   */
  legend?: HTMLAttributes<HTMLLegendElement>;

  /**
   * Props forwarded to the option list.
   */
  options?: HTMLAttributes<HTMLDivElement>;
}

export interface ControlGroupSlots {
  /**
   * Custom content for the group description.
   */
  description?: ReactNode;

  /**
   * Custom group error message content.
   */
  errorMessage?: ReactNode;

  /**
   * Custom group legend content.
   */
  legend?: ReactNode;
}

export interface ControlGroupOwnProps extends Omit<
  FieldsetHTMLAttributes<HTMLFieldSetElement>,
  | "size"
  | "color"
  | "value"
  | "children"
  | "disabled"
  | "onChange"
  | "defaultValue"
> {
  /**
   * Controls rendered within the group.
   */
  children?: ReactNode;

  /**
   * Classes for the fieldset, option list, and field messages.
   */
  classes?: ControlGroupClasses;

  /**
   * Number of option columns at the `sm` breakpoint and above.
   */
  columns?: number;

  /**
   * Helper text below the options. Hidden when invalid.
   */
  description?: string;

  /**
   * Whether every option is disabled.
   */
  disabled?: boolean;

  /**
   * Whether the group is invalid.
   */
  error?: boolean;

  /**
   * Error message below the options.
   */
  errorMessage?: string;

  /**
   * Whether not to reserve a row for the error message.
   */
  hideErrorMessage?: boolean;

  /**
   * The group legend.
   */
  label?: string;

  /**
   * The name shared by the native inputs.
   */
  name?: string;

  /**
   * Whether options are stacked or placed on a wrapping row.
   *
   * @default "vertical"
   */
  orientation?: ControlGroupOrientation;

  /**
   * Whether the current value cannot be changed.
   */
  readonly?: boolean;

  /**
   * Shows a required indicator on the legend.
   */
  required?: boolean;

  /**
   * Group legend, helper, error, and option slots.
   */
  slots?: ControlGroupSlots;

  /**
   * Visual style of each option.
   *
   * @default "default"
   */
  variant?: ControlGroupVariant;
}
