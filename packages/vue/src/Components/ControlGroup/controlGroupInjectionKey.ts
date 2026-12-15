// ** External Imports
import type { ComputedRef, InjectionKey } from "vue";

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
   * The ID of the element that describes the control group, used for accessibility.
   */
  ariaDescribedBy: ComputedRef<string | undefined>;

  /**
   * The CSS classes applied to the control group.
   */
  classes: ComputedRef<undefined | ControlGroupClasses>;

  /**
   * The color of the control group.
   */
  color: ComputedRef<TColor | undefined>;

  /**
   * Props forwarded to group parts and child options.
   */
  customProps: ComputedRef<
    | undefined
    | (ControlGroupCustomProps & {
        /**
         * Props forwarded to each child option.
         */
        option?: TOptionProps;
      })
  >;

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
  variant: ComputedRef<ControlGroupVariant>;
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
  value: ComputedRef<null | SelectValue>;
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
  value: ComputedRef<SelectValue[]>;
}

export const RADIO_GROUP_INJECTION_KEY: InjectionKey<RadioGroupContextValue> =
  Symbol("RadioGroup");

export const CHECKBOX_GROUP_INJECTION_KEY: InjectionKey<CheckboxGroupContextValue> =
  Symbol("CheckboxGroup");

export const SWITCH_GROUP_INJECTION_KEY: InjectionKey<SwitchGroupContextValue> =
  Symbol("SwitchGroup");
