// ** External Imports
import type { ComputedRef, InjectionKey } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import type { ControlGroupVariant } from "@/Components/FormControl/controlGroup.types";
import type { RadioProps } from "@/Components/Radio/radio.types";
import type { SwitchProps } from "@/Components/Switch/switch.types";

interface ControlGroupContextBase<TColor, TSize> {
  /**
   * The ID of the element that describes the control group, used for accessibility.
   */
  ariaDescribedBy: ComputedRef<string | undefined>;

  /**
   * The color of the control group.
   */
  color: ComputedRef<TColor | undefined>;

  /**
   * Whether the group is disabled.
   */
  disabled: ComputedRef<boolean>;

  /**
   * Whether the group is invalid.
   */
  error: ComputedRef<boolean>;

  /**
   * The name shared by the child inputs.
   */
  name: ComputedRef<string>;

  /**
   * Whether the group value is read-only.
   */
  readonly: ComputedRef<boolean>;

  /**
   * Whether the group is required.
   */
  required: ComputedRef<boolean>;

  /**
   * The size inherited by child controls.
   */
  size: ComputedRef<TSize | undefined>;

  /**
   * The visual variant applied to child options.
   */
  variant: ComputedRef<undefined | ControlGroupVariant>;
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
  value: ComputedRef<null | SelectValue>;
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
  max: ComputedRef<number | undefined>;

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
  value: ComputedRef<SelectValue[]>;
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
  value: ComputedRef<SelectValue[]>;
}

export const RADIO_GROUP_INJECTION_KEY: InjectionKey<RadioGroupContextValue> =
  Symbol("RadioGroup");

export const CHECKBOX_GROUP_INJECTION_KEY: InjectionKey<CheckboxGroupContextValue> =
  Symbol("CheckboxGroup");

export const SWITCH_GROUP_INJECTION_KEY: InjectionKey<SwitchGroupContextValue> =
  Symbol("SwitchGroup");
