// ** External Imports
import { isNil } from "es-toolkit/compat";
import { computed, useAttrs, type Ref, type SetupContext } from "vue";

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
  DateRangeFieldEmits,
  DateRangeFieldOwnProps,
} from "@/Components/DateRangeField/dateRangeField.types";
import { usePickerField } from "@/Components/FormField/composables/usePickerField";
import { usePickerFieldProps } from "@/Utils";
import { useBreakpoint } from "@/Utils/useBreakpoint";

const dateRangeFieldBridgeKeys = [
  "fill",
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

export function useDateRangeField(
  props: DateRangeFieldOwnProps,
  model: Ref<null | undefined | DateRangeValue>,
  emit: SetupContext<DateRangeFieldEmits>["emit"],
) {
  const attrs = useAttrs();
  const adapter = useDateAdapter();
  const breakpoint = useBreakpoint();

  const split = computed(() => {
    return splitComponentProps<
      DateRangeFieldOwnProps & Record<string, unknown>,
      typeof dateRangeFieldBridgeKeys
    >({
      props: { ...attrs, ...props },
      bridgeKeys: dateRangeFieldBridgeKeys,
    });
  });

  const dateOnly = usePickerFieldProps({
    componentName: "DateRangeField",
    bridgeKeys: dateRangeFieldBridgeKeys,
    props: () => split.value.componentProps,
  });

  const timeZone = computed((): string | undefined => {
    return dateOnly.value.timeZone;
  });

  const { commitValue, resolvedOverlay, ...field } =
    usePickerField<DateRangeValue>({
      model,
      endIcon: "calendar",
      onOpen: () => emit("open"),
      onClose: () => emit("close"),
      onClear: () => emit("clear"),
      componentName: "DateRangeField",
      ownCustomProps: ["dateRangePicker"],
      onChange: (value) => emit("change", value),
      inheritedAttrs: () => split.value.inheritedAttrs,
      hasValue: (value) => {
        return !isNil(value);
      },
      config: () => {
        return {
          ...dateOnly.value,
          disabled: props.disabled,
          readonly: props.readonly,
        };
      },
      formValues: (value) => {
        return toDateFormValues(adapter.value, value, {
          timeZone: timeZone.value,
          granularity: dateOnly.value.granularity ?? "day",
        });
      },
      displayText: (value) => {
        return formatDatePickerModel(
          value,
          adapter.value,
          timeZone.value,
          dateOnly.value.granularity ?? "day",
        );
      },
    });

  const orientation = computed(() => {
    return resolveRangePickerOrientation(
      dateOnly.value.orientation,
      resolvedOverlay.value,
      breakpoint.mobile,
    );
  });

  function handlePickerChange(next: null | DateRangeValue) {
    commitValue(next);

    if (field.showFooter.value) {
      emit("apply");
    }
  }

  function handlePickerCancel() {
    emit("cancel");
  }

  const dateRangePickerCustomProps = computed(() => {
    return dateOnly.value.customProps?.dateRangePicker;
  });

  return {
    ...field,
    dateOnly,
    orientation,
    handlePickerChange,
    handlePickerCancel,
    dateRangePickerCustomProps,
  };
}
