// ** External Imports
import { isNil } from "es-toolkit/compat";
import { computed, useAttrs, type Ref, type SetupContext } from "vue";

// ** Core Imports
import type { DateAdapter } from "@bridge-ui/core/Adapters";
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
  DateTimeRangeFieldEmits,
  DateTimeRangeFieldOwnProps,
} from "@/Components/DateTimeRangeField/dateTimeRangeField.types";
import { usePickerField } from "@/Components/FormField/composables/usePickerField";
import { usePickerFieldProps } from "@/Utils";
import { useBreakpoint } from "@/Utils/useBreakpoint";

const dateTimeRangeFieldBridgeKeys = [
  "ampm",
  "fill",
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
  adapter: DateAdapter,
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

/**
 * Composes FormField + Menu + DateTimeRangePicker for a datetime range input field.
 */
export function useDateTimeRangeField(
  props: DateTimeRangeFieldOwnProps,
  model: Ref<null | undefined | DateRangeValue>,
  emit: SetupContext<DateTimeRangeFieldEmits>["emit"],
) {
  const attrs = useAttrs();
  const adapter = useDateAdapter();
  const breakpoint = useBreakpoint();

  const split = computed(() => {
    return splitComponentProps<
      DateTimeRangeFieldOwnProps & Record<string, unknown>,
      typeof dateTimeRangeFieldBridgeKeys
    >({
      props: { ...attrs, ...props },
      bridgeKeys: dateTimeRangeFieldBridgeKeys,
    });
  });

  const dateTimeOnly = usePickerFieldProps({
    componentName: "DateTimeRangeField",
    props: () => split.value.componentProps,
    bridgeKeys: dateTimeRangeFieldBridgeKeys,
  });

  const timeZone = computed((): string | undefined => {
    return dateTimeOnly.value.timeZone;
  });

  const { commitValue, resolvedOverlay, ...field } =
    usePickerField<DateRangeValue>({
      model,
      endIcon: "calendar",
      onOpen: () => emit("open"),
      onClose: () => emit("close"),
      onClear: () => emit("clear"),
      componentName: "DateTimeRangeField",
      ownCustomProps: ["dateTimeRangePicker"],
      onChange: (value) => emit("change", value),
      inheritedAttrs: () => split.value.inheritedAttrs,
      hasValue: (value) => {
        return !isNil(value);
      },
      config: () => {
        return {
          ...dateTimeOnly.value,
          disabled: props.disabled,
          readonly: props.readonly,
        };
      },
      formValues: (value) => {
        return toDateTimeFormValues(adapter.value, value, {
          timeZone: timeZone.value,
          showSeconds: dateTimeOnly.value.showSeconds,
        });
      },
      displayText: (value) => {
        return formatDateTimeRange(
          value,
          adapter.value,
          timeZone.value,
          dateTimeOnly.value.ampm,
          dateTimeOnly.value.showSeconds,
        );
      },
    });

  const orientation = computed(() => {
    return resolveRangePickerOrientation(
      dateTimeOnly.value.orientation,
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

  const dateTimeRangePickerCustomProps = computed(() => {
    return dateTimeOnly.value.customProps?.dateTimeRangePicker;
  });

  return {
    ...field,
    orientation,
    dateTimeOnly,
    handlePickerChange,
    handlePickerCancel,
    dateTimeRangePickerCustomProps,
  };
}
