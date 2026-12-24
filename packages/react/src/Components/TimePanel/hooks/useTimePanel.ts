// ** External Imports
import { get, isNumber, omit } from "es-toolkit/compat";
import { useMemo } from "react";

// ** Core Imports
import {
  buildHourOptions,
  buildMinuteOptions,
  buildSecondOptions,
  isTimeDisabled,
  resolveCalendarDayInteractionState,
  snapMinutes,
  to12Hour,
  to24Hour,
  toMeridiem,
} from "@bridge-ui/core/Domain";
import {
  timeColorProps as colorProps,
  timeRoundedProps as roundedProps,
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
import type {
  TimePanelClasses,
  TimePanelOwnProps,
  TimePanelProps,
} from "@/Components/TimePanel/timePanel.types";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
  useDefaultTextSizeClass,
} from "@/Utils";

const timePanelBridgeKeys = [
  "ampm",
  "fill",
  "color",
  "error",
  "value",
  "classes",
  "maxTime",
  "minTime",
  "rounded",
  "disabled",
  "interval",
  "readOnly",
  "timeZone",
  "customProps",
  "showSeconds",
  "disableTimes",
] as const satisfies readonly (keyof TimePanelOwnProps)[];

type TimePanelLibDefaults = LibDefaultsShape<
  TimePanelOwnProps,
  "ampm" | "color" | "rounded" | "interval" | "showSeconds"
>;

type TimePanelMerged = MergeLibDefaults<
  TimePanelOwnProps,
  TimePanelLibDefaults
>;

/**
 * Minimum outer width of one TimePanel scroll column (`w-12` tiles + scrollbar).
 * Keep DateTime width sizers in sync with this class.
 */
export const TIME_PANEL_COLUMN_WIDTH_CLASS = "w-[3.75rem]";
export const TIME_PANEL_COLUMN_MIN_WIDTH_CLASS = "min-w-[3.75rem]";

export type TimePanelItem = {
  disabled: boolean;
  label: string;
  selected: boolean;
  state: ReturnType<typeof resolveCalendarDayInteractionState>;
  value: "AM" | "PM" | number;
};

