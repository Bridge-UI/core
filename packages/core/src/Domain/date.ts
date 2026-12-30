// ** External Imports
import { isArray, isFunction, isNil, isUndefined } from "es-toolkit/compat";

// ** Local Imports
import type { DateAdapter } from "@/Adapters/date";

/**
 * Inclusive date range tuple used when `range` is enabled.
 */
export type DateRangeValue<TDate = Date> = [TDate, TDate];

/**
 * Public model for date pickers (single, multiple, or range).
 */
export type DatePickerModel<TDate = Date> =
  null | TDate | TDate[] | DateRangeValue<TDate>;

/**
 * Selection mode resolved from `multiple` / `range` flags.
 */
export type DatePickerMode = "range" | "single" | "multiple";

/**
 * Deepest selectable calendar panel. The stored model stays a `Date`.
 */
export type CalendarGranularity = "day" | "year" | "month";

/**
 * Calendar panel shown in `Calendar` / `CalendarRange`.
 */
export type CalendarView = "date" | "year" | "month";

/**
 * Sunday = `0` … Saturday = `6`.
 */
export type StartOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Default first day of the week (Sunday). */
export const DEFAULT_START_OF_WEEK: StartOfWeek = 0;

/** Default calendar / picker granularity (day panel). */
export const DEFAULT_CALENDAR_GRANULARITY: CalendarGranularity = "day";

const CALENDAR_PANEL_DEPTH: Record<CalendarView, number> = {
  date: 2,
  year: 0,
  month: 1,
};

/**
 * Resolves picker mode. When both flags are set, `range` wins.
 */
export function resolveDatePickerMode({
  range = false,
  multiple = false,
}: {
  multiple?: boolean;
  range?: boolean;
} = {}): DatePickerMode {
  if (range) {
    return "range";
  }

  if (multiple) {
    return "multiple";
  }

  return "single";
}

/**
 * Returns whether `value` is a range tuple.
 */
export function isDateRangeValue<TDate>(
  value: unknown,
): value is DateRangeValue<TDate> {
  return isArray(value) && value.length === 2;
}

/**
 * Panel that matches `granularity` (month picker opens on months, not days).
 */
export function calendarPanelViewFromGranularity(
  granularity: CalendarGranularity = DEFAULT_CALENDAR_GRANULARITY,
): CalendarView {
  if (granularity === "year") {
    return "year";
  }

  if (granularity === "month") {
    return "month";
  }

  return "date";
}

/**
 * Clamps `view` so it is not deeper than `granularity`.
 */
export function clampCalendarPanelView(
  view: CalendarView,
  granularity: CalendarGranularity = DEFAULT_CALENDAR_GRANULARITY,
): CalendarView {
  const deepest = calendarPanelViewFromGranularity(granularity);

  if (CALENDAR_PANEL_DEPTH[view] > CALENDAR_PANEL_DEPTH[deepest]) {
    return deepest;
  }

  return view;
}

/**
 * Resolves the visible panel, applying granularity clamp and hide flags.
 * Hiding the commit panel (`hideMonths` + `granularity="month"`) is a no-op.
 */
export function resolveCalendarPanelView({
  view,
  hideYears = false,
  hideMonths = false,
  granularity = DEFAULT_CALENDAR_GRANULARITY,
}: {
  granularity?: CalendarGranularity;
  hideMonths?: boolean;
  hideYears?: boolean;
  view: CalendarView;
}): CalendarView {
  let next = clampCalendarPanelView(view, granularity);

  if (next === "year" && hideYears && granularity !== "year") {
    next = calendarPanelViewFromGranularity(granularity);
  }

  if (next === "month" && hideMonths && granularity !== "month") {
    next = calendarPanelViewFromGranularity(granularity);
  }

  return next;
}

/**
 * Whether the month selector / panel should stay hidden.
 */
export function isCalendarMonthPanelHidden({
  hideMonths = false,
  granularity = DEFAULT_CALENDAR_GRANULARITY,
}: {
  granularity?: CalendarGranularity;
  hideMonths?: boolean;
} = {}): boolean {
  if (granularity === "year") {
    return true;
  }

  if (granularity === "month") {
    return false;
  }

  return hideMonths;
}

/**
 * Whether the year selector / panel should stay hidden.
 */
