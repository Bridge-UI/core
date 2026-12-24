// ** External Imports
import type { ButtonHTMLAttributes, HTMLAttributes } from "react";

// ** Core Imports
import type {
  CalendarGranularity,
  CalendarView,
  DatePickerModel,
  DisableDatesInput,
  StartOfWeek,
} from "@bridge-ui/core/Domain";
import type { CalendarColor, CalendarRounded } from "@bridge-ui/core/Tokens";
import type { MergeHtmlProps, MergeProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { CalendarDateSlots } from "@/Components/CalendarDate";
import type { IconProps } from "@/Components/Icon";

export interface CalendarColorOverrides {}
export interface CalendarRoundedOverrides {}

export interface CalendarClasses {
  /**
   * Classes for the fixed-height date / month / year panel.
   */
  body?: string;

  /**
   * Classes for the header.
   */
  header?: string;

  /**
   * Classes for navigation icon buttons.
   */
  navButton?: string;

  /**
   * Classes for the root element.
   */
  root?: string;

  /**
   * Classes for the month / year selector buttons.
   */
  selector?: string;
}

export interface CalendarCustomProps {
  /**
   * Props forwarded to the fixed-height panel that hosts date / month / year.
   *
   * @default undefined
   */
  body?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the header.
   *
   * @default undefined
   */
  header?: HTMLAttributes<HTMLDivElement>;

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
   * Props forwarded to the next-month control.
   *
   * @default undefined
   */
  nextButton?: ButtonHTMLAttributes<HTMLButtonElement>;

  /**
   * Props forwarded to the previous-month control.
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
   * Props forwarded to the today control.
   *
   * @default undefined
   */
  todayButton?: ButtonHTMLAttributes<HTMLButtonElement>;
}

export interface CalendarCallbacks {
  /**
   * Called when the selection model changes.
   */
  onChange?: (value: DatePickerModel) => void;

  /**
   * Called when the range preview hover date changes.
   */
  onPreviewDateChange?: (date: Date | null) => void;

  /**
   * Called when the active panel view changes.
   */
  onViewChange?: (view: CalendarView) => void;

  /**
   * Called when the displayed month changes.
   */
  onViewDateChange?: (date: Date) => void;
}

export interface CalendarOwnProps {
  /**
   * Classes for calendar regions.
   *
   * @default undefined
   */
  classes?: CalendarClasses;

  /**
   * Accent color for tiles.
   *
   * @default "primary"
   */
  color?: MergeProps<CalendarColor, CalendarColorOverrides>;

  /**
   * Extra props for internal parts.
   *
   * @default undefined
   */
  customProps?: CalendarCustomProps;

  /**
   * Uncontrolled initial value.
   *
   * @default null
   */
  defaultValue?: DatePickerModel;

  /**
   * Uncontrolled initial panel view. Clamped so it is not deeper than
   * `granularity`. When unset, opens on the panel that matches `granularity`.
   *
   * @default matches `granularity` (`"date"` when `granularity` is `"day"`)
   */
  defaultView?: CalendarView;

  /**
   * Disables the calendar.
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
   * Hides the month selector and month panel.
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
   * Hides weekday labels on the date panel.
   *
   * @default false
   */
  hideWeekdays?: boolean;

  /**
   * Hides the year selector and year panel.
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
   * Allows selecting multiple dates.
   *
   * @default false
   */
  multiple?: boolean;

  /**
   * Controlled range-preview hover date (shared across panels when needed).
   *
   * @default undefined
   */
  previewDate?: Date | null;

  /**
   * Selects a date range.
   *
   * @default false
   */
  range?: boolean;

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
  rounded?: MergeProps<CalendarRounded, CalendarRoundedOverrides>;

  /**
   * Named slots forwarded to `CalendarDate` (`day`).
   *
   * @default undefined
   */
  slots?: Pick<CalendarDateSlots, "day">;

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
   * Controlled selection model.
   *
   * @default undefined
   */
  value?: DatePickerModel;

  /**
   * Controlled panel view. Pair with `onViewChange`.
   *
   * @default undefined
   */
  view?: CalendarView;

  /**
   * Controlled displayed month. Pair with `onViewDateChange`. Without a change
   * handler, the prop is used as the initial month only.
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

export type CalendarProps = MergeHtmlProps<
  CalendarOwnProps & CalendarCallbacks,
  HTMLAttributes<HTMLDivElement>
>;
