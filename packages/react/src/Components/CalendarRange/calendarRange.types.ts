// ** External Imports
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";

// ** Core Imports
import type {
  CalendarGranularity,
  CalendarView,
  DateRangeValue,
  DisableDatesInput,
  StartOfWeek,
} from "@bridge-ui/core/Domain";
import type { CalendarColor, CalendarRounded } from "@bridge-ui/core/Tokens";
import type { MergeHtmlProps, MergeProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { CalendarDateSlots } from "@/Components/CalendarDate";
import type { IconProps } from "@/Components/Icon";

export interface CalendarRangeColorOverrides {}
export interface CalendarRangeRoundedOverrides {}

/**
 * Panel view for `CalendarRange`. Same as {@link CalendarView}.
 */
export type CalendarRangeView = CalendarView;

/**
 * Dual calendar arrangement for date range panels.
 */
export type CalendarRangeOrientation = "vertical" | "horizontal";

export interface CalendarRangeClasses {
  /**
   * Classes for the date / month / year body.
   */
  body?: string;

  /**
   * Classes for the end (right / bottom) date panel wrapper.
   */
  end?: string;

  /**
   * Classes for the end-month header.
   */
  endHeader?: string;

  /**
   * Classes for the shared header (year, months, and nav).
   */
  header?: string;

  /**
   * Classes for the centered month selectors group.
   */
  months?: string;

  /**
   * Classes for navigation icon buttons.
   */
  navButton?: string;

  /**
   * Classes for the dual date panels row / column.
   */
  panels?: string;

  /**
   * Classes for the root element.
   */
  root?: string;

  /**
   * Classes for month / year selector buttons.
   */
  selector?: string;

  /**
   * Classes for the start (left / top) date panel wrapper.
   */
  start?: string;

  /**
   * Classes for the start-month header (horizontal).
   */
  startHeader?: string;
}

export interface CalendarRangeCustomProps {
  /**
   * Props forwarded to the body.
   *
   * @default undefined
   */
  body?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the end (right / bottom) panel wrapper.
   *
   * @default undefined
   */
  end?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the end-month header.
   *
   * @default undefined
   */
  endHeader?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the header.
   *
   * @default undefined
   */
  header?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the centered month selectors group.
   *
   * @default undefined
   */
  months?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to navigation icon buttons.
   *
   * @default undefined
   */
  navButton?: ButtonHTMLAttributes<HTMLButtonElement>;

  /**
   * Props forwarded to nav `Icon`s.
   *
   * @default undefined
   */
  navIcon?: Partial<Omit<IconProps, "icon">>;

  /**
   * Props forwarded to the next control.
   *
   * @default undefined
   */
  nextButton?: ButtonHTMLAttributes<HTMLButtonElement>;

  /**
   * Props forwarded to the dual date panels row.
   *
   * @default undefined
   */
  panels?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the previous control.
   *
   * @default undefined
   */
  previousButton?: ButtonHTMLAttributes<HTMLButtonElement>;

  /**
   * Props forwarded to the root element.
   *
   * @default undefined
   */
  root?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to month / year selector buttons.
   *
   * @default undefined
   */
  selector?: ButtonHTMLAttributes<HTMLButtonElement>;

  /**
   * Props forwarded to the start (left) panel wrapper.
   *
   * @default undefined
   */
  start?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the start-month header (horizontal date view).
   *
   * @default undefined
   */
  startHeader?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the today control.
   *
   * @default undefined
   */
  todayButton?: ButtonHTMLAttributes<HTMLButtonElement>;
}

export interface CalendarRangeCallbacks {
  /**
   * Called when the range selection changes.
   */
  onChange?: (value: null | DateRangeValue) => void;

  /**
   * Called when the range preview hover date changes.
   */
  onPreviewDateChange?: (date: Date | null) => void;

  /**
   * Called when the start (left) displayed month changes.
   */
  onViewDateChange?: (date: Date) => void;
}

export interface CalendarRangeSlots {
  /**
   * Custom content inside each day button. The button chrome stays managed.
   *
   * @default undefined
   */
  day?: CalendarDateSlots["day"];

  /**
   * Content rendered beside the end (right / bottom) date panel.
   *
   * @default undefined
   */
  endAside?: ReactNode;

  /**
   * Content rendered beside the start (left / top) date panel.
   *
   * @default undefined
   */
  startAside?: ReactNode;
}

export interface CalendarRangeOwnProps {
  /**
   * Classes for calendar range regions.
   *
   * @default undefined
   */
  classes?: CalendarRangeClasses;

  /**
   * Accent color for tiles.
   *
   * @default "primary"
   */
  color?: MergeProps<CalendarColor, CalendarRangeColorOverrides>;

  /**
   * Extra props for internal parts.
   *
   * @default undefined
   */
  customProps?: CalendarRangeCustomProps;

  /**
   * Uncontrolled initial value.
   *
   * @default null
   */
  defaultValue?: null | DateRangeValue;

  /**
   * Uncontrolled initial panel view. Clamped so it is not deeper than
   * `granularity`. When unset, opens on the panel that matches `granularity`.
   *
   * @default matches `granularity` (`"date"` when `granularity` is `"day"`)
   */
  defaultView?: CalendarView;

  /**
   * Disables the calendar range.
   *
   * @default false
   */
  disabled?: boolean;

  /**
   * Dates that cannot be selected.
   *
   * @default undefined
   */
  disableDates?: DisableDatesInput;

  /**
   * Month indexes that cannot be selected.
   *
   * @default undefined
   */
  disableMonths?: number[];

  /**
   * Years that cannot be selected.
   *
   * @default undefined
   */
  disableYears?: number[];

  /**
   * When `true`, applies the error color palette to tiles.
   *
   * @default false
   */
  error?: boolean;

  /**
   * When `true`, fills the container width.
   * When `false` or unset, stays at the minimum width.
   *
   * @default false
   */
  fill?: boolean;

  /**
   * Deepest selectable calendar panel. `"month"` commits the first day of that
   * month; `"year"` commits January 1. The stored model stays a `Date`.
   *
   * @default "day"
   */
  granularity?: CalendarGranularity;

  /**
   * Hides the shared month selector and month panel.
   *
   * @default false
   */
  hideMonths?: boolean;

  /**
   * Hides days that fall outside the displayed month.
   *
   * @default false
   */
  hideOutsideDays?: boolean;

  /**
   * Hides weekday labels on both date panels.
   *
   * @default false
   */
  hideWeekdays?: boolean;

  /**
   * Hides the shared year selector and year panel.
   *
   * @default false
   */
  hideYears?: boolean;

  /**
   * Latest selectable date.
   *
   * @default undefined
   */
  maxDate?: Date;

  /**
   * Earliest selectable date.
   *
   * @default undefined
   */
  minDate?: Date;

  /**
   * Dual calendar arrangement.
   *
   * - `horizontal`: year on the left, nav on the right; month selectors sit inward
   *   from the header midpoint; divider between the date grids
   * - `vertical`: year on the left, nav on the right; start month centered in the
   *   header, end month centered over the bottom panel
   *
   * @default "horizontal"
   */
  orientation?: CalendarRangeOrientation;

  /**
   * Controlled range-preview hover date shared across both panels.
   *
   * @default undefined
   */
  previewDate?: Date | null;

  /**
   * Prevents selection (disabled tile styles).
   *
   * @default false
   */
  readOnly?: boolean;

  /**
   * Border radius of tiles and chrome controls.
   *
   * @default "md"
   */
  rounded?: MergeProps<CalendarRounded, CalendarRangeRoundedOverrides>;

  /**
   * Named slots (`day` on both panels, optional asides beside each panel).
   *
   * @default undefined
   */
  slots?: CalendarRangeSlots;

  /**
   * First day of the week.
   *
   * @default 0
   */
  startOfWeek?: number | StartOfWeek;

  /**
   * IANA time zone.
   *
   * @default undefined
   */
  timeZone?: string;

  /**
   * Controlled range value.
   *
   * @default undefined
   */
  value?: null | DateRangeValue;

  /**
   * Controlled start (left) displayed month. Pair with `onViewDateChange`.
   * Without a change handler, the prop is used as the initial month only.
   *
   * @default undefined
   */
  viewDate?: Date;

  /**
   * When `true`, the mouse wheel or trackpad over the calendar steps previous /
   * next like the header buttons, and does not scroll the page. Scrollable
   * areas inside it, like the time columns, keep their own scroll. Pickers
   * (`DatePicker`, `DateRangePicker`, …) turn it on.
   *
   * @default false
   */
  wheelNavigation?: boolean;
}

export type CalendarRangeProps = MergeHtmlProps<
  CalendarRangeOwnProps & CalendarRangeCallbacks,
  HTMLAttributes<HTMLDivElement>
>;