export function isCalendarYearPanelHidden({
  hideYears = false,
  granularity = DEFAULT_CALENDAR_GRANULARITY,
}: {
  granularity?: CalendarGranularity;
  hideYears?: boolean;
} = {}): boolean {
  if (granularity === "year") {
    return false;
  }

  return hideYears;
}

/** Number of years listed per page in the calendar year panel. */
export const CALENDAR_YEAR_PAGE_SIZE = 15;

/**
 * First year of the year-panel page that centers `year` (never below 1).
 */
export function getCalendarYearPageStart(
  year: number,
  pageSize: number = CALENDAR_YEAR_PAGE_SIZE,
) {
  return Math.max(1, year - Math.floor(pageSize / 2));
}

/**
 * Date the calendar opens on for a model: the first selected date, or now.
 */
export function resolveCalendarFocusDate<TDate>(
  value: DatePickerModel<TDate>,
  adapter: DateAdapter<TDate>,
  timeZone?: string,
): TDate {
  if (isNil(value)) {
    return adapter.now(timeZone);
  }

  if (isArray(value)) {
    return value[0] ?? adapter.now(timeZone);
  }

  return value;
}

/**
 * Result of a header previous / next press: page the year panel, or move the
 * visible month / year.
 */
export type CalendarNavigation<TDate = Date> =
  | { type: "viewDate"; viewDate: TDate }
  | { type: "yearPage"; yearPageStart: number };

/**
 * Resolves header navigation for the visible panel: years page by
 * `yearPageSize`, months move one year, days move one month.
 */
export function resolveCalendarNavigation<TDate>({
  view,
  adapter,
  timeZone,
  viewDate,
  direction,
  yearPageStart,
  yearPageSize = CALENDAR_YEAR_PAGE_SIZE,
}: {
  adapter: DateAdapter<TDate>;
  direction: 1 | -1;
  timeZone?: string;
  view: CalendarView;
  viewDate: TDate;
  yearPageSize?: number;
  yearPageStart: number;
}): CalendarNavigation<TDate> {
  if (view === "year") {
    return {
      type: "yearPage",
      yearPageStart: Math.max(1, yearPageStart + direction * yearPageSize),
    };
  }

  if (view === "month") {
    return {
      type: "viewDate",
      viewDate: adapter.addYears(viewDate, direction, timeZone),
    };
  }

  return {
    type: "viewDate",
    viewDate: adapter.addMonths(viewDate, direction, timeZone),
  };
}

/**
 * I18n message key for the header previous / next button of `view`.
 */
export function getCalendarNavigationMessage(
  view: CalendarView,
  direction: 1 | -1,
) {
  if (view === "year") {
    return direction < 0 ? "Previous years" : "Next years";
  }

  if (view === "month") {
    return direction < 0 ? "Previous year" : "Next year";
  }

  return direction < 0 ? "Previous month" : "Next month";
}

/**
 * Wheel distance in pixels that triggers one header previous / next step.
 */
export const CALENDAR_WHEEL_THRESHOLD = 50;

/**
 * Milliseconds after a wheel step during which wheel input is ignored, so the
 * inertia of a trackpad flick does not skip several months at once. A pause of
 * the same length also discards a partial, unfinished gesture.
 */
export const CALENDAR_WHEEL_COOLDOWN = 250;

/**
 * Subset of `WheelEvent` read by the calendar wheel navigator.
 */
export interface CalendarWheelInput {
  deltaMode: number;
  deltaX: number;
  deltaY: number;
}

/**
 * Wheel delta in pixels on the dominant axis. Positive means forward (scroll
 * down or right). Line and page deltas are converted to approximate pixels.
 */
export function normalizeCalendarWheelDelta({
  deltaX,
  deltaY,
  deltaMode,
}: CalendarWheelInput) {
  const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;

  if (deltaMode === 1) {
    return delta * 16;
  }

  if (deltaMode === 2) {
    return delta * 400;
  }

  return delta;
}

/**
 * Creates a stateful reducer that turns a stream of wheel events into header
 * steps: `1` (next), `-1` (previous) or `0` (no step yet).
 */
