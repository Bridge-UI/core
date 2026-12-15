// ** External Imports
import type { FieldsetHTMLAttributes, ReactNode } from "react";

export type ControlGroupVariant = "card" | "default";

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
   * Contents of the fieldset.
   */
  children?: ReactNode;

  /**
   * Whether every control is disabled.
   */
  disabled?: boolean;

  /**
   * Whether the group is invalid.
   */
  error?: boolean;

  /**
   * The name shared by the native inputs.
   */
  name?: string;

  /**
   * Whether the current value cannot be changed.
   */
  readonly?: boolean;

  /**
   * Whether the group is required.
   */
  required?: boolean;

  /**
   * Default visual style for child controls.
   */
  variant?: ControlGroupVariant;
}
