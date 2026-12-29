// ** External Imports
import { get, isNil, omit } from "es-toolkit/compat";
import { useMemo, useState } from "react";

// ** Core Imports
import {
  applyDateSelection,
  CALENDAR_YEAR_PAGE_SIZE,
  calendarPanelViewFromGranularity,
  resolveCalendarFocusDate,
  resolveDatePickerMode,
  type DatePickerModel,
} from "@bridge-ui/core/Domain";
import { calendarRoundedProps as roundedProps } from "@bridge-ui/core/Tokens";
import {
  cn,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import { useResolveMessage } from "@/Adapters/I18n";
import type {
  CalendarClasses,
  CalendarOwnProps,
  CalendarProps,
} from "@/Components/Calendar/calendar.types";
import { useCalendarBase } from "@/Components/Calendar/hooks/useCalendarBase";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
  useDefaultTextSizeClass,
} from "@/Utils";

const calendarBridgeKeys = [
  "fill",
  "view",
  "color",
  "error",
  "range",
  "value",
  "classes",
  "maxDate",
  "minDate",
  "rounded",
  "disabled",
  "multiple",
  "readOnly",
  "timeZone",
  "viewDate",
  "hideYears",
  "hideMonths",
  "customProps",
  "defaultView",
  "granularity",
  "previewDate",
  "startOfWeek",
  "defaultValue",
  "disableDates",
  "disableYears",
  "hideWeekdays",
  "disableMonths",
  "hideOutsideDays",
  "wheelNavigation",
] as const satisfies readonly (keyof CalendarOwnProps)[];

type CalendarLibDefaults = LibDefaultsShape<
  CalendarOwnProps,
  "color" | "rounded" | "defaultView" | "startOfWeek"
>;

type CalendarMerged = MergeLibDefaults<CalendarOwnProps, CalendarLibDefaults>;

