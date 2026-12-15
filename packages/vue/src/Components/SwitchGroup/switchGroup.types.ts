// ** External Imports
import type { HTMLAttributes } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";
import type { MergeHtmlProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  ControlGroupClasses,
  ControlGroupCustomProps,
  ControlGroupEmits,
  ControlGroupOwnProps,
  ControlGroupSlots,
} from "@/Components/ControlGroup/controlGroup.types";
import type { SwitchProps } from "@/Components/Switch/switch.types";

export type SwitchGroupEmits = ControlGroupEmits<SelectValue[]>;

export type SwitchGroupOwnProps = ControlGroupOwnProps & {
  /**
   * Color of the switch options.
   */
  color?: SwitchProps["color"];

  /**
   * Extra props for the fieldset, messages, and option controls.
   */
  customProps?: SwitchGroupCustomProps;

  /**
   * Initial selection when uncontrolled.
   */
  defaultValue?: SelectValue[];

  /**
   * Size of the switch options.
   */
  size?: SwitchProps["size"];
};

export type SwitchGroupClasses = ControlGroupClasses;

export interface SwitchGroupCustomProps extends ControlGroupCustomProps {
  /**
   * Props forwarded to each control option.
   */
  option?: SwitchProps["customProps"];
}

export type SwitchGroupSlots = ControlGroupSlots;

export type SwitchGroupProps = MergeHtmlProps<
  SwitchGroupOwnProps,
  HTMLAttributes
> & {
  /**
   * The values of switches that are on, bound with `v-model`.
   */
  modelValue?: SelectValue[];
};
