// ** External Imports
import type { Slot } from "vue";

export type ControlGroupVariant = "card" | "default";

export interface ControlGroupOwnProps {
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

export interface ControlGroupSlots {
  /**
   * Contents of the fieldset.
   */
  default?: Slot;
}

export interface ControlGroupEmits<TValue> {
  /**
   * Emitted when `v-model` should update.
   */
  "update:modelValue": [value: TValue];
}
