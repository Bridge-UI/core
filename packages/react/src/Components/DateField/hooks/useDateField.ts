// ** External Imports
import { isArray, isNil } from "es-toolkit/compat";

// ** Core Imports
import {
  formatDatePickerModel,
  resolveDatePickerMode,
  toDateFormValues,
  type DatePickerModel,
} from "@bridge-ui/core/Domain";
import { splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import type {
  DateFieldOwnProps,
  DateFieldProps,
} from "@/Components/DateField/dateField.types";
import { usePickerField } from "@/Components/FormField/hooks/usePickerField";
import { derived, usePickerFieldProps } from "@/Utils";

const dateFieldBridgeKeys = [
  "fill",
  "range",
  "value",
  "classes",
  "maxDate",
  "minDate",
  "overlay",
  "editable",
  "multiple",
  "timeZone",
  "clearable",
  "hideYears",
  "hideMonths",
  "showFooter",
  "customProps",
  "defaultView",
  "granularity",
  "startOfWeek",
  "defaultValue",
  "disableDates",
  "disableYears",
  "hideWeekdays",
  "disableMonths",
  "hideOutsideDays",
] as const satisfies readonly (keyof DateFieldOwnProps)[];

function hasDateFieldValue(value: DatePickerModel): boolean {
  if (isNil(value)) {
    return false;
  }

  if (isArray(value)) {
    return value.length > 0;
  }

  return true;
}

export function useDateField(props: DateFieldProps) {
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
    DateFieldProps,
    typeof dateFieldBridgeKeys
  >({
    bridgeKeys: dateFieldBridgeKeys,
    props: propsForSplit as DateFieldProps,
  });

  const dateOnly = usePickerFieldProps({
    props: componentProps,
    componentName: "DateField",
    bridgeKeys: dateFieldBridgeKeys,
  });

  const timeZone = derived((): string | undefined => {
    return dateOnly.timeZone;
  });

  const granularity = derived(() => {
    return dateOnly.granularity ?? "day";
  });

  const mode = derived(() => {
    return resolveDatePickerMode({
      range: dateOnly.range,
      multiple: dateOnly.multiple,
    });
  });

  const field = usePickerField<Exclude<DatePickerModel, null>>({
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
    componentName: "DateField",
    editable: dateOnly.editable,
    hasValue: hasDateFieldValue,
    clearable: dateOnly.clearable,
    ownCustomProps: ["datePicker"],
    showFooter: dateOnly.showFooter,
    customProps: dateOnly.customProps,
    formValues: (value) => {
      return toDateFormValues(adapter, value, { timeZone, granularity });
    },
    displayText: (value) => {
      return formatDatePickerModel(value, adapter, timeZone, granularity);
    },
  });

  const handlePickerChange = (next: DatePickerModel) => {
    field.commitValue(next);

    if (field.showFooter) {
      onApply?.();

      return;
    }

    if (mode === "single") {
      field.handleOpenChange(false);
    }
  };

  const handlePickerCancel = () => {
    onCancel?.();
  };

  return {
    mode,
    daySlot,
    dateOnly,
    footerSlot,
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
    datePickerCustomProps: dateOnly.customProps?.datePicker,
  };
}
