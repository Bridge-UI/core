// ** External Imports
import { isNil } from "es-toolkit/compat";
import { computed, ref, toValue, type MaybeRefOrGetter } from "vue";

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
import { useWheelNavigation } from "@/Utils";

/**
 * Behavior settings read reactively by {@link useCalendarBase}.
 */
export type CalendarBaseConfig = {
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
   * Time zone of the dates.
   */
  timeZone?: string;

  /**
   * Whether the wheel steps previous / next.
   */
  wheelNavigation: boolean;
};

/**
 * Options for {@link useCalendarBase}.
 */
export type UseCalendarBaseOptions = {
  /**
   * Behavior settings (usually built from the merged props).
   */
  config: MaybeRefOrGetter<CalendarBaseConfig>;

  /**
   * Panel shown first.
   */
  initialView: CalendarView;

  /**
   * Date whose month is shown first.
   */
  initialViewDate: Date;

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
   * Controlled panel. When `undefined`, the composable keeps its own.
   */
  view?: MaybeRefOrGetter<undefined | CalendarView>;

  /**
   * Controlled visible month. When `undefined`, the composable keeps its own.
   */
  viewDate?: MaybeRefOrGetter<Date | undefined>;
};

/**
 * Panel and navigation state shared by Calendar and CalendarRange: visible
 * panel and month, header navigation, year pages, wheel and the year / month
 * picks.
 */
export function useCalendarBase(options: UseCalendarBaseOptions) {
  const adapter = useDateAdapter();
  const resolveMessage = useResolveMessage();

  const config = computed(() => {
    return toValue(options.config);
  });

  const yearPageStart = ref<null | number>(null);

  const uncontrolledView = ref<CalendarView>(
    resolveCalendarPanelView({
      view: options.initialView,
      hideYears: config.value.hideYears,
      hideMonths: config.value.hideMonths,
      granularity: config.value.granularity,
    }),
  );

  const uncontrolledViewDate = ref<Date>(
    adapter.value.startOfMonth(options.initialViewDate, config.value.timeZone),
  );

  const rootRef = ref<null | HTMLElement>(null);

  const view = computed((): CalendarView => {
    return resolveCalendarPanelView({
      hideYears: config.value.hideYears,
      hideMonths: config.value.hideMonths,
      granularity: config.value.granularity,
      view: toValue(options.view) ?? uncontrolledView.value,
    });
  });

  const viewDate = computed(() => {
    return toValue(options.viewDate) ?? uncontrolledViewDate.value;
  });

  const viewYear = computed(() => {
    return adapter.value.getYear(viewDate.value, config.value.timeZone);
  });

  const viewMonth = computed(() => {
    return adapter.value.getMonth(viewDate.value, config.value.timeZone);
  });

  const yearLabel = computed(() => {
    return String(viewYear.value);
  });

  const monthLabel = computed(() => {
    return adapter.value.getMonthNames()[viewMonth.value] ?? "";
  });

  const resolvedYearPageStart = computed(() => {
    return yearPageStart.value ?? getCalendarYearPageStart(viewYear.value);
  });

  const showYearSelector = computed(() => {
    return !isCalendarYearPanelHidden({
      hideYears: config.value.hideYears,
      granularity: config.value.granularity,
    });
  });

  const showMonthSelector = computed(() => {
    return !isCalendarMonthPanelHidden({
      hideMonths: config.value.hideMonths,
      granularity: config.value.granularity,
    });
  });

  const previousNavLabel = computed(() => {
    return resolveMessage(getCalendarNavigationMessage(view.value, -1));
  });

  const nextNavLabel = computed(() => {
    return resolveMessage(getCalendarNavigationMessage(view.value, 1));
  });

  const setView = (next: CalendarView) => {
    if (isNil(toValue(options.view))) {
      uncontrolledView.value = next;
    }

    options.onViewChange?.(next);
  };

  const setViewDate = (next: Date) => {
    const normalized = adapter.value.startOfMonth(next, config.value.timeZone);

    if (isNil(toValue(options.viewDate))) {
      uncontrolledViewDate.value = normalized;
    }

    options.onViewDateChange?.(normalized);
  };

  const toggleView = (next: CalendarView) => {
    if (view.value === next) {
      setView(calendarPanelViewFromGranularity(config.value.granularity));

      return;
    }

    setView(next);
  };

  const toggleYearView = () => {
    yearPageStart.value = getCalendarYearPageStart(viewYear.value);
    toggleView("year");
  };

  const toggleMonthView = () => {
    toggleView("month");
  };

  const navigate = (direction: 1 | -1) => {
    const navigation = resolveCalendarNavigation({
      direction,
      view: view.value,
      adapter: adapter.value,
      viewDate: viewDate.value,
      timeZone: config.value.timeZone,
      yearPageStart: resolvedYearPageStart.value,
    });

    if (navigation.type === "yearPage") {
      yearPageStart.value = navigation.yearPageStart;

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
    yearPageStart.value = null;
    setViewDate(adapter.value.now(config.value.timeZone));
    setView(calendarPanelViewFromGranularity(config.value.granularity));
  };

  const handleYearSelect = (year: number) => {
    yearPageStart.value = null;

    const selection = resolveCalendarYearSelection({
      year,
      adapter: adapter.value,
      viewDate: viewDate.value,
      timeZone: config.value.timeZone,
      hideMonths: config.value.hideMonths,
      granularity: config.value.granularity,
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
      adapter: adapter.value,
      viewDate: viewDate.value,
      timeZone: config.value.timeZone,
      granularity: config.value.granularity,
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
    enabled: () => config.value.wheelNavigation,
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
