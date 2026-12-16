// ** External Imports
import type { FieldsetHTMLAttributes } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";
import type { MergeHtmlProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  ControlGroupEmits,
  ControlGroupOwnProps,
  ControlGroupSlots,
} from "@/Components/FormControl/controlGroup.types";
import type { RadioProps } from "@/Components/Radio/radio.types";

export interface RadioGroupEmits extends ControlGroupEmits<null | SelectValue> {}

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
}

export interface RadioGroupSlots extends ControlGroupSlots {}

export type RadioGroupProps = MergeHtmlProps<
  RadioGroupOwnProps,
  FieldsetHTMLAttributes
> & {
  /**
   * The selected value, bound with `v-model`.
   */
  modelValue?: null | SelectValue;
};
