// ** External Imports
import type { HTMLAttributes } from "vue";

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

export type RadioGroupOwnProps = ControlGroupOwnProps & {
  /**
   * Color of the radio options.
   */
  color?: RadioProps["color"];

  /**
   * Initial selection when uncontrolled.
   */
  defaultValue?: null | SelectValue;

  /**
   * Size of the radio options.
   */
  size?: RadioProps["size"];
};

export type RadioGroupSlots = ControlGroupSlots;

export type RadioGroupProps = MergeHtmlProps<
  RadioGroupOwnProps,
  HTMLAttributes
> & {
  /**
   * The selected value, bound with `v-model`.
   */
  modelValue?: null | SelectValue;
};