export function createCalendarWheelNavigator({
  now = Date.now,
  cooldown = CALENDAR_WHEEL_COOLDOWN,
  threshold = CALENDAR_WHEEL_THRESHOLD,
}: {
  cooldown?: number;
  now?: () => number;
  threshold?: number;
} = {}) {
  let accumulated = 0;
  let lockedUntil = 0;
  let lastEventAt = Number.NEGATIVE_INFINITY;

  return (input: CalendarWheelInput): 0 | 1 | -1 => {
    const time = now();
    const delta = normalizeCalendarWheelDelta(input);

    if (delta === 0) {
      return 0;
    }

    const isStale = time - lastEventAt > cooldown;
    const isReversed = Math.sign(delta) !== Math.sign(accumulated);

    lastEventAt = time;

    if (time < lockedUntil) {
      return 0;
    }

    accumulated = isStale || isReversed ? delta : accumulated + delta;

    if (Math.abs(accumulated) < threshold) {
      return 0;
    }

    const direction = accumulated > 0 ? 1 : -1;

    accumulated = 0;
    lockedUntil = time + cooldown;

    return direction;
  };
}

/**
 * Result of picking a year or month in the panel: commit `date` when the
 * panel is the commit panel for `granularity`, otherwise drill into `view`.
 * `viewDate` is always the new visible date.
 */
export type CalendarPanelSelection<TDate = Date> =
  | { date: TDate; type: "commit"; viewDate: TDate }
  | { type: "view"; view: CalendarView; viewDate: TDate };

/**
 * Resolves a year pick: commits on `granularity="year"`, otherwise opens the
 * month panel (or the commit panel when months are hidden).
 */
export function resolveCalendarYearSelection<TDate>({
  year,
  adapter,
  timeZone,
  viewDate,
  hideMonths,
  granularity = DEFAULT_CALENDAR_GRANULARITY,
}: {
  adapter: DateAdapter<TDate>;
  granularity?: CalendarGranularity;
  hideMonths?: boolean;
  timeZone?: string;
  viewDate: TDate;
  year: number;
}): CalendarPanelSelection<TDate> {
  const nextDate = adapter.setYear(viewDate, year, timeZone);

  if (granularity === "year") {
    return {
      type: "commit",
      viewDate: nextDate,
      date: normalizeDateToGranularity(nextDate, "year", adapter, timeZone),
    };
  }

  return {
    type: "view",
    viewDate: nextDate,
    view: isCalendarMonthPanelHidden({ hideMonths, granularity })
      ? calendarPanelViewFromGranularity(granularity)
      : "month",
  };
}

/**
 * Resolves a month pick: commits on `granularity="month"`, otherwise opens
 * the date panel.
 */
export function resolveCalendarMonthSelection<TDate>({
  month,
  adapter,
  timeZone,
  viewDate,
  granularity = DEFAULT_CALENDAR_GRANULARITY,
}: {
  adapter: DateAdapter<TDate>;
  granularity?: CalendarGranularity;
  month: number;
  timeZone?: string;
  viewDate: TDate;
}): CalendarPanelSelection<TDate> {
  const nextDate = adapter.setMonth(viewDate, month, timeZone);

  if (granularity === "month") {
    return {
      type: "commit",
      viewDate: nextDate,
      date: normalizeDateToGranularity(nextDate, "month", adapter, timeZone),
    };
  }

  return { type: "view", view: "date", viewDate: nextDate };
}

/**
 * Builds the first day of `month` in `year` (local / zoned).
 */
export function dateFromYearMonth<TDate>({
  year,
  month,
  adapter,
  timeZone,
}: {
  adapter: DateAdapter<TDate>;
  month: number;
  timeZone?: string;
  year: number;
}): TDate {
  const origin = adapter.startOfMonth(adapter.now(timeZone), timeZone);

  return adapter.startOfMonth(
    adapter.setMonth(adapter.setYear(origin, year, timeZone), month, timeZone),
    timeZone,
  );
}

/**
 * Builds January 1 of `year` (local / zoned).
 */
export function dateFromYear<TDate>({
  year,
  adapter,
  timeZone,
}: {
  adapter: DateAdapter<TDate>;
  timeZone?: string;
  year: number;
}): TDate {
  return dateFromYearMonth({
    year,
    adapter,
    timeZone,
    month: 0,
  });
}

/**
 * Numeric key for comparing dates at `granularity`.
 */
function granularityKey<TDate>(
  date: TDate,
  granularity: CalendarGranularity,
  adapter: DateAdapter<TDate>,
  timeZone?: string,
): number {
  const year = adapter.getYear(date, timeZone);

  if (granularity === "year") {
    return year;
  }

  const month = adapter.getMonth(date, timeZone);

  if (granularity === "month") {
    return year * 12 + month;
  }

  return year * 10_000 + month * 100 + adapter.getDate(date, timeZone);
}

