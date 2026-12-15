/**
 * Layout classes for a control group orientation.
 */
export interface ControlGroupOrientation {
  /**
   * Options wrap into a row.
   */
  "horizontal": string;

  /**
   * Options are stacked vertically.
   */
  "vertical": string;
}

/**
 * Default control group orientation classes.
 */
export const orientationProps: ControlGroupOrientation = {
  "vertical": "flex flex-col",
  "horizontal": "flex flex-wrap",
};
