// ** External Imports
import type { ButtonHTMLAttributes, HTMLAttributes, Slot } from "vue";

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
import type { CalendarDateDayCell } from "@/Components/CalendarDate/calendarDate.types";
import type { IconProps } from "@/Components/Icon/icon.types";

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
  body?: HTMLAttributes;

  /**
   * Props forwarded to the end (right / bottom) panel wrapper.
   *
   * @default undefined
   */
  end?: HTMLAttributes;

  /**
   * Props forwarded to the end-month header.
   *
   * @default undefined
   */
  endHeader?: HTMLAttributes;

  /**
   * Props forwarded to the header.
   *
   * @default undefined
   */
  header?: HTMLAttributes;

  /**
   * Props forwarded to the centered month selectors group.
   *
   * @default undefined
   */
  months?: HTMLAttributes;

  /**
   * Props forwarded to navigation icon buttons.
   *
   * @default undefined
   */
  navButton?: ButtonHTMLAttributes;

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
  nextButton?: ButtonHTMLAttributes;

  /**
   * Props forwarded to the dual date panels row.
   *
   * @default undefined
   */
  panels?: HTMLAttributes;

  /**
   * Props forwarded to the previous control.
   *
   * @default undefined
   */
  previousButton?: ButtonHTMLAttributes;

  /**
   * Props forwarded to the root element.
   *
   * @default undefined
   */
  root?: HTMLAttributes;

  /**
   * Props forwarded to month / year selector buttons.
   *
   * @default undefined
   */
  selector?: ButtonHTMLAttributes;

  /**
   * Props forwarded to the start (left / top) panel wrapper.
   *
   * @default undefined
   */
  start?: HTMLAttributes;

  /**
   * Props forwarded to the start-month header (horizontal date view).
   *
   * @default undefined
   */
  startHeader?: HTMLAttributes;

  /**
   * Props forwarded to the today control.
   *
   * @default undefined
   */
  todayButton?: ButtonHTMLAttributes;
}

export interface CalendarRangeEmits {
  /**
   * Emitted when the range selection changes.
   */
  change: [value: null | DateRangeValue];

  /**
   * Emitted when the range preview hover date changes.
   */
  previewDateChange: [date: Date | null];

  /**
   * Emitted when `v-model` should update.
   */
  "update:modelValue": [value: null | DateRangeValue];

  /**
   * Emitted when the start (left) displayed month changes.
   */
  viewDateChange: [date: Date];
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
   * Controlled start (left) displayed month. Pair with `viewDateChange` /
   * `v-model:viewDate`. Without a change listener, the prop is used as the
   * initial month only.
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

export interface CalendarRangeSlots {
  /**
   * Custom content inside each day button on both date panels.
   *
   * @default undefined
   */
  day?: Slot<CalendarDateDayCell>;

  /**
   * Content rendered beside the end (right / bottom) date panel.
   *
   * @default undefined
   */
  endAside?: Slot;

  /**
   * Content rendered beside the start (left / top) date panel.
   *
   * @default undefined
   */
  startAside?: Slot;
}

export type CalendarRangeProps = MergeHtmlProps<
  CalendarRangeOwnProps,
  HTMLAttributes
> & {
  /**
   * Bound with `v-model` on the component (`defineModel` internally).
   *
   * @default undefined
   */
  modelValue?: null | DateRangeValue;
};
