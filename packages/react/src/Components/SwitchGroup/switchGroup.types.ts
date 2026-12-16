// ** External Imports
import type { FieldsetHTMLAttributes } from "react";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";
import type { MergeHtmlProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { ControlGroupOwnProps } from "@/Components/FormControl/controlGroup.types";
import type { SwitchProps } from "@/Components/Switch/switch.types";

export interface SwitchGroupCallbacks {
  /**
   * Called when the enabled switch options change.
   *
   * @default undefined
   */
  onChange?: (value: SelectValue[]) => void;
}

export interface SwitchGroupOwnProps extends ControlGroupOwnProps {
  /**
   * Color of the switch options.
   *
   * @default "primary"
   */
  color?: SwitchProps["color"];

  /**
   * Initial selection when uncontrolled.
   *
   * @default undefined
   */
  defaultValue?: SelectValue[];

  /**
   * Size of the switch options.
   *
   * @default "md"
   */
  size?: SwitchProps["size"];

  /**
   * The values of the switches that are on (controlled).
   *
   * @default undefined
   */
  value?: SelectValue[];
}

export type SwitchGroupProps = MergeHtmlProps<
  SwitchGroupOwnProps & SwitchGroupCallbacks,
  FieldsetHTMLAttributes<HTMLFieldSetElement>
>;
