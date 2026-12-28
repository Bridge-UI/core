// ** External Imports
import type { InputHTMLAttributes } from "react";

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

export interface NumberFieldOwnProps extends Omit<
  FormFieldOwnProps,
  "field" | "classes" | "endIcon" | "children" | "onChange" | "startIcon"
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
   * The maximum value.
   */
  max?: number;

  /**
   * The minimum value.
   */
  min?: number;

  /**
   * Emits the numeric value when it changes, or `null` when the field is
   * cleared.
   */
  onChange?: (value: null | number) => void;

  /**
   * The step increment value.
   *
   * @default 1
   */
  step?: number;

  /**
   * The value. Pass it with `onChange` to control the field; `null` keeps
   * the field empty.
   */
  value?: null | number | string;
}

export interface NumberFieldSlots extends FormFieldSlots {}

export type NumberFieldProps = MergeHtmlProps<
  NumberFieldOwnProps,
  Omit<InputHTMLAttributes<HTMLInputElement>, "onChange">
>;
