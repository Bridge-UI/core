// ** External Imports
import { isArray, isNil } from "es-toolkit/compat";
import { computed, useAttrs, type Ref, type SetupContext } from "vue";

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
  DateFieldEmits,
  DateFieldOwnProps,
} from "@/Components/DateField/dateField.types";
import { usePickerField } from "@/Components/FormField/composables/usePickerField";
import { usePickerFieldProps } from "@/Utils";

const dateFieldBridgeKeys = [
  "fill",
  "range",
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

export function useDateField(
  props: DateFieldOwnProps,
  model: Ref<null | undefined | DatePickerModel>,
  emit: SetupContext<DateFieldEmits>["emit"],
) {
  const attrs = useAttrs();
  const adapter = useDateAdapter();

  const split = computed(() => {
    return splitComponentProps<
      DateFieldOwnProps & Record<string, unknown>,
      typeof dateFieldBridgeKeys
    >({
      props: { ...attrs, ...props },
      bridgeKeys: dateFieldBridgeKeys,
    });
  });

  const dateOnly = usePickerFieldProps({
    componentName: "DateField",
    bridgeKeys: dateFieldBridgeKeys,
    props: () => split.value.componentProps,
  });

  const timeZone = computed((): string | undefined => {
    return dateOnly.value.timeZone;
  });

  const mode = computed(() => {
    return resolveDatePickerMode({
      range: dateOnly.value.range,
      multiple: dateOnly.value.multiple,
    });
  });

  const { commitValue, ...field } = usePickerField<
    Exclude<DatePickerModel, null>
  >({
    model,
    endIcon: "calendar",
    componentName: "DateField",
    onOpen: () => emit("open"),
    onClose: () => emit("close"),
    onClear: () => emit("clear"),
    ownCustomProps: ["datePicker"],
    onChange: (value) => emit("change", value),
    inheritedAttrs: () => split.value.inheritedAttrs,
    hasValue: (value) => {
      return hasDateFieldValue(value);
    },
    config: () => {
      return {
        ...dateOnly.value,
        disabled: props.disabled,
        readonly: props.readonly,
      };
    },
    displayText: (value) => {
      return formatDatePickerModel(
        value,
        adapter.value,
        timeZone.value,
        dateOnly.value.granularity ?? "day",
      );
    },
    formValues: (value) => {
      return toDateFormValues(adapter.value, value, {
        timeZone: timeZone.value,
        granularity: dateOnly.value.granularity ?? "day",
      });
    },
  });

  function handlePickerChange(next: null | Exclude<DatePickerModel, null>) {
    commitValue(next);

    if (field.showFooter.value) {
      emit("apply");

      return;
    }

    if (mode.value === "single") {
      field.handleOpenChange(false);
    }
  }

  function handlePickerCancel() {
    emit("cancel");
  }

  const datePickerCustomProps = computed(() => {
    return dateOnly.value.customProps?.datePicker;
  });

  return {
    ...field,
    mode,
    dateOnly,
    handlePickerChange,
    handlePickerCancel,
    datePickerCustomProps,
  };
}
