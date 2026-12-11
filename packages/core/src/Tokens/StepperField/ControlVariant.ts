/**
 * Layout classes for StepperField (and NumberField) increment and decrement
 * controls.
 */
export interface StepperFieldControlVariantItem {
  /**
   * Classes for each stepper button.
   */
  "button": string;

  /**
   * Classes for the end stepper group (and the only group when not split).
   */
  "endGroup": string;

  /**
   * Classes for the start stepper group (`split` only).
   */
  "startGroup": string;
}

/**
 * Placement of StepperField (and NumberField) increment and decrement controls.
 */
export interface StepperFieldControlVariant {
  /**
   * Decrement and increment in a row at the end of the field.
   */
  "inline": StepperFieldControlVariantItem;

  /**
   * Decrement at the start of the field and increment at the end.
   */
  "split": StepperFieldControlVariantItem;

  /**
   * Increment stacked above decrement at the end of the field.
   */
  "stacked": StepperFieldControlVariantItem;
}

/**
 * Default layout classes for StepperField (and NumberField) stepper controls.
 */
export const controlVariantProps: StepperFieldControlVariant = {
  "stacked": {
    "startGroup": "",
    "button":
      "bridge-field-adornment-button inline-flex min-h-0 min-w-8 flex-1 items-center justify-center",
    "endGroup":
      "bridge-end-adornment h-auto! flex min-h-0 min-w-9 self-stretch overflow-hidden flex-col gap-px",
  },
  "inline": {
    "startGroup": "",
    "button":
      "bridge-field-adornment-button inline-flex min-h-0 min-w-8 items-center justify-center self-stretch",
    "endGroup":
      "bridge-end-adornment h-auto! flex min-h-0 min-w-9 self-stretch overflow-hidden flex-row items-stretch",
  },
  "split": {
    "endGroup":
      "bridge-end-adornment h-auto! flex min-h-0 min-w-9 self-stretch overflow-hidden flex-col",
    "button":
      "bridge-field-adornment-button inline-flex min-h-0 min-w-8 flex-1 items-center justify-center",
    "startGroup":
      "bridge-start-adornment h-auto! flex min-h-0 min-w-9 self-stretch overflow-hidden flex-col",
  },
};
