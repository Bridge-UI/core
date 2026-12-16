export interface SwitchColorItem {
  /**
   * Card classes: the focus ring color and the `data-checked` state. Colors
   * without it use the ones of `primary`.
   */
  "card"?: string;

  /**
   * Focus ring classes.
   */
  "focus": string;

  /**
   * Thumb element classes.
   */
  "thumb": string;

  /**
   * Track element classes.
   */
  "track": string;

  /**
   * Track classes when checked.
   */
  "trackChecked": string;
}

export interface SwitchColor {
  /**
   * `black` high-contrast palette (black / white only).
   */
  "black": SwitchColorItem;

  /**
   * `dark` semantic color palette.
   */
  "dark": SwitchColorItem;

  /**
   * `error` semantic color palette.
   */
  "error": SwitchColorItem;

  /**
   * Info semantic color palette.
   */
  "info": SwitchColorItem;

  /**
   * `primary` semantic color palette.
   */
  "primary": SwitchColorItem;

  /**
   * `secondary` semantic color palette.
   */
  "secondary": SwitchColorItem;

  /**
   * `success` semantic color palette.
   */
  "success": SwitchColorItem;

  /**
   * `warning` semantic color palette.
   */
  "warning": SwitchColorItem;
}

export const colorProps: SwitchColor = {
  "dark": {
    "thumb": "bg-white",
    "focus": "ring-dark-500/30",
    "trackChecked": "bg-dark-600",
    "track": "bg-dark-200 dark:bg-dark-700",
    "card":
      "data-checked:border-dark-500 data-checked:bg-dark-50 ring-dark-500/30 dark:data-checked:bg-dark-800",
  },
  "info": {
    "thumb": "bg-white",
    "focus": "ring-info-500/30",
    "trackChecked": "bg-info-600",
    "track": "bg-dark-200 dark:bg-dark-700",
    "card":
      "data-checked:border-info-500 data-checked:bg-info-50 ring-info-500/30 dark:data-checked:bg-info-950",
  },
  "error": {
    "thumb": "bg-white",
    "focus": "ring-error-500/30",
    "trackChecked": "bg-error-600",
    "track": "bg-dark-200 dark:bg-dark-700",
    "card":
      "data-checked:border-error-500 data-checked:bg-error-50 ring-error-500/30 dark:data-checked:bg-error-950",
  },
  "primary": {
    "thumb": "bg-white",
    "focus": "ring-primary-500/30",
    "trackChecked": "bg-primary-600",
    "track": "bg-dark-200 dark:bg-dark-700",
    "card":
      "data-checked:border-primary-500 data-checked:bg-primary-50 ring-primary-500/30 dark:data-checked:bg-primary-950",
  },
  "success": {
    "thumb": "bg-white",
    "focus": "ring-success-500/30",
    "trackChecked": "bg-success-600",
    "track": "bg-dark-200 dark:bg-dark-700",
    "card":
      "data-checked:border-success-500 data-checked:bg-success-50 ring-success-500/30 dark:data-checked:bg-success-950",
  },
  "warning": {
    "thumb": "bg-white",
    "focus": "ring-warning-500/30",
    "trackChecked": "bg-warning-600",
    "track": "bg-dark-200 dark:bg-dark-700",
    "card":
      "data-checked:border-warning-500 data-checked:bg-warning-50 ring-warning-500/30 dark:data-checked:bg-warning-950",
  },
  "secondary": {
    "thumb": "bg-white",
    "focus": "ring-secondary-500/30",
    "trackChecked": "bg-secondary-600",
    "track": "bg-dark-200 dark:bg-dark-700",
    "card":
      "data-checked:border-secondary-500 data-checked:bg-secondary-50 ring-secondary-500/30 dark:data-checked:bg-secondary-950",
  },
  "black": {
    "thumb": "bg-white dark:bg-black",
    "track": "bg-dark-200 dark:bg-dark-700",
    "trackChecked": "bg-black dark:bg-white",
    "focus": "ring-black/30 dark:ring-white/30",
    "card":
      "data-checked:border-black data-checked:bg-dark-50 ring-black/30 dark:data-checked:border-white dark:data-checked:bg-dark-800 dark:ring-white/30",
  },
};
