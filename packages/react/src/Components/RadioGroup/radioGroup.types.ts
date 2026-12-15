// ** External Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type {
  ControlGroupClasses,
  ControlGroupCustomProps,
  ControlGroupOwnProps,
  ControlGroupSlots,
} from "@/Components/ControlGroup/controlGroup.types";
import type { RadioProps } from "@/Components/Radio/radio.types";

export interface RadioGroupCallbacks {
  /**
   * Called when a different option is selected.
   */
  onChange?: (value: null | SelectValue) => void;
}

export interface RadioGroupOwnProps
  extends ControlGroupOwnProps, RadioGroupCallbacks {
  /**
   * Color of the radio options.
   */
  color?: RadioProps["color"];

  /**
   * Extra props for the fieldset, messages, and option controls.
   */
  customProps?: RadioGroupCustomProps;

  /**
   * Initial selection when uncontrolled.
   */
  defaultValue?: null | SelectValue;

  /**
   * Size of the radio options.
   */
  size?: RadioProps["size"];

  /**
   * The selected value (controlled).
   */
  value?: null | SelectValue;
}

export type RadioGroupClasses = ControlGroupClasses;
export interface RadioGroupCustomProps extends ControlGroupCustomProps {
  /**
   * Props forwarded to each control option.
   */
  option?: RadioProps["customProps"];
}
export type RadioGroupSlots = ControlGroupSlots;
export type RadioGroupProps = RadioGroupOwnProps;
