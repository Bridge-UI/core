// ** External Imports
import type { ReactNode } from "react";

// ** Core Imports
import type { ControlGroupVariant } from "@bridge-ui/core/Domain";

export interface ControlGroupOwnProps {
  /**
   * Contents of the fieldset.
   *
   * @default undefined
   */
  children?: ReactNode;

  /**
   * Helper text below the options. Hidden while the error message is shown.
   *
   * @default undefined
   */
  description?: string;

  /**
   * Whether every control is disabled.
   *
   * @default false
   */
  disabled?: boolean;

  /**
   * Whether the group is invalid.
   *
   * @default false
   */
  error?: boolean;

  /**
   * Error message below the options, shown when `error` is set.
   *
   * @default undefined
   */
  errorMessage?: string;

  /**
   * The legend of the group.
   *
   * @default undefined
   */
  label?: string;

  /**
   * The name shared by the native inputs. Generated when not set.
   *
   * @default undefined
   */
  name?: string;

  /**
   * Whether the current value cannot be changed.
   *
   * @default false
   */
  readonly?: boolean;

  /**
   * Shows the required asterisk on the legend. `RadioGroup` also sets
   * `aria-required`.
   *
   * @default false
   */
  required?: boolean;

  /**
   * Custom content for the legend and the messages.
   *
   * @default undefined
   */
  slots?: ControlGroupSlots;

  /**
   * Default visual style for child controls.
   *
   * @default "default"
   */
  variant?: ControlGroupVariant;
}

export interface ControlGroupSlots {
  /**
   * Helper text below the options.
   */
  description?: ReactNode;

  /**
   * Custom error message content.
   */
  errorMessage?: ReactNode;

  /**
   * Custom legend content.
   */
  label?: ReactNode;
}
