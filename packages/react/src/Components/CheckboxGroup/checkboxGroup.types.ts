// ** External Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import type {
  ControlGroupClasses,
  ControlGroupCustomProps,
  ControlGroupOwnProps,
  ControlGroupSlots,
} from "@/Components/ControlGroup/controlGroup.types";

export interface CheckboxGroupCallbacks {
  /**
   * Called when the selected options change.
   */
  onChange?: (value: SelectValue[]) => void;
}

export interface CheckboxGroupOwnProps
  extends ControlGroupOwnProps, CheckboxGroupCallbacks {
  /**
   * Color of the checkbox options.
   */
  color?: CheckboxProps["color"];

  /**
   * Extra props for the fieldset, messages, and option controls.
   */
  customProps?: CheckboxGroupCustomProps;

  /**
   * Initial selection when uncontrolled.
   */
  defaultValue?: SelectValue[];

  /**
   * Maximum number of selected options.
   */
  max?: number;

  /**
   * Adds a checkbox that selects enabled options.
   */
  selectAll?: string;

  /**
   * Size of the checkbox options.
   */
  size?: CheckboxProps["size"];

  /**
   * The selected values (controlled).
   */
  value?: SelectValue[];
}

export type CheckboxGroupClasses = ControlGroupClasses;
export interface CheckboxGroupCustomProps extends ControlGroupCustomProps {
  /**
   * Props forwarded to each control option.
   */
  option?: CheckboxProps["customProps"];
}
export type CheckboxGroupSlots = ControlGroupSlots;
export type CheckboxGroupProps = CheckboxGroupOwnProps;
