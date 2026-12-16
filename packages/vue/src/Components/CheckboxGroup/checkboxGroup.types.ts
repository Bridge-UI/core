// ** External Imports
import type { FieldsetHTMLAttributes } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";
import type { MergeHtmlProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import type {
  ControlGroupEmits,
  ControlGroupOwnProps,
  ControlGroupSlots,
} from "@/Components/FormControl/controlGroup.types";

export interface CheckboxGroupEmits extends ControlGroupEmits<SelectValue[]> {}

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
}

export interface CheckboxGroupSlots extends ControlGroupSlots {}

export type CheckboxGroupProps = MergeHtmlProps<
  CheckboxGroupOwnProps,
  FieldsetHTMLAttributes
> & {
  /**
   * The selected values, bound with `v-model`.
   */
  modelValue?: SelectValue[];
};