export function useTimePanel(
  props: TimePanelProps,
  libDefaults: TimePanelLibDefaults,
) {
  const adapter = useDateAdapter();

  const { componentProps, inheritedAttrs } = splitComponentProps<
    TimePanelProps,
    typeof timePanelBridgeKeys
  >({
    props,
    bridgeKeys: timePanelBridgeKeys,
  });

  const { merged, entry: bridgeTime } = useBridgeUIComponent<
    TimePanelMerged,
    "TimePanel"
  >({
    libDefaults,
    props: componentProps,
    componentName: "TimePanel",
  });

  const customProps = derived(() => {
    return merged.customProps;
  });

  const rootInheritedAttrs = derived(() => {
    return omit(inheritedAttrs, ["onChange"]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<TimePanelClasses>({
    props: componentProps,
  });

  const timeZone = derived((): string | undefined => {
    return merged.timeZone;
  });

  const roundedClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeTime?.tokens?.rounded,
    );

    return get(classes, merged.rounded);
  }, [merged.rounded, bridgeTime?.tokens?.rounded]);

  const colorClass = derived(() => {
    const classes = mergeBridgeUILayeredClasses(
      colorProps,
      bridgeTime?.tokens?.color,
    );

    return getColorToken({
      tokens: classes,
      color: merged.color,
      invalid: merged.error,
    });
  });

  const displayDate = derived(() => {
    const base = merged.value ?? adapter.now(timeZone);
    const minutes = snapMinutes(
      adapter.getMinutes(base, timeZone),
      merged.interval,
    );
    const seconds = merged.showSeconds ? adapter.getSeconds(base, timeZone) : 0;
    let next = adapter.setHours(
      base,
      adapter.getHours(base, timeZone),
      timeZone,
    );

    next = adapter.setMinutes(next, minutes, timeZone);
    next = adapter.setSeconds(next, seconds, timeZone);

    return next;
  });

  const hours = derived(() => {
    return buildHourOptions({ ampm: merged.ampm });
  });

  const minutes = derived(() => {
    return buildMinuteOptions({ interval: merged.interval });
  });

  const seconds = derived(() => {
    return buildSecondOptions();
  });

  const meridiem = derived(() => {
    return toMeridiem(adapter.getHours(displayDate, timeZone));
  });

  const isItemDisabled = (candidate: Date) => {
    return (
      Boolean(merged.disabled) ||
      isTimeDisabled(candidate, {
        adapter,
        timeZone,
        maxTime: merged.maxTime,
        minTime: merged.minTime,
        disableTimes: merged.disableTimes,
      })
    );
  };

  const commitTime = (next: Date) => {
    if (merged.disabled || merged.readOnly) {
      return;
    }

    if (isItemDisabled(next)) {
      return;
    }

    props.onChange?.(next);
  };

  const selectHour = (hour: number) => {
    const hours24 = merged.ampm ? to24Hour(hour, meridiem) : hour;
    let next = adapter.setHours(displayDate, hours24, timeZone);

    next = adapter.setMinutes(
      next,
      adapter.getMinutes(displayDate, timeZone),
      timeZone,
    );

    commitTime(next);
  };

  const selectMinute = (minute: number) => {
    const next = adapter.setMinutes(displayDate, minute, timeZone);

    commitTime(next);
  };

  const selectSecond = (second: number) => {
    const next = adapter.setSeconds(displayDate, second, timeZone);

    commitTime(next);
  };

  const selectMeridiem = (nextMeridiem: "AM" | "PM") => {
    const hour12 = to12Hour(adapter.getHours(displayDate, timeZone));
    const hours24 = to24Hour(hour12, nextMeridiem);
    let next = adapter.setHours(displayDate, hours24, timeZone);

    next = adapter.setMinutes(
      next,
      adapter.getMinutes(displayDate, timeZone),
      timeZone,
    );

    commitTime(next);
  };

  const hourItems = derived((): TimePanelItem[] => {
    const selectedHour24 = adapter.getHours(displayDate, timeZone);
    const selectedHour = merged.ampm
      ? to12Hour(selectedHour24)
      : selectedHour24;

    return hours.map((hour) => {
      const hours24 = merged.ampm ? to24Hour(hour, meridiem) : hour;
      let candidate = adapter.setHours(displayDate, hours24, timeZone);

      candidate = adapter.setMinutes(
        candidate,
        adapter.getMinutes(displayDate, timeZone),
        timeZone,
      );

      const disabled = isItemDisabled(candidate);
      const selected = hour === selectedHour;
      const state = resolveCalendarDayInteractionState({
        disabled,
        selected,
        readOnly: merged.readOnly,
      });

      return {
        state,
        selected,
        value: hour,
        disabled: disabled || Boolean(merged.readOnly),
        label: merged.ampm ? String(hour) : String(hour).padStart(2, "0"),
      };
    });
  });

  const minuteItems = derived((): TimePanelItem[] => {
    const selectedMinute = adapter.getMinutes(displayDate, timeZone);

    return minutes.map((minute) => {
      const candidate = adapter.setMinutes(displayDate, minute, timeZone);
      const disabled = isItemDisabled(candidate);
      const selected = minute === selectedMinute;
      const state = resolveCalendarDayInteractionState({
        disabled,
        selected,
        readOnly: merged.readOnly,
      });

      return {
        state,
        selected,
        value: minute,
        label: String(minute).padStart(2, "0"),
        disabled: disabled || Boolean(merged.readOnly),
      };
    });
  });

  const secondItems = derived((): TimePanelItem[] => {
    if (!merged.showSeconds) {
      return [];
    }

    const selectedSecond = adapter.getSeconds(displayDate, timeZone);

    return seconds.map((second) => {
      const candidate = adapter.setSeconds(displayDate, second, timeZone);
      const disabled = isItemDisabled(candidate);
      const selected = second === selectedSecond;
      const state = resolveCalendarDayInteractionState({
        disabled,
        selected,
        readOnly: merged.readOnly,
      });

      return {
        state,
        selected,
        value: second,
        label: String(second).padStart(2, "0"),
        disabled: disabled || Boolean(merged.readOnly),
      };
    });
  });

  const meridiemItems = derived((): TimePanelItem[] => {
    if (!merged.ampm) {
      return [];
    }

    return (["AM", "PM"] as const).map((entry) => {
      const hour12 = to12Hour(adapter.getHours(displayDate, timeZone));
      const hours24 = to24Hour(hour12, entry);
      let candidate = adapter.setHours(displayDate, hours24, timeZone);

      candidate = adapter.setMinutes(
        candidate,
        adapter.getMinutes(displayDate, timeZone),
        timeZone,
      );

      const disabled = isItemDisabled(candidate);
      const selected = entry === meridiem;
      const state = resolveCalendarDayInteractionState({
        disabled,
        selected,
        readOnly: merged.readOnly,
      });

      return {
        state,
        selected,
        label: entry,
        value: entry,
        disabled: disabled || Boolean(merged.readOnly),
      };
    });
  });

  const rootBind = derived(() => {
    return mergePartBind(
      customProps?.root,
      rootInheritedAttrs,
      cn({
        "flex h-72 flex-row gap-2": true,
        "w-full min-w-fit": merged.fill,
        "w-fit min-w-fit": !merged.fill,
        [mergedClasses.root ?? ""]: true,
      }),
    );
  });

  const columnBind = derived(() => {
    return mergePartBind(
      customProps?.column,
      {},
      cn({
        "box-border flex h-full min-w-0 flex-1 flex-col items-stretch gap-1 overflow-x-hidden overflow-y-auto overscroll-contain bridge-scroll-fade-y bridge-hide-scrollbar": true,
        [TIME_PANEL_COLUMN_MIN_WIDTH_CLASS]: true,
        [mergedClasses.column ?? ""]: true,
      }),
    );
  });

  const textSizeClass = useDefaultTextSizeClass();

  const getItemBind = (
    item: TimePanelItem,
    onSelect: (value: TimePanelItem["value"]) => void,
    ariaLabel: string,
  ) => {
    const color = colorClass;

    return mergePartBind(
      customProps?.item,
      {
        type: "button" as const,
        "aria-label": ariaLabel,
        disabled: item.disabled,
        "aria-pressed": item.selected,
        onClick: () => onSelect(item.value),
      },
      cn({
        "w-full cursor-pointer px-3 py-2 transition-colors duration-150 ease-in-out outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed": true,
        [roundedClass ?? ""]: true,
        [textSizeClass]: true,
        [color?.base ?? ""]: item.state === "base" || item.state === "hover",
        [color?.hover ?? ""]: item.state === "base" || item.state === "hover",
        [color?.selected ?? ""]: item.state === "selected",
        [color?.disabled ?? ""]: item.state === "disabled",
        [mergedClasses.item ?? ""]: true,
      }),
    );
  };

  const getHourBind = (item: TimePanelItem) => {
    return getItemBind(
      item,
      (value) => {
        if (isNumber(value)) {
          selectHour(value);
        }
      },
      `Hour ${item.label}`,
    );
  };

  const getMinuteBind = (item: TimePanelItem) => {
    return getItemBind(
      item,
      (value) => {
        if (isNumber(value)) {
          selectMinute(value);
        }
      },
      `Minute ${item.label}`,
    );
  };

  const getSecondBind = (item: TimePanelItem) => {
    return getItemBind(
      item,
      (value) => {
        if (isNumber(value)) {
          selectSecond(value);
        }
      },
      `Second ${item.label}`,
    );
  };

  const getMeridiemBind = (item: TimePanelItem) => {
    return getItemBind(
      item,
      (value) => {
        if (value === "AM" || value === "PM") {
          selectMeridiem(value);
        }
      },
      String(item.label),
    );
  };

  return {
    merged,
    rootBind,
    hourItems,
    columnBind,
    getHourBind,
    minuteItems,
    secondItems,
    displayDate,
    getMinuteBind,
    getSecondBind,
    meridiemItems,
    getMeridiemBind,
    showMeridiem: Boolean(merged.ampm),
    showSeconds: Boolean(merged.showSeconds),
  };
}
