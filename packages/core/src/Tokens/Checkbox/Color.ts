export interface CheckboxColorItem {
  /**
   * Rest state classes.
   */
  "base": string;

  /**
   * Card classes: the focus ring color and the `data-checked` state. Colors
   * without it use the ones of `primary`.
   */
  "card"?: string;

  /**
   * Checked state classes.
   */
  "checked": string;

  /**
   * Focus ring classes.
   */
  "focus": string;

  /**
   * Check glyph color when selected.
   */
  "icon"?: string;
}

export interface CheckboxColor {
  /**
   * `black` high-contrast palette (black / white only).
   */
  "black": CheckboxColorItem;

  /**
   * `dark` semantic color palette.
   */
  "dark": CheckboxColorItem;

  /**
   * `error` semantic color palette.
   */
  "error": CheckboxColorItem;

  /**
   * Info semantic color palette.
   */
  "info": CheckboxColorItem;

  /**
   * `primary` semantic color palette.
   */
  "primary": CheckboxColorItem;

  /**
   * `secondary` semantic color palette.
   */
  "secondary": CheckboxColorItem;

  /**
   * `success` semantic color palette.
   */
  "success": CheckboxColorItem;

  /**
   * `warning` semantic color palette.
   */
  "warning": CheckboxColorItem;
}

export const colorProps: CheckboxColor = {
  "dark": {
    "focus": "ring-dark-500/30",
    "checked": "bg-dark-600 border-dark-600",
    "base": "border-dark-300 dark:border-dark-600",
    "card":
      "data-checked:border-dark-500 data-checked:bg-dark-50 ring-dark-500/30 dark:data-checked:bg-dark-800",
  },
  "info": {
    "focus": "ring-info-500/30",
    "checked": "bg-info-600 border-info-600",
    "base": "border-dark-300 dark:border-dark-600",
    "card":
      "data-checked:border-info-500 data-checked:bg-info-50 ring-info-500/30 dark:data-checked:bg-info-950",
  },
  "error": {
    "focus": "ring-error-500/30",
    "checked": "bg-error-600 border-error-600",
    "base": "border-dark-300 dark:border-dark-600",
    "card":
      "data-checked:border-error-500 data-checked:bg-error-50 ring-error-500/30 dark:data-checked:bg-error-950",
  },
  "primary": {
    "focus": "ring-primary-500/30",
    "base": "border-dark-300 dark:border-dark-600",
    "checked": "bg-primary-600 border-primary-600",
    "card":
      "data-checked:border-primary-500 data-checked:bg-primary-50 ring-primary-500/30 dark:data-checked:bg-primary-950",
  },
  "success": {
    "focus": "ring-success-500/30",
    "base": "border-dark-300 dark:border-dark-600",
    "checked": "bg-success-600 border-success-600",
    "card":
      "data-checked:border-success-500 data-checked:bg-success-50 ring-success-500/30 dark:data-checked:bg-success-950",
  },
  "warning": {
    "focus": "ring-warning-500/30",
    "base": "border-dark-300 dark:border-dark-600",
    "checked": "bg-warning-600 border-warning-600",
    "card":
      "data-checked:border-warning-500 data-checked:bg-warning-50 ring-warning-500/30 dark:data-checked:bg-warning-950",
  },
  "secondary": {
    "focus": "ring-secondary-500/30",
    "base": "border-dark-300 dark:border-dark-600",
    "checked": "bg-secondary-600 border-secondary-600",
    "card":
      "data-checked:border-secondary-500 data-checked:bg-secondary-50 ring-secondary-500/30 dark:data-checked:bg-secondary-950",
  },
  "black": {
    "icon": "text-white dark:text-black",
    "focus": "ring-black/30 dark:ring-white/30",
    "base": "border-dark-300 dark:border-dark-600",
    "checked": "bg-black border-black dark:bg-white dark:border-white",
    "card":
      "data-checked:border-black data-checked:bg-dark-50 ring-black/30 dark:data-checked:border-white dark:data-checked:bg-dark-800 dark:ring-white/30",
  },
};
