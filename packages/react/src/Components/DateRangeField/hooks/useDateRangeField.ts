// ** External Imports
import { isNil } from "es-toolkit/compat";

// ** Core Imports
import {
  formatDatePickerModel,
  resolveRangePickerOrientation,
  toDateFormValues,
  type DateRangeValue,
} from "@bridge-ui/core/Domain";
import { splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import type {
  DateRangeFieldOwnProps,
  DateRangeFieldProps,
} from "@/Components/DateRangeField/dateRangeField.types";
import { usePickerField } from "@/Components/FormField/hooks/usePickerField";
import { derived, useBreakpoint, usePickerFieldProps } from "@/Utils";

const dateRangeFieldBridgeKeys = [
  "fill",
  "value",
  "classes",
  "maxDate",
  "minDate",
  "overlay",
  "editable",
  "timeZone",
  "clearable",
  "hideYears",
  "hideMonths",
  "showFooter",
  "customProps",
  "defaultView",
  "granularity",
  "orientation",
  "startOfWeek",
  "defaultValue",
  "disableDates",
  "disableYears",
  "hideWeekdays",
  "disableMonths",
  "hideOutsideDays",
] as const satisfies readonly (keyof DateRangeFieldOwnProps)[];

export function useDateRangeField(props: DateRangeFieldProps) {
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
    DateRangeFieldProps,
    typeof dateRangeFieldBridgeKeys
  >({
    bridgeKeys: dateRangeFieldBridgeKeys,
    props: propsForSplit as DateRangeFieldProps,
  });

  const dateOnly = usePickerFieldProps({
    props: componentProps,
    componentName: "DateRangeField",
    bridgeKeys: dateRangeFieldBridgeKeys,
  });

  const timeZone = derived((): string | undefined => {
    return dateOnly.timeZone;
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
    fill: dateOnly.fill,
    slots: formFieldSlots,
    disabled: props.disabled,
    readonly: props.readonly,
    classes: dateOnly.classes,
    overlay: dateOnly.overlay,
    editable: dateOnly.editable,
    clearable: dateOnly.clearable,
    componentName: "DateRangeField",
    showFooter: dateOnly.showFooter,
    customProps: dateOnly.customProps,
    ownCustomProps: ["dateRangePicker"],
    hasValue: (value) => {
      return !isNil(value);
    },
    formValues: (value) => {
      return toDateFormValues(adapter, value, {
        timeZone,
        granularity: dateOnly.granularity ?? "day",
      });
    },
    displayText: (value) => {
      return formatDatePickerModel(
        value,
        adapter,
        timeZone,
        dateOnly.granularity ?? "day",
      );
    },
  });

  const orientation = derived(() => {
    return resolveRangePickerOrientation(
      dateOnly.orientation,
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
    dateOnly,
    footerSlot,
    orientation,
    open: field.open,
    fill: field.fill,
    handlePickerChange,
    handlePickerCancel,
    hasValue: field.hasValue,
    overlay: dateOnly.overlay,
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
    dateRangePickerCustomProps: dateOnly.customProps?.dateRangePicker,
  };
}
