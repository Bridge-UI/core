// ** External Imports
import type { Slot } from "vue";

// ** Core Imports
import type { ControlGroupVariant } from "@bridge-ui/core/Domain";

/**
 * Slots for the legend and the messages of a group.
 */
export const CONTROL_GROUP_FIELD_SLOT_NAMES = [
  "label",
  "description",
  "errorMessage",
] as const;

export interface ControlGroupEmits<TValue> {
  /**
   * Emitted when `v-model` should update.
   */
  "update:modelValue": [value: TValue];
}

export interface ControlGroupOwnProps {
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
   * Default visual style for child controls.
   *
   * @default "default"
   */
  variant?: ControlGroupVariant;
}

export interface ControlGroupSlots {
  /**
   * The options of the group.
   */
  default?: Slot;

  /**
   * Helper text below the options.
   */
  description?: Slot;

  /**
   * Custom error message content.
   */
  errorMessage?: Slot;

  /**
   * Custom legend content.
   */
  label?: Slot;
}
