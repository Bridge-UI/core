// ** External Imports
import { get, omit } from "es-toolkit/compat";
import {
  computed,
  toValue,
  useAttrs,
  type MaybeRefOrGetter,
  type Ref,
  type SetupContext,
} from "vue";

// ** Core Imports
import {
  dateFromYearMonth,
  type CalendarPanelCell,
  type CalendarPanelTile,
} from "@bridge-ui/core/Domain";
import {
  calendarColorProps as colorProps,
  calendarRoundedProps as roundedProps,
} from "@bridge-ui/core/Tokens";
import {
  cn,
  getColorToken,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import { useCalendarPanelBase } from "@/Components/Calendar/composables/useCalendarPanelBase";
import type {
  CalendarMonthClasses,
  CalendarMonthEmits,
  CalendarMonthOwnProps,
} from "@/Components/CalendarMonth/calendarMonth.types";
import {
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const calendarMonthBridgeKeys = [
  "year",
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
  "selection",
  "customProps",
  "previewDate",
  "disableDates",
  "disableYears",
  "disableMonths",
] as const satisfies readonly (keyof CalendarMonthOwnProps)[];

type CalendarMonthLibDefaults = LibDefaultsShape<
  CalendarMonthOwnProps,
  "color" | "rounded"
>;

type CalendarMonthMerged = MergeLibDefaults<
  CalendarMonthOwnProps,
  CalendarMonthLibDefaults
>;

export type CalendarMonthCell = CalendarPanelCell & {
  date: Date;
  label: string;
  month: number;
};

export function useCalendarMonth(
  props: MaybeRefOrGetter<CalendarMonthOwnProps>,
  libDefaults: CalendarMonthLibDefaults,
  model: Ref<number | undefined>,
  emit: SetupContext<CalendarMonthEmits>["emit"],
) {
  const attrs = useAttrs();
  const adapter = useDateAdapter();

  const split = computed(() => {
    return splitComponentProps<
      CalendarMonthOwnProps,
      typeof calendarMonthBridgeKeys
    >({
      bridgeKeys: calendarMonthBridgeKeys,
      props: { ...attrs, ...toValue(props) },
    });
  });

  const { merged, entry: bridgeCalendar } = useBridgeUIComponent<
    CalendarMonthMerged,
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
      "onPreviewDateChange",
      "onUpdate:modelValue",
    ]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<CalendarMonthClasses>({
    props: () => split.value.componentProps,
    entry: computed(() => {
      return undefined;
    }),
  });

  const timeZone = computed((): string | undefined => {
    return merged.value.timeZone;
  });

  const year = computed(() => {
    return (
      merged.value.year ??
      adapter.value.getYear(adapter.value.now(timeZone.value), timeZone.value)
    );
  });

  const panel = useCalendarPanelBase({
    granularity: "month",
    previewDate: () => merged.value.previewDate,
    onPreviewDateChange: (date) => emit("previewDateChange", date),
    config: () => {
      return {
        value: model.value,
        range: merged.value.range,
        maxDate: merged.value.maxDate,
        minDate: merged.value.minDate,
        disabled: merged.value.disabled,
        multiple: merged.value.multiple,
        readOnly: merged.value.readOnly,
        timeZone: merged.value.timeZone,
        selection: merged.value.selection,
        disableDates: merged.value.disableDates,
        disableYears: merged.value.disableYears,
        disableMonths: merged.value.disableMonths,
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

  const colorClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      colorProps,
      bridgeCalendar.value?.tokens?.color,
    );

    return getColorToken({
      tokens: classes,
      color: merged.value.color,
      invalid: merged.value.error,
    });
  });

  const toTile = (month: number): CalendarPanelTile => {
    return {
      month,
      year: year.value,
      date: dateFromYearMonth({
        month,
        year: year.value,
        adapter: adapter.value,
        timeZone: timeZone.value,
      }),
    };
  };

  const months = computed((): CalendarMonthCell[] => {
    return adapter.value.getMonthNames().map((label, month) => {
      const tile = toTile(month);

      return { label, month, date: tile.date, ...panel.getCell(tile) };
    });
  });

  const selectMonth = (month: number) => {
    panel.select(toTile(month), () => {
      model.value = month;
      emit("change", month);
    });
  };

  const rootBind = computed(() => {
    return mergePartBind(
      customProps.value?.root,
      rootInheritedAttrs.value,
      cn({
        "flex flex-col": true,
        [mergedClasses.value.root ?? ""]: true,
      }),
    );
  });

  const gridBind = computed(() => {
    return mergePartBind(
      customProps.value?.grid,
      {
        role: "grid",
        onMouseLeave: () => panel.previewRange(null),
      },
      cn({
        "grid grid-cols-3 gap-2": true,
        [mergedClasses.value.grid ?? ""]: true,
      }),
    );
  });

  const getMonthBind = (cell: CalendarMonthCell) => {
    const color = colorClass.value;

    return mergePartBind(
      customProps.value?.month,
      {
        type: "button" as const,
        disabled: cell.disabled,
        "aria-pressed": cell.selected,
        onClick: () => selectMonth(cell.month),
        "data-preview": cell.preview ? "" : undefined,
        onMouseEnter: () => {
          if (!cell.disabled) {
            panel.previewRange(cell.date);
          }
        },
      },
      cn({
        "cursor-pointer px-2 py-4 text-xs uppercase transition-all duration-150 ease-in-out outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed": true,
        [roundedClass.value ?? ""]: true,
        [color?.soft ?? ""]: cell.state === "base",
        [color?.hover ?? ""]: cell.state === "base",
        [color?.selected ?? ""]: cell.state === "selected",
        [color?.disabled ?? ""]: cell.state === "disabled",
        [mergedClasses.value.month ?? ""]: true,
      }),
    );
  };

  return {
    year,
    merged,
    months,
    rootBind,
    gridBind,
    selectMonth,
    getMonthBind,
  };
}
