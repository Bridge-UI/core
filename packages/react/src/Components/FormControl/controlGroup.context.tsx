// ** External Imports
import { createContext } from "react";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import type { ControlGroupVariant } from "@/Components/FormControl/controlGroup.types";
import type { RadioProps } from "@/Components/Radio/radio.types";
import type { SwitchProps } from "@/Components/Switch/switch.types";

interface ControlGroupContextBase<TColor, TSize> {
  /**
   * The IDs of elements that describe the control group.
   */
  ariaDescribedBy?: string;

  /**
   * The color of the control group.
   */
  color?: TColor;

  /**
   * Whether the group is disabled.
   */
  disabled: boolean;

  /**
   * Whether the group is invalid.
   */
  error: boolean;

  /**
   * The name shared by the child inputs.
   */
  name: string;

  /**
   * Whether the group value is read-only.
   */
  readonly: boolean;

  /**
   * Whether the group is required.
   */
  required: boolean;

  /**
   * The size inherited by child controls.
   */
  size?: TSize;

  /**
   * The visual variant applied to child options.
   */
  variant?: ControlGroupVariant;
}

export interface RadioGroupContextValue extends ControlGroupContextBase<
  RadioProps["color"],
  RadioProps["size"]
> {
  /**
   * Selects a radio option by value.
   */
  onSelect: (value: SelectValue) => void;

  /**
   * The currently selected value.
   */
  value: null | SelectValue;
}

export interface CheckboxGroupContextValue extends ControlGroupContextBase<
  CheckboxProps["color"],
  CheckboxProps["size"]
> {
  /**
   * Checks whether an option is disabled, including group constraints.
   */
  isOptionDisabled: (value: SelectValue, disabled?: boolean) => boolean;

  /**
   * Checks whether an option is selected.
   */
  isSelected: (value: SelectValue) => boolean;

  /**
   * The maximum number of selected options, if set.
   */
  max?: number;

  /**
   * Updates an option's selected state.
   */
  onToggle: (value: SelectValue, checked: boolean) => void;

  /**
   * Registers an option and returns a function that unregisters it.
   */
  registerOption: (value: SelectValue, disabled: boolean) => () => void;

  /**
   * The currently selected values.
   */
  value: SelectValue[];
}

export interface SwitchGroupContextValue extends ControlGroupContextBase<
  SwitchProps["color"],
  SwitchProps["size"]
> {
  /**
   * Checks whether an option is disabled, including group constraints.
   */
  isOptionDisabled: (value: SelectValue, disabled?: boolean) => boolean;

  /**
   * Checks whether an option is selected.
   */
  isSelected: (value: SelectValue) => boolean;

  /**
   * Updates an option's selected state.
   */
  onToggle: (value: SelectValue, checked: boolean) => void;

  /**
   * Registers an option and returns a function that unregisters it.
   */
  registerOption: (value: SelectValue, disabled: boolean) => () => void;

  /**
   * The currently selected values.
   */
  value: SelectValue[];
}

export const RadioGroupContext = createContext<null | RadioGroupContextValue>(
  null,
);

export const CheckboxGroupContext =
  createContext<null | CheckboxGroupContextValue>(null);

export const SwitchGroupContext = createContext<null | SwitchGroupContextValue>(
  null,
);
