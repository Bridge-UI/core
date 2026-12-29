// ** External Imports
import { get, isNil, omit } from "es-toolkit/compat";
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
  dateFromYear,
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
  CalendarYearClasses,
  CalendarYearEmits,
  CalendarYearOwnProps,
} from "@/Components/CalendarYear/calendarYear.types";
import {
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const DEFAULT_PAGE_SIZE = 15;

const calendarYearBridgeKeys = [
  "color",
  "error",
  "range",
  "classes",
  "maxDate",
  "minDate",
  "rounded",
  "disabled",
  "multiple",
  "pageSize",
  "readOnly",
  "timeZone",
  "selection",
  "startYear",
  "customProps",
  "previewDate",
  "disableDates",
  "disableYears",
] as const satisfies readonly (keyof CalendarYearOwnProps)[];

type CalendarYearLibDefaults = LibDefaultsShape<
  CalendarYearOwnProps,
  "color" | "rounded" | "pageSize"
>;

type CalendarYearMerged = MergeLibDefaults<
  CalendarYearOwnProps,
  CalendarYearLibDefaults
>;

export type CalendarYearCell = CalendarPanelCell & {
  date: Date;
  label: string;
  year: number;
};

export function useCalendarYear(
  props: MaybeRefOrGetter<CalendarYearOwnProps>,
  libDefaults: CalendarYearLibDefaults,
  model: Ref<number | undefined>,
  emit: SetupContext<CalendarYearEmits>["emit"],
) {
  const attrs = useAttrs();
  const adapter = useDateAdapter();

  const split = computed(() => {
    return splitComponentProps<
      CalendarYearOwnProps,
      typeof calendarYearBridgeKeys
    >({
      bridgeKeys: calendarYearBridgeKeys,
      props: { ...attrs, ...toValue(props) },
    });
  });

  const { merged, entry: bridgeCalendar } = useBridgeUIComponent<
    CalendarYearMerged,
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

  const mergedClasses = useBridgeUIMergedRegistryClasses<CalendarYearClasses>({
    props: () => split.value.componentProps,
    entry: computed(() => {
      return undefined;
    }),
  });

  const timeZone = computed((): string | undefined => {
    return merged.value.timeZone;
  });

  const pageSize = computed(() => {
    return merged.value.pageSize ?? DEFAULT_PAGE_SIZE;
  });

  const startYear = computed(() => {
    if (!isNil(merged.value.startYear)) {
      return merged.value.startYear;
    }

    const focusYear =
      model.value ??
      adapter.value.getYear(adapter.value.now(timeZone.value), timeZone.value);
    const offset = Math.floor(pageSize.value / 2);

    return Math.max(1, focusYear - offset);
  });

  const panel = useCalendarPanelBase({
    granularity: "year",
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

  const toTile = (year: number): CalendarPanelTile => {
    return {
      year,
      month: 0,
      date: dateFromYear({
        year,
        adapter: adapter.value,
        timeZone: timeZone.value,
      }),
    };
  };

  const years = computed((): CalendarYearCell[] => {
    return Array.from({ length: pageSize.value }, (_, index) => {
      const year = startYear.value + index;
      const tile = toTile(year);

      return {
        year,
        date: tile.date,
        label: String(year),
        ...panel.getCell(tile),
      };
    });
  });

  const selectYear = (year: number) => {
    panel.select(toTile(year), () => {
      model.value = year;
      emit("change", year);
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

  const getYearBind = (cell: CalendarYearCell) => {
    const color = colorClass.value;

    return mergePartBind(
      customProps.value?.year,
      {
        type: "button" as const,
        disabled: cell.disabled,
        "aria-pressed": cell.selected,
        onClick: () => selectYear(cell.year),
        "data-preview": cell.preview ? "" : undefined,
        onMouseEnter: () => {
          if (!cell.disabled) {
            panel.previewRange(cell.date);
          }
        },
      },
      cn({
        "cursor-pointer p-2.5 text-xs uppercase transition-all duration-150 ease-in-out outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed": true,
        [roundedClass.value ?? ""]: true,
        [color?.soft ?? ""]: cell.state === "base",
        [color?.hover ?? ""]: cell.state === "base",
        [color?.selected ?? ""]: cell.state === "selected",
        [color?.disabled ?? ""]: cell.state === "disabled",
        [mergedClasses.value.year ?? ""]: true,
      }),
    );
  };

  return {
    years,
    merged,
    rootBind,
    gridBind,
    pageSize,
    startYear,
    selectYear,
    getYearBind,
  };
}
