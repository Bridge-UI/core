// ** External Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type {
  ControlGroupClasses,
  ControlGroupCustomProps,
  ControlGroupOwnProps,
  ControlGroupSlots,
} from "@/Components/ControlGroup/controlGroup.types";
import type { SwitchProps } from "@/Components/Switch/switch.types";

export interface SwitchGroupCallbacks {
  /**
   * Called when the enabled switch options change.
   */
  onChange?: (value: SelectValue[]) => void;
}

export interface SwitchGroupOwnProps
  extends ControlGroupOwnProps, SwitchGroupCallbacks {
  /**
   * Color of the switch options.
   */
  color?: SwitchProps["color"];

  /**
   * Extra props for the fieldset, messages, and option controls.
   */
  customProps?: SwitchGroupCustomProps;

  /**
   * Initial selection when uncontrolled.
   */
  defaultValue?: SelectValue[];

  /**
   * Size of the switch options.
   */
  size?: SwitchProps["size"];

  /**
   * The values of switches that are on (controlled).
   */
  value?: SelectValue[];
}

export type SwitchGroupClasses = ControlGroupClasses;
export interface SwitchGroupCustomProps extends ControlGroupCustomProps {
  /**
   * Props forwarded to each control option.
   */
  option?: SwitchProps["customProps"];
}
export type SwitchGroupSlots = ControlGroupSlots;
export type SwitchGroupProps = SwitchGroupOwnProps;
