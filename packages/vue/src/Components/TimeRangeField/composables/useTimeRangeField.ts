// ** External Imports
import { isNil } from "es-toolkit/compat";
import { computed, useAttrs, type Ref, type SetupContext } from "vue";

// ** Core Imports
import type { DateAdapter } from "@bridge-ui/core/Adapters";
import {
  isTimeRangeValue,
  toTimeFormValues,
  type TimeRangeValue,
} from "@bridge-ui/core/Domain";
import { splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import { usePickerField } from "@/Components/FormField/composables/usePickerField";
import type {
  TimeRangeFieldEmits,
  TimeRangeFieldOwnProps,
} from "@/Components/TimeRangeField/timeRangeField.types";
import { usePickerFieldProps } from "@/Utils";

const timeRangeFieldBridgeKeys = [
  "ampm",
  "fill",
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
  adapter: DateAdapter,
  timeZone?: string,
  ampm?: boolean,
  showSeconds?: boolean,
): string {
  if (isNil(value) || !isTimeRangeValue(value)) {
    return "";
  }

  return `${adapter.formatTime(value[0], timeZone, { ampm, showSeconds })} – ${adapter.formatTime(value[1], timeZone, { ampm, showSeconds })}`;
}

/**
 * Composes FormField + Menu + TimeRangePicker for a time range input field.
 */
export function useTimeRangeField(
  props: TimeRangeFieldOwnProps,
  model: Ref<null | undefined | TimeRangeValue>,
  emit: SetupContext<TimeRangeFieldEmits>["emit"],
) {
  const attrs = useAttrs();
  const adapter = useDateAdapter();

  const split = computed(() => {
    return splitComponentProps<
      TimeRangeFieldOwnProps & Record<string, unknown>,
      typeof timeRangeFieldBridgeKeys
    >({
      props: { ...attrs, ...props },
      bridgeKeys: timeRangeFieldBridgeKeys,
    });
  });

  const timeOnly = usePickerFieldProps({
    componentName: "TimeRangeField",
    bridgeKeys: timeRangeFieldBridgeKeys,
    props: () => split.value.componentProps,
  });

  const timeZone = computed((): string | undefined => {
    return timeOnly.value.timeZone;
  });

  const { commitValue, ...field } = usePickerField<TimeRangeValue>({
    model,
    endIcon: "clock",
    onOpen: () => emit("open"),
    onClose: () => emit("close"),
    onClear: () => emit("clear"),
    componentName: "TimeRangeField",
    ownCustomProps: ["timeRangePicker"],
    onChange: (value) => emit("change", value),
    inheritedAttrs: () => split.value.inheritedAttrs,
    hasValue: (value) => {
      return !isNil(value);
    },
    config: () => {
      return {
        ...timeOnly.value,
        disabled: props.disabled,
        readonly: props.readonly,
      };
    },
    formValues: (value) => {
      return toTimeFormValues(adapter.value, value, {
        timeZone: timeZone.value,
        showSeconds: timeOnly.value.showSeconds,
      });
    },
    displayText: (value) => {
      return formatTimeRange(
        value,
        adapter.value,
        timeZone.value,
        timeOnly.value.ampm,
        timeOnly.value.showSeconds,
      );
    },
  });

  function handlePickerChange(next: null | TimeRangeValue) {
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

  const timeRangePickerCustomProps = computed(() => {
    return timeOnly.value.customProps?.timeRangePicker;
  });

  return {
    ...field,
    timeOnly,
    handlePickerChange,
    handlePickerCancel,
    timeRangePickerCustomProps,
  };
}
