// ** External Imports
import { createContext } from "react";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import type {
  ControlGroupClasses,
  ControlGroupCustomProps,
  ControlGroupVariant,
} from "@/Components/ControlGroup/controlGroup.types";
import type { RadioProps } from "@/Components/Radio/radio.types";
import type { SwitchProps } from "@/Components/Switch/switch.types";

interface ControlGroupContextBase<TColor, TSize, TOptionProps> {
  /**
   * The IDs of elements that describe the control group.
   */
  ariaDescribedBy?: string;

  /**
   * The CSS classes applied to the control group.
   */
  classes?: ControlGroupClasses;

  /**
   * The color of the control group.
   */
  color?: TColor;

  /**
   * Props forwarded to group parts and child options.
   */
  customProps?: ControlGroupCustomProps & {
    /**
     * Props forwarded to each child option.
     */
    option?: TOptionProps;
  };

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
   * The CSS class for child options.
   */
  optionClassName?: string;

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
  variant: ControlGroupVariant;
}

export interface RadioGroupContextValue extends ControlGroupContextBase<
  RadioProps["color"],
  RadioProps["size"],
  RadioProps["customProps"]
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
  CheckboxProps["size"],
  CheckboxProps["customProps"]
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
  SwitchProps["size"],
  SwitchProps["customProps"]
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
