// ** External Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import type { ControlGroupOwnProps } from "@/Components/FormControl/controlGroup.types";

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
   * Initial selection when uncontrolled.
   */
  defaultValue?: SelectValue[];

  /**
   * Maximum number of selected options.
   */
  max?: number;

  /**
   * Size of the checkbox options.
   */
  size?: CheckboxProps["size"];

  /**
   * The selected values (controlled).
   */
  value?: SelectValue[];
}

export type CheckboxGroupProps = CheckboxGroupOwnProps;