/**
 * Whether `a` and `b` fall in the same unit for `granularity`.
 */
export function isSameAtGranularity<TDate>(
  a: TDate,
  b: TDate,
  granularity: CalendarGranularity,
  adapter: DateAdapter<TDate>,
  timeZone?: string,
): boolean {
  return (
    granularityKey(a, granularity, adapter, timeZone) ===
    granularityKey(b, granularity, adapter, timeZone)
  );
}

/**
 * Whether `a` is before `b` at `granularity`.
 */
export function isBeforeAtGranularity<TDate>(
  a: TDate,
  b: TDate,
  granularity: CalendarGranularity,
  adapter: DateAdapter<TDate>,
  timeZone?: string,
): boolean {
  return (
    granularityKey(a, granularity, adapter, timeZone) <
    granularityKey(b, granularity, adapter, timeZone)
  );
}

/**
 * Whether `a` is after `b` at `granularity`.
 */
export function isAfterAtGranularity<TDate>(
  a: TDate,
  b: TDate,
  granularity: CalendarGranularity,
  adapter: DateAdapter<TDate>,
  timeZone?: string,
): boolean {
  return (
    granularityKey(a, granularity, adapter, timeZone) >
    granularityKey(b, granularity, adapter, timeZone)
  );
}

/**
 * Normalizes `date` on commit: month → first of month, year → January 1.
 */
export function normalizeDateToGranularity<TDate>(
  date: TDate,
  granularity: CalendarGranularity = DEFAULT_CALENDAR_GRANULARITY,
  adapter: DateAdapter<TDate>,
  timeZone?: string,
): TDate {
  if (granularity === "year") {
    return adapter.startOfMonth(adapter.setMonth(date, 0, timeZone), timeZone);
  }

  if (granularity === "month") {
    return adapter.startOfMonth(date, timeZone);
  }

  return date;
}

/**
 * Normalizes a picker model on commit at `granularity`.
 */
export function normalizeDatePickerModel<TDate>(
  value: DatePickerModel<TDate>,
  granularity: CalendarGranularity = DEFAULT_CALENDAR_GRANULARITY,
  adapter: DateAdapter<TDate>,
  timeZone?: string,
): DatePickerModel<TDate> {
  if (isNil(value)) {
    return value;
  }

  if (isDateRangeValue(value)) {
    return sortDateRangeValue(
      [
        normalizeDateToGranularity(value[0], granularity, adapter, timeZone),
        normalizeDateToGranularity(value[1], granularity, adapter, timeZone),
      ],
      adapter,
      timeZone,
    );
  }

  if (isArray(value)) {
    return value.map((entry) => {
      return normalizeDateToGranularity(entry, granularity, adapter, timeZone);
    });
  }

  return normalizeDateToGranularity(value, granularity, adapter, timeZone);
}

/**
 * Formats a picker model with the adapter at `granularity`.
 */
export function formatDatePickerModel<TDate>(
  value: DatePickerModel<TDate>,
  adapter: DateAdapter<TDate>,
  timeZone?: string,
  granularity: CalendarGranularity = DEFAULT_CALENDAR_GRANULARITY,
): string {
  if (isNil(value)) {
    return "";
  }

  const formatDate = (date: TDate) => {
    return adapter.format(date, timeZone, { granularity });
  };

  if (isDateRangeValue(value)) {
    return `${formatDate(value[0])} – ${formatDate(value[1])}`;
  }

  if (isArray(value)) {
    return value.map(formatDate).join(", ");
  }

  return formatDate(value);
}

/**
 * Sorts a range so the earlier day is first.
 */
export function sortDateRangeValue<TDate>(
  value: DateRangeValue<TDate>,
  adapter: DateAdapter<TDate>,
  timeZone?: string,
): DateRangeValue<TDate> {
  const [start, end] = value;

  if (adapter.isAfter(start, end, timeZone)) {
    return [end, start];
  }

  return value;
}

/**
 * Predicate / list inputs for disabling calendar days.
 */
export type DisableDatesInput<TDate = Date> =
  TDate | TDate[] | ((date: TDate) => boolean);

/**
 * Options for {@link isDateDisabled}.
 */
export type IsDateDisabledOptions<TDate = Date> = {
  adapter: DateAdapter<TDate>;
  disableDates?: DisableDatesInput<TDate>;
  disableMonths?: number[];
  disableYears?: number[];
  granularity?: CalendarGranularity;
  maxDate?: TDate;
  minDate?: TDate;
  timeZone?: string;
};

