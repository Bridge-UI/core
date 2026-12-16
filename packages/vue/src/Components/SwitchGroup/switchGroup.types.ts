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
import type { SwitchProps } from "@/Components/Switch/switch.types";

export interface SwitchGroupEmits extends ControlGroupEmits<SelectValue[]> {}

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
}

export interface SwitchGroupSlots extends ControlGroupSlots {}

export type SwitchGroupProps = MergeHtmlProps<
  SwitchGroupOwnProps,
  FieldsetHTMLAttributes
> & {
  /**
   * The values of the switches that are on, bound with `v-model`.
   */
  modelValue?: SelectValue[];
};
