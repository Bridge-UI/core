// ** External Imports
import type { ButtonHTMLAttributes, InputHTMLAttributes } from "react";

// ** Core Imports
import type { StepperFieldControlVariant } from "@bridge-ui/core/Tokens";
import type { MergeHtmlProps, MergeProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  FormFieldClasses,
  FormFieldCustomProps,
  FormFieldOwnProps,
  FormFieldSlots,
} from "@/Components/FormField/formField.types";
import type { IconProps } from "@/Components/Icon";

export interface StepperFieldControlVariantOverrides {}

export interface StepperFieldCallbacks {
  /**
   * Called when the decrement button is pressed (and on each repeat while it
   * is held), or on `ArrowDown` when the input is not a number input. Return
   * `false` to stop the repeat, as at a lower bound.
   */
  onDecrement?: () => void | boolean;

  /**
   * Called when the increment button is pressed (and on each repeat while it
   * is held), or on `ArrowUp` when the input is not a number input. Return
   * `false` to stop the repeat, as at an upper bound.
   */
  onIncrement?: () => void | boolean;
}

export interface StepperFieldClasses extends FormFieldClasses {
  /**
   * The classes to apply to the decrement button.
   */
  decrement?: string;

  /**
   * The classes to apply to the increment button.
   */
  increment?: string;
}

export interface StepperFieldCustomProps extends FormFieldCustomProps {
  /**
   * Props forwarded to the decrement button.
   *
   * @default undefined
   */
  decrement?: ButtonHTMLAttributes<HTMLButtonElement>;

  /**
   * Props forwarded to the decrement `Icon` (`icon` is set by the field).
   *
   * @default undefined
   */
  decrementIcon?: Partial<Omit<IconProps, "icon">>;

  /**
   * Props forwarded to the increment button.
   *
   * @default undefined
   */
  increment?: ButtonHTMLAttributes<HTMLButtonElement>;

  /**
   * Props forwarded to the increment `Icon` (`icon` is set by the field).
   *
   * @default undefined
   */
  incrementIcon?: Partial<Omit<IconProps, "icon">>;
}

export interface StepperFieldOwnProps extends Omit<
  FormFieldOwnProps,
  "field" | "classes" | "endIcon" | "children" | "startIcon"
> {
  /**
   * The classes to apply to the stepper field.
   */
  classes?: StepperFieldClasses;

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
    StepperFieldControlVariantOverrides
  >;

  /**
   * Extra props for FormField parts and the stepper buttons.
   *
   * @default undefined
   */
  customProps?: StepperFieldCustomProps;

  /**
   * Registry key whose config (classes, default props, tokens) the field
   * reads.
   *
   * @default "StepperField"
   * @internal Set by `NumberField`.
   */
  registryName?: "NumberField" | "StepperField";
}

export interface StepperFieldSlots extends FormFieldSlots {}

export type StepperFieldProps = MergeHtmlProps<
  StepperFieldOwnProps & StepperFieldCallbacks,
  InputHTMLAttributes<HTMLInputElement>
>;