/**
 * Whether `date` is outside min/max or matched by disable rules.
 */
export function isDateDisabled<TDate>(
  date: TDate,
  {
    adapter,
    maxDate,
    minDate,
    timeZone,
    disableDates,
    disableYears,
    disableMonths,
    granularity = DEFAULT_CALENDAR_GRANULARITY,
  }: IsDateDisabledOptions<TDate>,
): boolean {
  if (
    !isNil(minDate) &&
    isBeforeAtGranularity(date, minDate, granularity, adapter, timeZone)
  ) {
    return true;
  }

  if (
    !isNil(maxDate) &&
    isAfterAtGranularity(date, maxDate, granularity, adapter, timeZone)
  ) {
    return true;
  }

  const year = adapter.getYear(date, timeZone);
  const month = adapter.getMonth(date, timeZone);

  if (!isNil(disableYears) && disableYears.includes(year)) {
    return true;
  }

  if (
    granularity !== "year" &&
    !isNil(disableMonths) &&
    disableMonths.includes(month)
  ) {
    return true;
  }

  if (isNil(disableDates)) {
    return false;
  }

  if (isFunction(disableDates)) {
    return (disableDates as (value: TDate) => boolean)(date);
  }

  const list = isArray(disableDates) ? disableDates : [disableDates];

  return list.some((entry) => {
    return isSameAtGranularity(date, entry, granularity, adapter, timeZone);
  });
}

/**
 * Whether `month` (`0`–`11`) is disabled for the given year view.
 */
export function isMonthDisabled({
  year,
  month,
  maxDate,
  minDate,
  adapter,
  timeZone,
  disableMonths,
}: {
  adapter: DateAdapter;
  disableMonths?: number[];
  maxDate?: Date;
  minDate?: Date;
  month: number;
  timeZone?: string;
  year: number;
}): boolean {
  if (!isNil(disableMonths) && disableMonths.includes(month)) {
    return true;
  }

  if (!isNil(minDate)) {
    const minYear = adapter.getYear(minDate, timeZone);
    const minMonth = adapter.getMonth(minDate, timeZone);

    if (year < minYear || (year === minYear && month < minMonth)) {
      return true;
    }
  }

  if (!isNil(maxDate)) {
    const maxYear = adapter.getYear(maxDate, timeZone);
    const maxMonth = adapter.getMonth(maxDate, timeZone);

    if (year > maxYear || (year === maxYear && month > maxMonth)) {
      return true;
    }
  }

  return false;
}

/**
 * Whether `year` is disabled by year list or min/max bounds.
 */
export function isYearDisabled({
  year,
  adapter,
  maxDate,
  minDate,
  timeZone,
  disableYears,
}: {
  adapter: DateAdapter;
  disableYears?: number[];
  maxDate?: Date;
  minDate?: Date;
  timeZone?: string;
  year: number;
}): boolean {
  if (!isNil(disableYears) && disableYears.includes(year)) {
    return true;
  }

  if (!isNil(minDate) && year < adapter.getYear(minDate, timeZone)) {
    return true;
  }

  if (!isNil(maxDate) && year > adapter.getYear(maxDate, timeZone)) {
    return true;
  }

  return false;
}

/**
 * Applies a day click for single / multiple / range selection.
 */
export function applyDateSelection<TDate>({
  mode,
  next,
  value,
  adapter,
  timeZone,
  granularity = DEFAULT_CALENDAR_GRANULARITY,
}: {
  adapter: DateAdapter<TDate>;
  granularity?: CalendarGranularity;
  mode: DatePickerMode;
  next: TDate;
  timeZone?: string;
  value: DatePickerModel<TDate>;
}): DatePickerModel<TDate> {
  const committed = normalizeDateToGranularity(
    next,
    granularity,
    adapter,
    timeZone,
  );

  if (mode === "single") {
    return committed;
  }

  if (mode === "multiple") {
    const current = isArray(value) ? ([...value] as TDate[]) : [];
    const index = current.findIndex((entry) =>
      isSameAtGranularity(entry, committed, granularity, adapter, timeZone),
    );

    if (index >= 0) {
      return current.filter((_, itemIndex) => itemIndex !== index);
    }

    return [...current, committed];
  }

  if (isNil(value) || !isArray(value) || value.length !== 2) {
    return [committed, committed];
  }

  const [start, end] = value as DateRangeValue<TDate>;

  // Same start/end means the range is incomplete (waiting for the end unit).
  if (isSameAtGranularity(start, end, granularity, adapter, timeZone)) {
    return sortDateRangeValue([start, committed], adapter, timeZone);
  }

  // Completed range: start a new selection.
  return [committed, committed];
}

