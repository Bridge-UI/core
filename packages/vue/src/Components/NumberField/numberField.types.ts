// ** External Imports
import type { InputHTMLAttributes } from "vue";

// ** Core Imports
import type { StepperFieldControlVariant } from "@bridge-ui/core/Tokens";
import type { MergeHtmlProps, MergeProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  FormFieldOwnProps,
  FormFieldSlots,
} from "@/Components/FormField/formField.types";
import type {
  StepperFieldClasses,
  StepperFieldCustomProps,
} from "@/Components/StepperField/stepperField.types";

export interface NumberFieldControlVariantOverrides {}

export interface NumberFieldClasses extends StepperFieldClasses {}

export interface NumberFieldCustomProps extends StepperFieldCustomProps {}

export interface NumberFieldEmits {
  /**
   * Emitted with the numeric value when it changes, or `null` when the field
   * is cleared. Listen with `@change` / `v-on:change`.
   */
  change: [value: null | number];

  /**
   * Emitted when `v-model` should update.
   */
  "update:modelValue": [value: null | number];
}

export interface NumberFieldOwnProps extends Omit<
  FormFieldOwnProps,
  "field" | "classes" | "endIcon" | "startIcon"
> {
  /**
   * The classes to apply to the number field.
   */
  classes?: NumberFieldClasses;

  /**
   * Layout of the increment and decrement controls.
   *
   * `stacked` places them in a column at the end. `inline` places them in a
   * row at the end. `split` places decrement at the start and increment at the
   * end, and reserves the start slot (`start` / `startIcon`) for decrement.
   *
   * @default "stacked"
   */
  controlVariant?: MergeProps<
    StepperFieldControlVariant,
    NumberFieldControlVariantOverrides
  >;

  /**
   * Extra props for FormField parts and the stepper buttons.
   *
   * @default undefined
   */
  customProps?: NumberFieldCustomProps;

  /**
   * Initial value for uncontrolled usage (when `v-model` / `modelValue` is
   * not bound).
   *
   * @default undefined
   */
  defaultValue?: number;

  /**
   * The maximum value.
   */
  max?: number;

  /**
   * The minimum value.
   */
  min?: number;

  /**
   * The step increment value.
   *
   * @default 1
   */
  step?: number;
}

export interface NumberFieldSlots extends FormFieldSlots {}

export type NumberFieldProps = MergeHtmlProps<
  NumberFieldOwnProps,
  Omit<InputHTMLAttributes, "value" | "onChange" | "defaultValue">
> & {
  /**
   * Bound with `v-model` on the component (`defineModel` internally).
   */
  modelValue?: null | number;
};
