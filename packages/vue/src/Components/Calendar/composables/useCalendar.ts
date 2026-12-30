// ** External Imports
import { get, isFunction, isNil, omit } from "es-toolkit/compat";
import {
  computed,
  getCurrentInstance,
  toValue,
  useAttrs,
  type MaybeRefOrGetter,
  type Ref,
  type SetupContext,
} from "vue";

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
  CalendarEmits,
  CalendarOwnProps,
} from "@/Components/Calendar/calendar.types";
import { useCalendarBase } from "@/Components/Calendar/composables/useCalendarBase";
import {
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
  props: MaybeRefOrGetter<CalendarOwnProps>,
  libDefaults: CalendarLibDefaults,
  model: Ref<DatePickerModel>,
  emit: SetupContext<CalendarEmits>["emit"],
) {
  const attrs = useAttrs();
  const adapter = useDateAdapter();
  const resolveMessage = useResolveMessage();

  const split = computed(() => {
    return splitComponentProps<CalendarOwnProps, typeof calendarBridgeKeys>({
      bridgeKeys: calendarBridgeKeys,
      props: { ...attrs, ...toValue(props) },
    });
  });

  const { merged, entry: bridgeCalendar } = useBridgeUIComponent<
    CalendarMerged,
    "Calendar"
  >({
    libDefaults,
    componentName: "Calendar",
    props: () => split.value.componentProps,
  });

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const rootInheritedAttrs = computed(() => {
    return omit(split.value.inheritedAttrs, [
      "onChange",
      "onViewChange",
      "onViewDateChange",
      "onPreviewDateChange",
      "onUpdate:modelValue",
    ]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<CalendarClasses>({
    props: () => split.value.componentProps,
    entry: computed(() => {
      return undefined;
    }),
  });

  const timeZone = computed((): string | undefined => {
    return merged.value.timeZone;
  });

  const mode = computed(() => {
    return resolveDatePickerMode({
      range: merged.value.range,
      multiple: merged.value.multiple,
    });
  });

  const propsValue = computed(() => {
    return toValue(props);
  });

  const isViewControlled = computed(() => {
    const vnodeProps = getCurrentInstance()?.vnode.props ?? {};

    const hasListener =
      isFunction(vnodeProps.onViewChange) ||
      isFunction(vnodeProps["onUpdate:view"]);

    return !isNil(propsValue.value.view) && hasListener;
  });

  const isViewDateControlled = computed(() => {
    const vnodeProps = getCurrentInstance()?.vnode.props ?? {};

    const hasListener =
      isFunction(vnodeProps.onViewDateChange) ||
      isFunction(vnodeProps["onUpdate:viewDate"]);

    return !isNil(propsValue.value.viewDate) && hasListener;
  });

  const granularity = computed(() => {
    return merged.value.granularity ?? "day";
  });

  const handleChange = (next: DatePickerModel) => {
    model.value = next;
    emit("change", next);
  };

  const base = useCalendarBase({
    onViewChange: (next) => emit("viewChange", next),
    onViewDateChange: (next) => emit("viewDateChange", next),
    initialViewDate:
      propsValue.value.viewDate ??
      resolveCalendarFocusDate(model.value, adapter.value, timeZone.value),
    view: () => {
      if (!isViewControlled.value) {
        return undefined;
      }

      return propsValue.value.view;
    },
    initialView:
      propsValue.value.view ??
      merged.value.defaultView ??
      calendarPanelViewFromGranularity(granularity.value),
    viewDate: () => {
      if (!isViewDateControlled.value) {
        return undefined;
      }

      return propsValue.value.viewDate;
    },
    onCommit: (date) => {
      handleChange(
        applyDateSelection({
          next: date,
          mode: mode.value,
          value: model.value,
          adapter: adapter.value,
          timeZone: timeZone.value,
          granularity: granularity.value,
        }),
      );
    },
    config: () => {
      return {
        timeZone: timeZone.value,
        granularity: granularity.value,
        hideYears: merged.value.hideYears,
        hideMonths: merged.value.hideMonths,
        wheelNavigation:
          !!merged.value.wheelNavigation && !merged.value.disabled,
      };
    },
  });

  const roundedClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeCalendar.value?.tokens?.rounded,
    );

    return get(classes, merged.value.rounded);
  });

  const shared = computed(() => {
    return {
      color: merged.value.color,
      error: merged.value.error,
      rounded: merged.value.rounded,
      maxDate: merged.value.maxDate,
      minDate: merged.value.minDate,
      disabled: merged.value.disabled,
      readOnly: merged.value.readOnly,
      timeZone: merged.value.timeZone,
    };
  });

  const rootBind = computed(() => {
    return mergePartBind(
      customProps.value?.root,
      rootInheritedAttrs.value,
      cn({
        "flex flex-col overflow-hidden": true,
        "w-full min-w-72": merged.value.fill,
        "w-72": !merged.value.fill,
        [mergedClasses.value.root ?? ""]: true,
      }),
    );
  });

  const headerBind = computed(() => {
    return mergePartBind(
      customProps.value?.header,
      {},
      cn({
        "flex items-center justify-between gap-x-1 p-2.5": true,
        [mergedClasses.value.header ?? ""]: true,
      }),
    );
  });

  /**
   * Panel hosting date / month / year. Padding matches WireUI picker body.
   */
  const bodyBind = computed(() => {
    return mergePartBind(
      customProps.value?.body,
      {},
      cn({
        "flex flex-col p-2.5": true,
        [mergedClasses.value.body ?? ""]: true,
      }),
    );
  });

  const textSizeClass = useDefaultTextSizeClass();

  const selectorBind = computed(() => {
    return mergePartBind(
      customProps.value?.selector,
      {
        type: "button" as const,
        disabled: merged.value.disabled,
      },
      cn({
        "inline-flex min-w-0 cursor-pointer items-center gap-x-1 px-1.5 py-1 font-medium text-dark-600 hover:bg-dark-100 focus:outline-none disabled:cursor-not-allowed dark:text-dark-300 dark:hover:bg-dark-800": true,
        [roundedClass.value ?? ""]: true,
        [textSizeClass.value]: true,
        [mergedClasses.value.selector ?? ""]: true,
      }),
    );
  });

  const navButtonBind = computed(() => {
    return mergePartBind(
      customProps.value?.navButton,
      {
        type: "button" as const,
        disabled: merged.value.disabled,
      },
      cn({
        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-dark-600 hover:bg-dark-100 disabled:cursor-not-allowed dark:text-dark-300 dark:hover:bg-dark-800": true,
        [roundedClass.value ?? ""]: true,
        [mergedClasses.value.navButton ?? ""]: true,
      }),
    );
  });

  const previousButtonBind = computed(() => {
    return mergePartBind(
      customProps.value?.previousButton,
      {
        ...navButtonBind.value,
        type: "button" as const,
        onClick: base.goToPrevious,
        disabled: merged.value.disabled,
        "aria-label": base.previousNavLabel.value,
      },
      cn({
        [mergedClasses.value.navButton ?? ""]: true,
      }),
    );
  });

  const nextButtonBind = computed(() => {
    return mergePartBind(
      customProps.value?.nextButton,
      {
        ...navButtonBind.value,
        onClick: base.goToNext,
        type: "button" as const,
        disabled: merged.value.disabled,
        "aria-label": base.nextNavLabel.value,
      },
      cn({
        [mergedClasses.value.navButton ?? ""]: true,
      }),
    );
  });

  const todayButtonBind = computed(() => {
    return mergePartBind(
      customProps.value?.todayButton,
      {
        onClick: base.goToToday,
        type: "button" as const,
        disabled: merged.value.disabled,
        "aria-label": resolveMessage("Today"),
      },
      cn({
        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center hover:bg-dark-100 disabled:cursor-not-allowed dark:hover:bg-dark-800": true,
        [roundedClass.value ?? ""]: true,
        [mergedClasses.value.navButton ?? ""]: true,
      }),
    );
  });

  const yearSelectorBind = computed(() => {
    return mergePartBind(customProps.value?.selector, undefined, {
      ...selectorBind.value,
      type: "button" as const,
      onClick: base.toggleYearView,
      "aria-label": resolveMessage("Select year"),
      disabled: merged.value.disabled || !base.showYearSelector.value,
    });
  });

  const monthSelectorBind = computed(() => {
    return mergePartBind(customProps.value?.selector, undefined, {
      ...selectorBind.value,
      type: "button" as const,
      onClick: base.toggleMonthView,
      "aria-label": resolveMessage("Select month"),
      disabled: merged.value.disabled || !base.showMonthSelector.value,
    });
  });

  const showNav = computed(() => {
    return true;
  });

  const navIconBind = computed(() => {
    return customProps.value?.navIcon;
  });

  return {
    mode,
    model,
    merged,
    shared,
    showNav,
    timeZone,
    rootBind,
    bodyBind,
    headerBind,
    navIconBind,
    granularity,
    handleChange,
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
    yearPageSize: CALENDAR_YEAR_PAGE_SIZE,
    handleYearSelect: base.handleYearSelect,
    showYearSelector: base.showYearSelector,
    handleMonthSelect: base.handleMonthSelect,
    showMonthSelector: base.showMonthSelector,
  };
}
