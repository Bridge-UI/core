// ** External Imports
import { isNil } from "es-toolkit/compat";

// ** Core Imports
import { toDateTimeFormValues } from "@bridge-ui/core/Domain";
import { splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import type {
  DateTimeFieldOwnProps,
  DateTimeFieldProps,
} from "@/Components/DateTimeField/dateTimeField.types";
import { usePickerField } from "@/Components/FormField/hooks/usePickerField";
import { derived, usePickerFieldProps } from "@/Utils";

const dateTimeFieldBridgeKeys = [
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
  "defaultView",
  "showSeconds",
  "startOfWeek",
  "defaultValue",
  "disableDates",
  "disableTimes",
  "disableYears",
  "hideWeekdays",
  "disableMonths",
  "hideOutsideDays",
] as const satisfies readonly (keyof DateTimeFieldOwnProps)[];

function formatDateTimeValue(
  value: Date | null,
  adapter: ReturnType<typeof useDateAdapter>,
  timeZone?: string,
  ampm?: boolean,
  showSeconds?: boolean,
): string {
  if (isNil(value)) {
    return "";
  }

  return `${adapter.format(value, timeZone)} ${adapter.formatTime(value, timeZone, { ampm, showSeconds })}`.trim();
}

export function useDateTimeField(props: DateTimeFieldProps) {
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

  const { day: daySlot, footer: footerSlot, ...formFieldSlots } = slots ?? {};

  const { inheritedAttrs, componentProps } = splitComponentProps<
    DateTimeFieldProps,
    typeof dateTimeFieldBridgeKeys
  >({
    bridgeKeys: dateTimeFieldBridgeKeys,
    props: propsForSplit as DateTimeFieldProps,
  });

  const dateTimeOnly = usePickerFieldProps({
    props: componentProps,
    componentName: "DateTimeField",
    bridgeKeys: dateTimeFieldBridgeKeys,
  });

  const timeZone = derived((): string | undefined => {
    return dateTimeOnly.timeZone;
  });

  const field = usePickerField<Date>({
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
    componentName: "DateTimeField",
    editable: dateTimeOnly.editable,
    clearable: dateTimeOnly.clearable,
    ownCustomProps: ["dateTimePicker"],
    showFooter: dateTimeOnly.showFooter,
    customProps: dateTimeOnly.customProps,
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
      return formatDateTimeValue(
        value,
        adapter,
        timeZone,
        dateTimeOnly.ampm,
        dateTimeOnly.showSeconds,
      );
    },
  });

  const handlePickerChange = (next: Date | null) => {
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
    daySlot,
    footerSlot,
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
    dateTimePickerCustomProps: dateTimeOnly.customProps?.dateTimePicker,
  };
}
