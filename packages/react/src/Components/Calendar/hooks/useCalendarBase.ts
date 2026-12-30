// ** External Imports
import { isNil } from "es-toolkit/compat";
import { useRef, useState } from "react";

// ** Core Imports
import {
  calendarPanelViewFromGranularity,
  getCalendarNavigationMessage,
  getCalendarYearPageStart,
  isCalendarMonthPanelHidden,
  isCalendarYearPanelHidden,
  resolveCalendarMonthSelection,
  resolveCalendarNavigation,
  resolveCalendarPanelView,
  resolveCalendarYearSelection,
  type CalendarGranularity,
  type CalendarView,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import { useResolveMessage } from "@/Adapters/I18n";
import { derived, useWheelNavigation } from "@/Utils";

/**
 * Options for {@link useCalendarBase}.
 */
export type UseCalendarBaseOptions = {
  /**
   * Deepest selectable panel.
   */
  granularity: CalendarGranularity;

  /**
   * Hides the month panel.
   */
  hideMonths?: boolean;

  /**
   * Hides the year panel.
   */
  hideYears?: boolean;

  /**
   * Panel shown first.
   */
  initialView: CalendarView;

  /**
   * Date whose month is shown first.
   */
  initialViewDate: () => Date;

  /**
   * Called with the date picked in the panel that matches `granularity`.
   */
  onCommit: (date: Date) => void;

  /**
   * Called when the panel changes.
   */
  onViewChange?: (view: CalendarView) => void;

  /**
   * Called when the visible month changes.
   */
  onViewDateChange?: (date: Date) => void;

  /**
   * Time zone of the dates.
   */
  timeZone?: string;

  /**
   * Controlled panel. When omitted, the hook keeps its own.
   */
  view?: CalendarView;

  /**
   * Controlled visible month. When omitted, the hook keeps its own.
   */
  viewDate?: Date;

  /**
   * Whether the wheel steps previous / next.
   */
  wheelNavigation: boolean;
};

/**
 * Panel and navigation state shared by Calendar and CalendarRange: visible
 * panel and month, header navigation, year pages, wheel and the year / month
 * picks.
 */
export function useCalendarBase(options: UseCalendarBaseOptions) {
  const adapter = useDateAdapter();
  const resolveMessage = useResolveMessage();
  const { timeZone, hideYears, hideMonths, granularity } = options;

  const [yearPageStart, setYearPageStart] = useState<null | number>(null);

  const [uncontrolledView, setUncontrolledView] = useState<CalendarView>(() => {
    return resolveCalendarPanelView({
      hideYears,
      hideMonths,
      granularity,
      view: options.initialView,
    });
  });

  const [uncontrolledViewDate, setUncontrolledViewDate] = useState(() => {
    return adapter.startOfMonth(options.initialViewDate(), timeZone);
  });

  const rootRef = useRef<HTMLDivElement>(null);

  const view = derived((): CalendarView => {
    return resolveCalendarPanelView({
      hideYears,
      hideMonths,
      granularity,
      view: options.view ?? uncontrolledView,
    });
  });

  const viewDate = derived(() => {
    return options.viewDate ?? uncontrolledViewDate;
  });

  const viewYear = derived(() => {
    return adapter.getYear(viewDate, timeZone);
  });

  const viewMonth = derived(() => {
    return adapter.getMonth(viewDate, timeZone);
  });

  const yearLabel = derived(() => {
    return String(viewYear);
  });

  const monthLabel = derived(() => {
    return adapter.getMonthNames()[viewMonth] ?? "";
  });

  const resolvedYearPageStart = derived(() => {
    return yearPageStart ?? getCalendarYearPageStart(viewYear);
  });

  const showYearSelector = derived(() => {
    return !isCalendarYearPanelHidden({ hideYears, granularity });
  });

  const showMonthSelector = derived(() => {
    return !isCalendarMonthPanelHidden({ hideMonths, granularity });
  });

  const previousNavLabel = derived(() => {
    return resolveMessage(getCalendarNavigationMessage(view, -1));
  });

  const nextNavLabel = derived(() => {
    return resolveMessage(getCalendarNavigationMessage(view, 1));
  });

  const setView = (next: CalendarView) => {
    if (isNil(options.view)) {
      setUncontrolledView(next);
    }

    options.onViewChange?.(next);
  };

  const setViewDate = (next: Date) => {
    const normalized = adapter.startOfMonth(next, timeZone);

    if (isNil(options.viewDate)) {
      setUncontrolledViewDate(normalized);
    }

    options.onViewDateChange?.(normalized);
  };

  const toggleView = (next: CalendarView) => {
    if (view === next) {
      setView(calendarPanelViewFromGranularity(granularity));

      return;
    }

    setView(next);
  };

  const toggleYearView = () => {
    setYearPageStart(getCalendarYearPageStart(viewYear));
    toggleView("year");
  };

  const toggleMonthView = () => {
    toggleView("month");
  };

  const navigate = (direction: 1 | -1) => {
    const navigation = resolveCalendarNavigation({
      view,
      adapter,
      timeZone,
      viewDate,
      direction,
      yearPageStart: resolvedYearPageStart,
    });

    if (navigation.type === "yearPage") {
      setYearPageStart(navigation.yearPageStart);

      return;
    }

    setViewDate(navigation.viewDate);
  };

  const goToPrevious = () => {
    navigate(-1);
  };

  const goToNext = () => {
    navigate(1);
  };

  /**
   * Jumps to today's month on the commit panel without changing the selection.
   */
  const goToToday = () => {
    setYearPageStart(null);
    setViewDate(adapter.now(timeZone));
    setView(calendarPanelViewFromGranularity(granularity));
  };

  const handleYearSelect = (year: number) => {
    setYearPageStart(null);

    const selection = resolveCalendarYearSelection({
      year,
      adapter,
      timeZone,
      viewDate,
      hideMonths,
      granularity,
    });

    setViewDate(selection.viewDate);

    if (selection.type === "commit") {
      options.onCommit(selection.date);

      return;
    }

    setView(selection.view);
  };

  const handleMonthSelect = (month: number) => {
    const selection = resolveCalendarMonthSelection({
      month,
      adapter,
      timeZone,
      viewDate,
      granularity,
    });

    setViewDate(selection.viewDate);

    if (selection.type === "commit") {
      options.onCommit(selection.date);

      return;
    }

    setView(selection.view);
  };

  useWheelNavigation(rootRef, {
    onNavigate: navigate,
    enabled: options.wheelNavigation,
  });

  return {
    view,
    rootRef,
    goToNext,
    viewDate,
    viewYear,
    goToToday,
    viewMonth,
    yearLabel,
    monthLabel,
    setViewDate,
    goToPrevious,
    nextNavLabel,
    toggleYearView,
    toggleMonthView,
    handleYearSelect,
    previousNavLabel,
    showYearSelector,
    handleMonthSelect,
    showMonthSelector,
    yearPageStart: resolvedYearPageStart,
  };
}
