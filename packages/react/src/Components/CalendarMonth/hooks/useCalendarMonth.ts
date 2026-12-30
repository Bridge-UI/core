// ** External Imports
import { get, omit } from "es-toolkit/compat";
import { useMemo } from "react";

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
import { useCalendarPanelBase } from "@/Components/Calendar/hooks/useCalendarPanelBase";
import type {
  CalendarMonthClasses,
  CalendarMonthOwnProps,
  CalendarMonthProps,
} from "@/Components/CalendarMonth/calendarMonth.types";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const calendarMonthBridgeKeys = [
  "year",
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
  props: CalendarMonthProps,
  libDefaults: CalendarMonthLibDefaults,
) {
  const adapter = useDateAdapter();

  const { componentProps, inheritedAttrs } = splitComponentProps<
    CalendarMonthProps,
    typeof calendarMonthBridgeKeys
  >({
    props,
    bridgeKeys: calendarMonthBridgeKeys,
  });

  const { merged, entry: bridgeCalendar } = useBridgeUIComponent<
    CalendarMonthMerged,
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
    return omit(inheritedAttrs, ["onChange", "onPreviewDateChange"]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<CalendarMonthClasses>({
    props: componentProps,
  });

  const timeZone = derived((): string | undefined => {
    return merged.timeZone;
  });

  const year = derived(() => {
    return merged.year ?? adapter.getYear(adapter.now(timeZone), timeZone);
  });

  const panel = useCalendarPanelBase({
    granularity: "month",
    previewDate: props.previewDate,
    onPreviewDateChange: props.onPreviewDateChange,
    config: {
      range: merged.range,
      value: merged.value,
      maxDate: merged.maxDate,
      minDate: merged.minDate,
      disabled: merged.disabled,
      multiple: merged.multiple,
      readOnly: merged.readOnly,
      timeZone: merged.timeZone,
      selection: merged.selection,
      disableDates: merged.disableDates,
      disableYears: merged.disableYears,
      disableMonths: merged.disableMonths,
    },
  });

  const roundedClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeCalendar?.tokens?.rounded,
    );

    return get(classes, merged.rounded);
  }, [merged.rounded, bridgeCalendar?.tokens?.rounded]);

  const colorClass = derived(() => {
    const classes = mergeBridgeUILayeredClasses(
      colorProps,
      bridgeCalendar?.tokens?.color,
    );

    return getColorToken({
      tokens: classes,
      color: merged.color,
      invalid: merged.error,
    });
  });

  const toTile = (month: number): CalendarPanelTile => {
    return {
      year,
      month,
      date: dateFromYearMonth({
        year,
        month,
        adapter,
        timeZone,
      }),
    };
  };

  const months = derived((): CalendarMonthCell[] => {
    return adapter.getMonthNames().map((label, month) => {
      const tile = toTile(month);

      return { label, month, date: tile.date, ...panel.getCell(tile) };
    });
  });

  const selectMonth = (month: number) => {
    panel.select(toTile(month), () => {
      props.onChange?.(month);
    });
  };

  const rootBind = derived(() => {
    return mergePartBind(
      customProps?.root,
      rootInheritedAttrs,
      cn({
        "flex flex-col": true,
        [mergedClasses.root ?? ""]: true,
      }),
    );
  });

  const gridBind = derived(() => {
    return mergePartBind(
      customProps?.grid,
      {
        role: "grid",
        onMouseLeave: () => panel.previewRange(null),
      },
      cn({
        "grid grid-cols-3 gap-2": true,
        [mergedClasses.grid ?? ""]: true,
      }),
    );
  });

  const getMonthBind = (cell: CalendarMonthCell) => {
    const color = colorClass;

    return mergePartBind(
      customProps?.month,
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
        [roundedClass ?? ""]: true,
        [color?.soft ?? ""]: cell.state === "base",
        [color?.hover ?? ""]: cell.state === "base",
        [color?.selected ?? ""]: cell.state === "selected",
        [color?.disabled ?? ""]: cell.state === "disabled",
        [mergedClasses.month ?? ""]: true,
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
