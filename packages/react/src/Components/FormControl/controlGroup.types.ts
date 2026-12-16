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
   * Default visual style for child controls.
   *
   * @default "default"
   */
  variant?: ControlGroupVariant;
}