/**
 * Whether `date` is selected under the current model / mode.
 */
export function isDateSelected<TDate>({
  date,
  mode,
  value,
  adapter,
  timeZone,
  granularity = DEFAULT_CALENDAR_GRANULARITY,
}: {
  adapter: DateAdapter<TDate>;
  date: TDate;
  granularity?: CalendarGranularity;
  mode: DatePickerMode;
  timeZone?: string;
  value: DatePickerModel<TDate>;
}): boolean {
  if (isNil(value)) {
    return false;
  }

  if (mode === "single" && !isArray(value)) {
    return isSameAtGranularity(value, date, granularity, adapter, timeZone);
  }

  if (mode === "multiple" && isArray(value)) {
    return value.some((entry) => {
      return isSameAtGranularity(entry, date, granularity, adapter, timeZone);
    });
  }

  if (mode === "range" && isDateRangeValue(value)) {
    const [start, end] = sortDateRangeValue(value, adapter, timeZone);

    return (
      isSameAtGranularity(date, end, granularity, adapter, timeZone) ||
      isSameAtGranularity(date, start, granularity, adapter, timeZone) ||
      (isAfterAtGranularity(date, start, granularity, adapter, timeZone) &&
        isBeforeAtGranularity(date, end, granularity, adapter, timeZone))
    );
  }

  return false;
}

/**
 * Whether `date` is the range start or end endpoint.
 */
export function isDateRangeEndpoint<TDate>({
  date,
  value,
  adapter,
  timeZone,
  granularity = DEFAULT_CALENDAR_GRANULARITY,
}: {
  adapter: DateAdapter<TDate>;
  date: TDate;
  granularity?: CalendarGranularity;
  timeZone?: string;
  value: DatePickerModel<TDate>;
}): boolean {
  if (!isDateRangeValue(value)) {
    return false;
  }

  const [start, end] = sortDateRangeValue(value, adapter, timeZone);

  return (
    isSameAtGranularity(date, end, granularity, adapter, timeZone) ||
    isSameAtGranularity(date, start, granularity, adapter, timeZone)
  );
}

/**
 * Interactive tile state for calendar day / month / year buttons.
 * Priority: `disabled` / `readOnly` → `selected` → `base`.
 *
 * Pointer hover is CSS (`hover:` on the color token). Incomplete range fill
 * uses `data-preview` on the tile — not this state union.
 */
export type CalendarDayInteractionState =
  "base" | "hover" | "disabled" | "selected";

/**
 * Resolves the visual interaction state for a calendar tile.
 * Pointer hover comes from the `hover` token’s `hover:` classes when the
 * resolved state is `base`. Range preview uses `data-preview`, not `"hover"`.
 */
export function resolveCalendarDayInteractionState({
  disabled = false,
  readOnly = false,
  selected = false,
}: {
  disabled?: boolean;
  readOnly?: boolean;
  selected?: boolean;
} = {}): CalendarDayInteractionState {
  if (disabled || readOnly) {
    return "disabled";
  }

  if (selected) {
    return "selected";
  }

  return "base";
}

/**
 * Whether `date` lies in the incomplete range preview between the anchored
 * start and the hovered `previewDate` (same look as pointer hover).
 */
export function isDateInRangePreview<TDate>({
  date,
  value,
  adapter,
  timeZone,
  previewDate,
  granularity = DEFAULT_CALENDAR_GRANULARITY,
}: {
  adapter: DateAdapter<TDate>;
  date: TDate;
  granularity?: CalendarGranularity;
  previewDate?: null | TDate;
  timeZone?: string;
  value: DatePickerModel<TDate>;
}): boolean {
  if (isNil(previewDate) || !isDateRangeValue(value)) {
    return false;
  }

  const [start, end] = value;

  // Preview only while the range is incomplete (start === end).
  if (!isSameAtGranularity(start, end, granularity, adapter, timeZone)) {
    return false;
  }

  const [from, to] = sortDateRangeValue(
    [start, previewDate],
    adapter,
    timeZone,
  );

  return (
    isSameAtGranularity(date, to, granularity, adapter, timeZone) ||
    isSameAtGranularity(date, from, granularity, adapter, timeZone) ||
    (isAfterAtGranularity(date, from, granularity, adapter, timeZone) &&
      isBeforeAtGranularity(date, to, granularity, adapter, timeZone))
  );
}

