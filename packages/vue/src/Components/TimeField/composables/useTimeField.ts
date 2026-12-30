// ** External Imports
import { isNil } from "es-toolkit/compat";
import { computed, useAttrs, type Ref, type SetupContext } from "vue";

// ** Core Imports
import type { DateAdapter } from "@bridge-ui/core/Adapters";
import { toTimeFormValues, type TimeValue } from "@bridge-ui/core/Domain";
import { cn, splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import { usePickerField } from "@/Components/FormField/composables/usePickerField";
import type {
  TimeFieldEmits,
  TimeFieldOwnProps,
} from "@/Components/TimeField/timeField.types";
import { usePickerFieldProps } from "@/Utils";

const timeFieldBridgeKeys = [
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
] as const satisfies readonly (keyof TimeFieldOwnProps)[];

function formatTimeValue(
  value: null | TimeValue,
  adapter: DateAdapter,
  timeZone?: string,
  ampm?: boolean,
  showSeconds?: boolean,
): string {
  if (isNil(value)) {
    return "";
  }

  return adapter.formatTime(value, timeZone, { ampm, showSeconds });
}

/**
 * Composes FormField + Menu + TimePicker for a time input field.
 */
export function useTimeField(
  props: TimeFieldOwnProps,
  model: Ref<null | TimeValue | undefined>,
  emit: SetupContext<TimeFieldEmits>["emit"],
) {
  const attrs = useAttrs();
  const adapter = useDateAdapter();

  const split = computed(() => {
    return splitComponentProps<
      TimeFieldOwnProps & Record<string, unknown>,
      typeof timeFieldBridgeKeys
    >({
      props: { ...attrs, ...props },
      bridgeKeys: timeFieldBridgeKeys,
    });
  });

  const timeOnly = usePickerFieldProps({
    componentName: "TimeField",
    bridgeKeys: timeFieldBridgeKeys,
    props: () => split.value.componentProps,
  });

  const timeZone = computed((): string | undefined => {
    return timeOnly.value.timeZone;
  });

  const { commitValue, ...field } = usePickerField<TimeValue>({
    model,
    endIcon: "clock",
    componentName: "TimeField",
    onOpen: () => emit("open"),
    onClose: () => emit("close"),
    onClear: () => emit("clear"),
    ownCustomProps: ["timePicker"],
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
      return formatTimeValue(
        value,
        adapter.value,
        timeZone.value,
        timeOnly.value.ampm,
        timeOnly.value.showSeconds,
      );
    },
  });

  const overlayCustomProps = computed(() => {
    const { menu } = field.overlayCustomProps.value;

    // Menu defaults to `min-w-32`; TimePanel is often slightly narrower (~124px).
    return {
      ...field.overlayCustomProps.value,
      menu: {
        ...menu,
        classes: {
          ...menu.classes,
          content: cn("min-w-0", menu.classes?.content),
        },
      },
    };
  });

  function handlePickerChange(next: null | TimeValue) {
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

  const timePickerCustomProps = computed(() => {
    return timeOnly.value.customProps?.timePicker;
  });

  return {
    ...field,
    timeOnly,
    handlePickerChange,
    handlePickerCancel,
    overlayCustomProps,
    timePickerCustomProps,
  };
}
