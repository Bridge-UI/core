// ** External Imports
import type { ComputedRef, InjectionKey } from "vue";

// ** Core Imports
import type {
  ControlGroupContextBase,
  ControlGroupSelectionState,
  SelectValue,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import type { RadioProps } from "@/Components/Radio/radio.types";
import type { SwitchProps } from "@/Components/Switch/switch.types";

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

export interface CheckboxGroupContextValue
  extends
    ControlGroupSelectionState,
    ControlGroupContextBase<CheckboxProps["color"], CheckboxProps["size"]> {}

export interface SwitchGroupContextValue
  extends
    ControlGroupSelectionState,
    ControlGroupContextBase<SwitchProps["color"], SwitchProps["size"]> {}

export const CHECKBOX_GROUP_INJECTION_KEY: InjectionKey<null | ComputedRef<CheckboxGroupContextValue>> =
  Symbol("CheckboxGroup");

export const SWITCH_GROUP_INJECTION_KEY: InjectionKey<null | ComputedRef<SwitchGroupContextValue>> =
  Symbol("SwitchGroup");

export const RADIO_GROUP_INJECTION_KEY: InjectionKey<null | ComputedRef<RadioGroupContextValue>> =
  Symbol("RadioGroup");
