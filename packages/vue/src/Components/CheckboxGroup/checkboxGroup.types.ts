// ** External Imports
import type { HTMLAttributes } from "vue";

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

export type CheckboxGroupEmits = ControlGroupEmits<SelectValue[]>;

export type CheckboxGroupOwnProps = ControlGroupOwnProps & {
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
};

export type CheckboxGroupSlots = ControlGroupSlots;

export type CheckboxGroupProps = MergeHtmlProps<
  CheckboxGroupOwnProps,
  HTMLAttributes
> & {
  /**
   * The selected values, bound with `v-model`.
   */
  modelValue?: SelectValue[];
};