export function useCalendar(
  props: CalendarProps,
  libDefaults: CalendarLibDefaults,
) {
  const adapter = useDateAdapter();
  const resolveMessage = useResolveMessage();

  const { componentProps, inheritedAttrs } = splitComponentProps<
    CalendarProps,
    typeof calendarBridgeKeys
  >({
    props,
    bridgeKeys: calendarBridgeKeys,
  });

  const { merged, entry: bridgeCalendar } = useBridgeUIComponent<
    CalendarMerged,
    "Calendar"
  >({
    libDefaults,
    props: componentProps,
    componentName: "Calendar",
  });

  const customProps = derived(() => {
    return merged.customProps;
  });

  const rootInheritedAttrs = derived(() => {
    return omit(inheritedAttrs, [
      "slots",
      "onChange",
      "onViewChange",
      "onViewDateChange",
      "onPreviewDateChange",
    ]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<CalendarClasses>({
    props: componentProps,
  });

  const timeZone = derived((): string | undefined => {
    return merged.timeZone;
  });

  const mode = derived(() => {
    return resolveDatePickerMode({
      range: merged.range,
      multiple: merged.multiple,
    });
  });

  const isValueControlled = derived(() => {
    return !isNil(props.value);
  });

  const isViewControlled = derived(() => {
    return !isNil(props.view) && !isNil(props.onViewChange);
  });

  const isViewDateControlled = derived(() => {
    return !isNil(props.viewDate) && !isNil(props.onViewDateChange);
  });

  const [uncontrolledValue, setUncontrolledValue] = useState<DatePickerModel>(
    () => {
      return merged.defaultValue ?? null;
    },
  );

  const value = derived((): DatePickerModel => {
    if (isValueControlled) {
      return props.value ?? null;
    }

    return uncontrolledValue;
  });

  const granularity = derived(() => {
    return merged.granularity ?? "day";
  });

  const handleChange = (next: DatePickerModel) => {
    if (!isValueControlled) {
      setUncontrolledValue(next);
    }

    props.onChange?.(next);
  };

  const base = useCalendarBase({
    timeZone,
    granularity,
    hideYears: merged.hideYears,
    hideMonths: merged.hideMonths,
    onViewChange: props.onViewChange,
    onViewDateChange: props.onViewDateChange,
    view: isViewControlled ? props.view : undefined,
    viewDate: isViewDateControlled ? props.viewDate : undefined,
    wheelNavigation: !!merged.wheelNavigation && !merged.disabled,
    initialView:
      props.view ??
      merged.defaultView ??
      calendarPanelViewFromGranularity(granularity),
    onCommit: (date) => {
      handleChange(
        applyDateSelection({
          mode,
          value,
          adapter,
          timeZone,
          next: date,
          granularity,
        }),
      );
    },
    initialViewDate: () => {
      return (
        props.viewDate ??
        resolveCalendarFocusDate(
          props.value ?? merged.defaultValue ?? null,
          adapter,
          timeZone,
        )
      );
    },
  });

  const roundedClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeCalendar?.tokens?.rounded,
    );

    return get(classes, merged.rounded);
  }, [merged.rounded, bridgeCalendar?.tokens?.rounded]);

  const rootBind = derived(() => {
    return mergePartBind(
      customProps?.root,
      rootInheritedAttrs,
      cn({
        "flex flex-col overflow-hidden": true,
        "w-full min-w-72": merged.fill,
        "w-72": !merged.fill,
        [mergedClasses.root ?? ""]: true,
      }),
    );
  });

  const headerBind = derived(() => {
    return mergePartBind(
      customProps?.header,
      {},
      cn({
        "flex items-center justify-between gap-x-1 p-2.5": true,
        [mergedClasses.header ?? ""]: true,
      }),
    );
  });

  /**
   * Panel hosting date / month / year. Padding matches WireUI picker body.
   */
  const bodyBind = derived(() => {
    return mergePartBind(
      customProps?.body,
      {},
      cn({
        "flex flex-col p-2.5": true,
        [mergedClasses.body ?? ""]: true,
      }),
    );
  });

  const textSizeClass = useDefaultTextSizeClass();

  const selectorBind = derived(() => {
    return mergePartBind(
      customProps?.selector,
      {
        type: "button" as const,
        disabled: merged.disabled,
      },
      cn({
        "inline-flex min-w-0 cursor-pointer items-center gap-x-1 px-1.5 py-1 font-medium text-dark-600 hover:bg-dark-100 focus:outline-none disabled:cursor-not-allowed dark:text-dark-300 dark:hover:bg-dark-800": true,
        [roundedClass ?? ""]: true,
        [textSizeClass]: true,
        [mergedClasses.selector ?? ""]: true,
      }),
    );
  });

  const navButtonBind = derived(() => {
    return mergePartBind(
      customProps?.navButton,
      {
        type: "button" as const,
        disabled: merged.disabled,
      },
      cn({
        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-dark-600 hover:bg-dark-100 disabled:cursor-not-allowed dark:text-dark-300 dark:hover:bg-dark-800": true,
        [roundedClass ?? ""]: true,
        [mergedClasses.navButton ?? ""]: true,
      }),
    );
  });

  const previousButtonBind = derived(() => {
    return mergePartBind(
      customProps?.previousButton,
      {
        ...navButtonBind,
        type: "button" as const,
        disabled: merged.disabled,
        onClick: base.goToPrevious,
        "aria-label": base.previousNavLabel,
      },
      cn({
        [mergedClasses.navButton ?? ""]: true,
      }),
    );
  });

  const nextButtonBind = derived(() => {
    return mergePartBind(
      customProps?.nextButton,
      {
        ...navButtonBind,
        onClick: base.goToNext,
        type: "button" as const,
        disabled: merged.disabled,
        "aria-label": base.nextNavLabel,
      },
      cn({
        [mergedClasses.navButton ?? ""]: true,
      }),
    );
  });

  const todayButtonBind = derived(() => {
    return mergePartBind(
      customProps?.todayButton,
      {
        onClick: base.goToToday,
        type: "button" as const,
        disabled: merged.disabled,
        "aria-label": resolveMessage("Today"),
      },
      cn({
        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center hover:bg-dark-100 disabled:cursor-not-allowed dark:hover:bg-dark-800": true,
        [roundedClass ?? ""]: true,
        [mergedClasses.navButton ?? ""]: true,
      }),
    );
  });

  const yearSelectorBind = derived(() => {
    return mergePartBind(customProps?.selector, undefined, {
      ...selectorBind,
      type: "button" as const,
      onClick: base.toggleYearView,
      "aria-label": resolveMessage("Select year"),
      disabled: merged.disabled || !base.showYearSelector,
    });
  });

  const monthSelectorBind = derived(() => {
    return mergePartBind(customProps?.selector, undefined, {
      ...selectorBind,
      type: "button" as const,
      onClick: base.toggleMonthView,
      "aria-label": resolveMessage("Select month"),
      disabled: merged.disabled || !base.showMonthSelector,
    });
  });

  return {
    mode,
    value,
    merged,
    timeZone,
    rootBind,
    bodyBind,
    headerBind,
    granularity,
    handleChange,
    showNav: true,
    nextButtonBind,
    view: base.view,
    todayButtonBind,
    yearSelectorBind,
    monthSelectorBind,
    previousButtonBind,
    rootRef: base.rootRef,
    viewDate: base.viewDate,
    viewYear: base.viewYear,
    viewMonth: base.viewMonth,
    yearLabel: base.yearLabel,
    monthLabel: base.monthLabel,
    setViewDate: base.setViewDate,
    yearPageStart: base.yearPageStart,
    navIconBind: customProps?.navIcon,
    yearPageSize: CALENDAR_YEAR_PAGE_SIZE,
    handleYearSelect: base.handleYearSelect,
    showYearSelector: base.showYearSelector,
    handleMonthSelect: base.handleMonthSelect,
    showMonthSelector: base.showMonthSelector,
  };
}
