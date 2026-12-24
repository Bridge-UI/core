// ** External Imports
import type { ButtonHTMLAttributes, HTMLAttributes, Slot } from "vue";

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
import type { CalendarDateDayCell } from "@/Components/CalendarDate/calendarDate.types";
import type { IconProps } from "@/Components/Icon/icon.types";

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
  body?: HTMLAttributes;

  /**
   * Props forwarded to the header.
   *
   * @default undefined
   */
  header?: HTMLAttributes;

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
   * Props forwarded to the next-month control.
   *
   * @default undefined
   */
  nextButton?: ButtonHTMLAttributes;

  /**
   * Props forwarded to the previous-month control.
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
   * Props forwarded to the today control.
   *
   * @default undefined
   */
  todayButton?: ButtonHTMLAttributes;
}

export interface CalendarEmits {
  /**
   * Emitted when the selection model changes.
   */
  change: [value: DatePickerModel];

  /**
   * Emitted when the range preview hover date changes.
   */
  previewDateChange: [date: Date | null];

  /**
   * Emitted when `v-model` should update.
   */
  "update:modelValue": [value: DatePickerModel];

  /**
   * Emitted when the active panel view changes.
   */
  viewChange: [view: CalendarView];

  /**
   * Emitted when the displayed month changes.
   */
  viewDateChange: [date: Date];
}

export interface CalendarSlots {
  /**
   * Custom content inside each day button on the date panel.
   *
   * @default undefined
   */
  day?: Slot<CalendarDateDayCell>;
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
   * Border radius of tiles and header chrome.
   *
   * @default "md"
   */
  rounded?: MergeProps<CalendarRounded, CalendarRoundedOverrides>;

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
   * Controlled panel view. Pair with `viewChange` / `v-model:view`.
   *
   * @default undefined
   */
  view?: CalendarView;

  /**
   * Controlled displayed month. Pair with `viewDateChange` / `v-model:viewDate`.
   * Without a change listener, the prop is used as the initial month only.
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

export type CalendarProps = MergeHtmlProps<CalendarOwnProps, HTMLAttributes> & {
  /**
   * Bound with `v-model` on the component (`defineModel` internally).
   *
   * @default undefined
   */
  modelValue?: DatePickerModel;
};
