export interface SnackbarColorItem {
  /**
   * Leading icon component reference.
   */
  "icon"?: unknown;

  /**
   * Icon color classes.
   */
  "iconColor": string;

  /**
   * Progress bar color classes.
   */
  "progressColor": string;

  /**
   * Title text color classes. Neutral by default: the icon carries the color.
   */
  "titleColor": string;
}

export interface SnackbarColor {
  /**
   * `black` high-contrast palette (black / white only).
   */
  "black": SnackbarColorItem;

  /**
   * `dark` semantic color palette.
   */
  "dark": SnackbarColorItem;

  /**
   * `error` semantic color palette.
   */
  "error": SnackbarColorItem;

  /**
   * Info semantic color palette.
   */
  "info": SnackbarColorItem;

  /**
   * `primary` semantic color palette.
   */
  "primary": SnackbarColorItem;

  /**
   * `secondary` semantic color palette.
   */
  "secondary": SnackbarColorItem;

  /**
   * `success` semantic color palette.
   */
  "success": SnackbarColorItem;

  /**
   * `warning` semantic color palette.
   */
  "warning": SnackbarColorItem;
}

export const colorProps: SnackbarColor = {
  "black": {
    "iconColor": "text-black dark:text-white",
    "progressColor": "bg-black dark:bg-white",
    "titleColor": "text-black dark:text-white",
  },
  "info": {
    "iconColor": "text-info-800 dark:text-info-200",
    "progressColor": "bg-info-800 dark:bg-info-200",
    "titleColor": "text-dark-900 dark:text-dark-100",
  },
  "dark": {
    "iconColor": "text-dark-800 dark:text-dark-200",
    "progressColor": "bg-dark-800 dark:bg-dark-200",
    "titleColor": "text-dark-900 dark:text-dark-100",
  },
  "error": {
    "titleColor": "text-dark-900 dark:text-dark-100",
    "iconColor": "text-error-800 dark:text-error-200",
    "progressColor": "bg-error-800 dark:bg-error-200",
  },
  "primary": {
    "titleColor": "text-dark-900 dark:text-dark-100",
    "iconColor": "text-primary-800 dark:text-primary-200",
    "progressColor": "bg-primary-800 dark:bg-primary-200",
  },
  "success": {
    "titleColor": "text-dark-900 dark:text-dark-100",
    "iconColor": "text-success-800 dark:text-success-200",
    "progressColor": "bg-success-800 dark:bg-success-200",
  },
  "warning": {
    "titleColor": "text-dark-900 dark:text-dark-100",
    "iconColor": "text-warning-800 dark:text-warning-200",
    "progressColor": "bg-warning-800 dark:bg-warning-200",
  },
  "secondary": {
    "titleColor": "text-dark-900 dark:text-dark-100",
    "iconColor": "text-secondary-800 dark:text-secondary-200",
    "progressColor": "bg-secondary-800 dark:bg-secondary-200",
  },
};
