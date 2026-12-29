// ** External Imports
import { get, isNil, omit } from "es-toolkit/compat";
import { useMemo } from "react";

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
import { useCalendarPanelBase } from "@/Components/Calendar/hooks/useCalendarPanelBase";
import type {
  CalendarYearClasses,
  CalendarYearOwnProps,
  CalendarYearProps,
} from "@/Components/CalendarYear/calendarYear.types";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const DEFAULT_PAGE_SIZE = 15;

const calendarYearBridgeKeys = [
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
  props: CalendarYearProps,
  libDefaults: CalendarYearLibDefaults,
) {
  const adapter = useDateAdapter();

  const { componentProps, inheritedAttrs } = splitComponentProps<
    CalendarYearProps,
    typeof calendarYearBridgeKeys
  >({
    props,
    bridgeKeys: calendarYearBridgeKeys,
  });

  const { merged, entry: bridgeCalendar } = useBridgeUIComponent<
    CalendarYearMerged,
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

  const mergedClasses = useBridgeUIMergedRegistryClasses<CalendarYearClasses>({
    props: componentProps,
  });

  const timeZone = derived((): string | undefined => {
    return merged.timeZone;
  });

  const pageSize = derived(() => {
    return merged.pageSize ?? DEFAULT_PAGE_SIZE;
  });

  const startYear = derived(() => {
    if (!isNil(merged.startYear)) {
      return merged.startYear;
    }

    const focusYear =
      merged.value ?? adapter.getYear(adapter.now(timeZone), timeZone);
    const offset = Math.floor(pageSize / 2);

    return Math.max(1, focusYear - offset);
  });

  const panel = useCalendarPanelBase({
    granularity: "year",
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

  const toTile = (year: number): CalendarPanelTile => {
    return {
      year,
      month: 0,
      date: dateFromYear({
        year,
        adapter,
        timeZone,
      }),
    };
  };

  const years = derived((): CalendarYearCell[] => {
    return Array.from({ length: pageSize }, (_, index) => {
      const year = startYear + index;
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
      props.onChange?.(year);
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

  const getYearBind = (cell: CalendarYearCell) => {
    const color = colorClass;

    return mergePartBind(
      customProps?.year,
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
        [roundedClass ?? ""]: true,
        [color?.soft ?? ""]: cell.state === "base",
        [color?.hover ?? ""]: cell.state === "base",
        [color?.selected ?? ""]: cell.state === "selected",
        [color?.disabled ?? ""]: cell.state === "disabled",
        [mergedClasses.year ?? ""]: true,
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
