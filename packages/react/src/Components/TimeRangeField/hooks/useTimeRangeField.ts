// ** External Imports
import { isNil } from "es-toolkit/compat";

// ** Core Imports
import {
  isTimeRangeValue,
  toTimeFormValues,
  type TimeRangeValue,
} from "@bridge-ui/core/Domain";
import { splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import { usePickerField } from "@/Components/FormField/hooks/usePickerField";
import type {
  TimeRangeFieldOwnProps,
  TimeRangeFieldProps,
} from "@/Components/TimeRangeField/timeRangeField.types";
import { derived, usePickerFieldProps } from "@/Utils";

const timeRangeFieldBridgeKeys = [
  "ampm",
  "fill",
  "value",
  "classes",
  "maxTime",
  "minTime",
  "overlay",
  "editable",
  "interval",
  "timeZone",
  "clearable",
  "showFooter",
  "customProps",
  "showSeconds",
  "defaultValue",
  "disableTimes",
] as const satisfies readonly (keyof TimeRangeFieldOwnProps)[];

function formatTimeRange(
  value: null | TimeRangeValue,
  adapter: ReturnType<typeof useDateAdapter>,
  timeZone?: string,
  ampm?: boolean,
  showSeconds?: boolean,
): string {
  if (isNil(value) || !isTimeRangeValue(value)) {
    return "";
  }

  return `${adapter.formatTime(value[0], timeZone, { ampm, showSeconds })} – ${adapter.formatTime(value[1], timeZone, { ampm, showSeconds })}`;
}

export function useTimeRangeField(props: TimeRangeFieldProps) {
  const adapter = useDateAdapter();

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

  const { footer: footerSlot, ...formFieldSlots } = slots ?? {};

  const { inheritedAttrs, componentProps } = splitComponentProps<
    TimeRangeFieldProps,
    typeof timeRangeFieldBridgeKeys
  >({
    bridgeKeys: timeRangeFieldBridgeKeys,
    props: propsForSplit as TimeRangeFieldProps,
  });

  const timeOnly = usePickerFieldProps({
    props: componentProps,
    componentName: "TimeRangeField",
    bridgeKeys: timeRangeFieldBridgeKeys,
  });

  const timeZone = derived((): string | undefined => {
    return timeOnly.timeZone;
  });

  const field = usePickerField<TimeRangeValue>({
    onOpen,
    onClear,
    onClose,
    onChange,
    defaultValue,
    inheritedAttrs,
    value: valueProp,
    endIcon: "clock",
    fill: timeOnly.fill,
    slots: formFieldSlots,
    disabled: props.disabled,
    readonly: props.readonly,
    classes: timeOnly.classes,
    overlay: timeOnly.overlay,
    editable: timeOnly.editable,
    clearable: timeOnly.clearable,
    componentName: "TimeRangeField",
    showFooter: timeOnly.showFooter,
    customProps: timeOnly.customProps,
    ownCustomProps: ["timeRangePicker"],
    hasValue: (value) => {
      return !isNil(value);
    },
    formValues: (value) => {
      return toTimeFormValues(adapter, value, {
        timeZone,
        showSeconds: timeOnly.showSeconds,
      });
    },
    displayText: (value) => {
      return formatTimeRange(
        value,
        adapter,
        timeZone,
        timeOnly.ampm,
        timeOnly.showSeconds,
      );
    },
  });

  const handlePickerChange = (next: null | TimeRangeValue) => {
    field.commitValue(next);

    if (field.showFooter) {
      onApply?.();

      return;
    }

    field.handleOpenChange(false);
  };

  const handlePickerCancel = () => {
    onCancel?.();
  };

  return {
    timeOnly,
    footerSlot,
    open: field.open,
    fill: field.fill,
    handlePickerChange,
    handlePickerCancel,
    hasValue: field.hasValue,
    overlay: timeOnly.overlay,
    formField: field.formField,
    inputBind: field.inputBind,
    clearable: field.clearable,
    clearBind: field.clearBind,
    clearValue: field.clearValue,
    modelValue: field.modelValue,
    showFooter: field.showFooter,
    containerRef: field.containerRef,
    clearIconSize: field.clearIconSize,
    showClearIcon: field.showClearIcon,
    pickerClassName: field.pickerClassName,
    handleOpenChange: field.handleOpenChange,
    overlayCustomProps: field.overlayCustomProps,
    timeRangePickerCustomProps: timeOnly.customProps?.timeRangePicker,
  };
}
