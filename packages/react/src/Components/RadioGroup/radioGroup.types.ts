// ** External Imports
import type { FieldsetHTMLAttributes } from "react";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";
import type { MergeHtmlProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { ControlGroupOwnProps } from "@/Components/FormControl/controlGroup.types";
import type { RadioProps } from "@/Components/Radio/radio.types";

export interface RadioGroupCallbacks {
  /**
   * Called when a different option is selected.
   *
   * @default undefined
   */
  onChange?: (value: null | SelectValue) => void;
}

export interface RadioGroupOwnProps extends ControlGroupOwnProps {
  /**
   * Color of the radio options.
   *
   * @default "primary"
   */
  color?: RadioProps["color"];

  /**
   * Initial selection when uncontrolled.
   *
   * @default undefined
   */
  defaultValue?: null | SelectValue;

  /**
   * Size of the radio options.
   *
   * @default "md"
   */
  size?: RadioProps["size"];

  /**
   * The selected value (controlled).
   *
   * @default undefined
   */
  value?: null | SelectValue;
}

export type RadioGroupProps = MergeHtmlProps<
  RadioGroupOwnProps & RadioGroupCallbacks,
  FieldsetHTMLAttributes<HTMLFieldSetElement>
>;
