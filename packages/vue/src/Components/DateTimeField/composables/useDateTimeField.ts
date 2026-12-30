// ** External Imports
import { isNil } from "es-toolkit/compat";
import { computed, useAttrs, type Ref, type SetupContext } from "vue";

// ** Core Imports
import type { DateAdapter } from "@bridge-ui/core/Adapters";
import { toDateTimeFormValues } from "@bridge-ui/core/Domain";
import { splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import type {
  DateTimeFieldEmits,
  DateTimeFieldOwnProps,
} from "@/Components/DateTimeField/dateTimeField.types";
import { usePickerField } from "@/Components/FormField/composables/usePickerField";
import { usePickerFieldProps } from "@/Utils";

const dateTimeFieldBridgeKeys = [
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
  adapter: DateAdapter,
  timeZone?: string,
  ampm?: boolean,
  showSeconds?: boolean,
): string {
  if (isNil(value)) {
    return "";
  }

  return `${adapter.format(value, timeZone)} ${adapter.formatTime(value, timeZone, { ampm, showSeconds })}`.trim();
}

/**
 * Composes FormField + Menu + DateTimePicker for a date-time input field.
 */
export function useDateTimeField(
  props: DateTimeFieldOwnProps,
  model: Ref<Date | null | undefined>,
  emit: SetupContext<DateTimeFieldEmits>["emit"],
) {
  const attrs = useAttrs();
  const adapter = useDateAdapter();

  const split = computed(() => {
    return splitComponentProps<
      DateTimeFieldOwnProps & Record<string, unknown>,
      typeof dateTimeFieldBridgeKeys
    >({
      props: { ...attrs, ...props },
      bridgeKeys: dateTimeFieldBridgeKeys,
    });
  });

  const dateTimeOnly = usePickerFieldProps({
    componentName: "DateTimeField",
    bridgeKeys: dateTimeFieldBridgeKeys,
    props: () => split.value.componentProps,
  });

  const timeZone = computed((): string | undefined => {
    return dateTimeOnly.value.timeZone;
  });

  const { commitValue, ...field } = usePickerField<Date>({
    model,
    endIcon: "calendar",
    onOpen: () => emit("open"),
    onClose: () => emit("close"),
    onClear: () => emit("clear"),
    componentName: "DateTimeField",
    ownCustomProps: ["dateTimePicker"],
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
      return formatDateTimeValue(
        value,
        adapter.value,
        timeZone.value,
        dateTimeOnly.value.ampm,
        dateTimeOnly.value.showSeconds,
      );
    },
  });

  function handlePickerChange(next: Date | null) {
    commitValue(next);

    if (field.showFooter.value) {
      emit("apply");

      return;
    }

    field.handleOpenChange(false);
  }

  function handlePickerCancel() {
    emit("cancel");
  }

  const dateTimePickerCustomProps = computed(() => {
    return dateTimeOnly.value.customProps?.dateTimePicker;
  });

  return {
    ...field,
    dateTimeOnly,
    handlePickerChange,
    handlePickerCancel,
    dateTimePickerCustomProps,
  };
}
