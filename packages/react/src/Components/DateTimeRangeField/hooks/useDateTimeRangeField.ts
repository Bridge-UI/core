// ** External Imports
import { isNil } from "es-toolkit/compat";

// ** Core Imports
import {
  isDateRangeValue,
  resolveRangePickerOrientation,
  toDateTimeFormValues,
  type DateRangeValue,
} from "@bridge-ui/core/Domain";
import { splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import type {
  DateTimeRangeFieldOwnProps,
  DateTimeRangeFieldProps,
} from "@/Components/DateTimeRangeField/dateTimeRangeField.types";
import { usePickerField } from "@/Components/FormField/hooks/usePickerField";
import { derived, useBreakpoint, usePickerFieldProps } from "@/Utils";

const dateTimeRangeFieldBridgeKeys = [
  "ampm",
  "fill",
  "value",
  "classes",
  "maxDate",
  "maxTime",
  "minDate",
  "minTime",
  "overlay",
  "editable",
  "interval",
  "timeZone",
  "clearable",
  "hideYears",
  "hideMonths",
  "showFooter",
  "customProps",
  "orientation",
  "showSeconds",
  "startOfWeek",
  "defaultValue",
  "disableDates",
  "disableTimes",
  "disableYears",
  "hideWeekdays",
  "disableMonths",
  "hideOutsideDays",
] as const satisfies readonly (keyof DateTimeRangeFieldOwnProps)[];

function formatDateTimeRange(
  value: null | DateRangeValue,
  adapter: ReturnType<typeof useDateAdapter>,
  timeZone?: string,
  ampm?: boolean,
  showSeconds?: boolean,
): string {
  if (isNil(value) || !isDateRangeValue(value)) {
    return "";
  }

  const start =
    `${adapter.format(value[0], timeZone)} ${adapter.formatTime(value[0], timeZone, { ampm, showSeconds })}`.trim();
  const end =
    `${adapter.format(value[1], timeZone)} ${adapter.formatTime(value[1], timeZone, { ampm, showSeconds })}`.trim();

  return `${start} – ${end}`;
}

export function useDateTimeRangeField(props: DateTimeRangeFieldProps) {
  const adapter = useDateAdapter();
  const breakpoint = useBreakpoint();

  const {
    slots,
    onOpen,
    onClose,
    onClear,
    onApply,
    onChange,
    onCancel,
    defaultValue,
    value: valueProp,
    ...propsForSplit
  } = props;

  const { day: daySlot, footer: footerSlot, ...formFieldSlots } = slots ?? {};

  const { inheritedAttrs, componentProps } = splitComponentProps<
    DateTimeRangeFieldProps,
    typeof dateTimeRangeFieldBridgeKeys
  >({
    bridgeKeys: dateTimeRangeFieldBridgeKeys,
    props: propsForSplit as DateTimeRangeFieldProps,
  });

  const dateTimeOnly = usePickerFieldProps({
    props: componentProps,
    componentName: "DateTimeRangeField",
    bridgeKeys: dateTimeRangeFieldBridgeKeys,
  });

  const timeZone = derived((): string | undefined => {
    return dateTimeOnly.timeZone;
  });

  const field = usePickerField<DateRangeValue>({
    onOpen,
    onClear,
    onClose,
    onChange,
    defaultValue,
    inheritedAttrs,
    value: valueProp,
    endIcon: "calendar",
    slots: formFieldSlots,
    fill: dateTimeOnly.fill,
    disabled: props.disabled,
    readonly: props.readonly,
    classes: dateTimeOnly.classes,
    overlay: dateTimeOnly.overlay,
    editable: dateTimeOnly.editable,
    clearable: dateTimeOnly.clearable,
    componentName: "DateTimeRangeField",
    showFooter: dateTimeOnly.showFooter,
    customProps: dateTimeOnly.customProps,
    ownCustomProps: ["dateTimeRangePicker"],
    hasValue: (value) => {
      return !isNil(value);
    },
    formValues: (value) => {
      return toDateTimeFormValues(adapter, value, {
        timeZone,
        showSeconds: dateTimeOnly.showSeconds,
      });
    },
    displayText: (value) => {
      return formatDateTimeRange(
        value,
        adapter,
        timeZone,
        dateTimeOnly.ampm,
        dateTimeOnly.showSeconds,
      );
    },
  });

  const orientation = derived(() => {
    return resolveRangePickerOrientation(
      dateTimeOnly.orientation,
      field.resolvedOverlay,
      breakpoint.mobile,
    );
  });

  const handlePickerChange = (next: null | DateRangeValue) => {
    field.commitValue(next);

    if (field.showFooter) {
      onApply?.();
    }
  };

  const handlePickerCancel = () => {
    onCancel?.();
  };

  return {
    daySlot,
    footerSlot,
    orientation,
    dateTimeOnly,
    open: field.open,
    fill: field.fill,
    handlePickerChange,
    handlePickerCancel,
    hasValue: field.hasValue,
    formField: field.formField,
    inputBind: field.inputBind,
    clearable: field.clearable,
    clearBind: field.clearBind,
    clearValue: field.clearValue,
    modelValue: field.modelValue,
    showFooter: field.showFooter,
    overlay: dateTimeOnly.overlay,
    containerRef: field.containerRef,
    clearIconSize: field.clearIconSize,
    showClearIcon: field.showClearIcon,
    pickerClassName: field.pickerClassName,
    handleOpenChange: field.handleOpenChange,
    overlayCustomProps: field.overlayCustomProps,
    dateTimeRangePickerCustomProps:
      dateTimeOnly.customProps?.dateTimeRangePicker,
  };
}
