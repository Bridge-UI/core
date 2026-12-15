/**
 * Classes applied to each option by the control group variant.
 */
export interface ControlGroupVariantItem {
  /**
   * Classes for the option surface.
   */
  "option": string;
}

/**
 * Visual variants for control group options.
 */
export interface ControlGroupVariant {
  /**
   * Bordered tile with a selected state.
   */
  "card": ControlGroupVariantItem;

  /**
   * Standard unboxed option.
   */
  "default": ControlGroupVariantItem;
}

/**
 * Default control group variant classes.
 */
export const variantProps: ControlGroupVariant = {
  "default": {
    "option": "",
  },
  "card": {
    "option":
      "rounded-md border border-dark-200 p-3 transition has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-500/30 dark:border-dark-700 dark:has-[:checked]:bg-primary-950",
  },
};
