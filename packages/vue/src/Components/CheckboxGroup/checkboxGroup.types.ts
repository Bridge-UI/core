// ** External Imports
import type { HTMLAttributes } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";
import type { MergeHtmlProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import type {
  ControlGroupClasses,
  ControlGroupCustomProps,
  ControlGroupEmits,
  ControlGroupOwnProps,
  ControlGroupSlots,
} from "@/Components/ControlGroup/controlGroup.types";

export type CheckboxGroupEmits = ControlGroupEmits<SelectValue[]>;

export type CheckboxGroupOwnProps = ControlGroupOwnProps & {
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
};

export type CheckboxGroupClasses = ControlGroupClasses;

export interface CheckboxGroupCustomProps extends ControlGroupCustomProps {
  /**
   * Props forwarded to each control option.
   */
  option?: CheckboxProps["customProps"];
}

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