/**
 * Normalizes `startOfWeek` into `0`–`6`.
 */
export function resolveStartOfWeek(
  startOfWeek: number = DEFAULT_START_OF_WEEK,
): StartOfWeek {
  const normalized = ((startOfWeek % 7) + 7) % 7;

  return normalized as StartOfWeek;
}

/**
 * Settings read by {@link resolveCalendarPanelCell} and
 * {@link isCalendarPanelDateDisabled}.
 */
export type CalendarPanelOptions = {
  adapter: DateAdapter;
  disabled?: boolean;
  disableDates?: DisableDatesInput;
  disableMonths?: number[];
  disableYears?: number[];
  granularity: "year" | "month";
  maxDate?: Date;
  minDate?: Date;
  mode: DatePickerMode;
  previewDate?: Date | null;
  readOnly?: boolean;

  /**
   * Model the panel commits to. `undefined` means the panel only navigates,
   * and `value` marks the current tile.
   */
  selection?: DatePickerModel;
  timeZone?: string;

  /**
   * Current year, or month (`0`–`11`), of a panel that only navigates.
   */
  value?: null | number;
};

/**
 * Tile of the year / month panel. `year` and `month` are the ones the tile
 * shows: they are not read back from `date`, because native dates move years
 * below 100 to the 1900s.
 */
export type CalendarPanelTile = {
  date: Date;

  /**
   * Month (`0`–`11`) of the tile. January (`0`) in the year panel.
   */
  month: number;
  year: number;
};

/**
 * Interaction flags of a tile in the year / month panel.
 */
export type CalendarPanelCell = {
  disabled: boolean;
  preview: boolean;
  selected: boolean;
  state: CalendarDayInteractionState;
};

/**
 * Whether the year / month of `tile` cannot be picked. `disableDates` (and
 * `disableYears` in the month panel) only apply when the panel commits.
 */
export function isCalendarPanelDateDisabled(
  { date, year, month }: CalendarPanelTile,
  options: CalendarPanelOptions,
): boolean {
  if (!isUndefined(options.selection)) {
    return isDateDisabled(date, options);
  }

  if (options.granularity === "year") {
    return isYearDisabled({ ...options, year });
  }

  return isMonthDisabled({ ...options, year, month });
}

/**
 * Resolves the interaction flags of a year / month tile.
 */
export function resolveCalendarPanelCell(
  tile: CalendarPanelTile,
  options: CalendarPanelOptions,
): CalendarPanelCell {
  const { date } = tile;

  const { mode, value, adapter, timeZone, readOnly, selection, granularity } =
    options;

  const disabled =
    Boolean(options.disabled) || isCalendarPanelDateDisabled(tile, options);

  let preview = false;
  let selected: boolean;

  if (isUndefined(selection)) {
    selected = value === (granularity === "year" ? tile.year : tile.month);
  } else {
    selected = isDateSelected({
      date,
      mode,
      adapter,
      timeZone,
      granularity,
      value: selection,
    });

    preview =
      mode === "range" &&
      isDateInRangePreview({
        date,
        adapter,
        timeZone,
        granularity,
        value: selection,
        previewDate: options.previewDate,
      });
  }

  return {
    preview,
    selected,
    disabled: disabled || Boolean(readOnly),
    state: resolveCalendarDayInteractionState({ disabled, readOnly, selected }),
  };
}

/**
 * Whether hovering a tile previews the range: only while the range waits for
 * its end (start and end in the same unit).
 */
export function canPreviewCalendarRange<TDate>({
  mode,
  value,
  adapter,
  timeZone,
  granularity = DEFAULT_CALENDAR_GRANULARITY,
}: {
  adapter: DateAdapter<TDate>;
  granularity?: CalendarGranularity;
  mode: DatePickerMode;
  timeZone?: string;
  value?: DatePickerModel<TDate>;
}): boolean {
  if (mode !== "range" || !isDateRangeValue<TDate>(value)) {
    return false;
  }

  const [start, end] = value;

  return isSameAtGranularity(start, end, granularity, adapter, timeZone);
}
