// ** External Imports
import type { FieldsetHTMLAttributes } from "react";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";
import type { MergeHtmlProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import type { ControlGroupOwnProps } from "@/Components/FormControl/controlGroup.types";

export interface CheckboxGroupCallbacks {
  /**
   * Called when the selected options change.
   *
   * @default undefined
   */
  onChange?: (value: SelectValue[]) => void;
}

export interface CheckboxGroupOwnProps extends ControlGroupOwnProps {
  /**
   * Color of the checkbox options.
   *
   * @default "primary"
   */
  color?: CheckboxProps["color"];

  /**
   * Initial selection when uncontrolled.
   *
   * @default undefined
   */
  defaultValue?: SelectValue[];

  /**
   * Maximum number of selected options.
   *
   * @default undefined
   */
  max?: number;

  /**
   * Size of the checkbox options.
   *
   * @default "md"
   */
  size?: CheckboxProps["size"];

  /**
   * The selected values (controlled).
   *
   * @default undefined
   */
  value?: SelectValue[];
}

export type CheckboxGroupProps = MergeHtmlProps<
  CheckboxGroupOwnProps & CheckboxGroupCallbacks,
  FieldsetHTMLAttributes<HTMLFieldSetElement>
>;
