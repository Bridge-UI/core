// ** External Imports
import { get, isNil, omit } from "es-toolkit/compat";
import {
  computed,
  ref,
  useAttrs,
  useSlots,
  type Ref,
  type SetupContext,
} from "vue";

// ** Core Imports
import type { DateAdapter } from "@bridge-ui/core/Adapters";
import {
  isTimeRangeValue,
  resolveFieldOverlay,
  resolveFieldPickerClassName,
  toTimeFormValues,
  type TimeRangeValue,
} from "@bridge-ui/core/Domain";
import { listboxColorProps } from "@bridge-ui/core/Tokens";
import { cn, splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import {
  formFieldBridgeKeys,
  useFormField,
} from "@/Components/FormField/composables/useFormField";
import type { FormFieldOwnProps } from "@/Components/FormField/formField.types";
import type {
  TimeRangeFieldCustomProps,
  TimeRangeFieldEmits,
  TimeRangeFieldOwnProps,
} from "@/Components/TimeRangeField/timeRangeField.types";
import {
  callListener,
  hasNamedSlot,
  mergePartBind,
  resolveFieldAdornmentIconSize,
  useFieldShowFooter,
  usePickerFill,
} from "@/Utils";
import { useBreakpoint } from "@/Utils/useBreakpoint";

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
  const slots = useSlots();
  const adapter = useDateAdapter();
  const breakpoint = useBreakpoint();

  const open = ref(false);
  const containerRef = ref<null | HTMLElement>(null);

  const split = computed(() => {
    return splitComponentProps<
      TimeRangeFieldOwnProps & Record<string, unknown>,
      typeof timeRangeFieldBridgeKeys
    >({
      props: { ...attrs, ...props },
      bridgeKeys: timeRangeFieldBridgeKeys,
    });
  });

  const timeOnly = computed(() => {
    return split.value.componentProps;
  });

  const timeZone = computed((): string | undefined => {
    return timeOnly.value.timeZone;
  });

  const modelValue = computed(() => {
    return model.value ?? null;
  });

  const clearable = computed(() => {
    return timeOnly.value.clearable === true;
  });

  const hasValue = computed(() => {
    return !isNil(modelValue.value);
  });

  const handleContainerRef = (element: null | Element) => {
    containerRef.value = element instanceof HTMLElement ? element : null;
  };

  function handleOpenChange(next: boolean) {
    if (next && (props.disabled || props.readonly)) {
      return;
    }

    if (open.value === next) {
      return;
    }

    open.value = next;

    if (next) {
      emit("open");
    } else {
      emit("close");
    }
  }

  const inherited = computed(() => {
    return omit(split.value.inheritedAttrs, ["class"]);
  });

  const formFieldInput = computed((): Omit<FormFieldOwnProps, "field"> => {
    const formFieldCustom = splitComponentProps<
      Omit<FormFieldOwnProps, "field">,
      typeof formFieldBridgeKeys
    >({
      bridgeKeys: formFieldBridgeKeys,
      props: inherited.value as Omit<FormFieldOwnProps, "field">,
    }).componentProps;

    const endIcon =
      formFieldCustom.endIcon ??
      (hasNamedSlot(slots, "end") ? undefined : "clock");

    const {
      menu: _menu,
      clearIcon: _clearIcon,
      timeRangePicker: _timeRangePicker,
      ...formFieldOnlyCustom
    } = (timeOnly.value.customProps ?? {}) as TimeRangeFieldCustomProps;

    return {
      ...attrs,
      ...formFieldCustom,
      endIcon,
      classes: timeOnly.value.classes,
      customProps: {
        ...formFieldOnlyCustom,
        container: mergePartBind(
          formFieldOnlyCustom.container,
          {},
          {
            ref: handleContainerRef,
            class: cn({
              "cursor-pointer": !props.disabled && !props.readonly,
            }),
            onClick: (event: MouseEvent) => {
              if (props.disabled || props.readonly) {
                return;
              }

              if ((event.target as HTMLElement).closest("[data-field-clear]")) {
                return;
              }

              handleOpenChange(true);
            },
          },
        ),
      },
    };
  });

  const formField = useFormField(
    () => formFieldInput.value,
    {
      size: "md",
      rounded: "md",
      color: "primary",
      variant: "outline",
      showErrorIcon: true,
    },
    {
      componentName: "TimeRangeField",
      formValues: () => {
        return toTimeFormValues(adapter.value, modelValue.value, {
          timeZone: timeZone.value,
          showSeconds: timeOnly.value.showSeconds,
        });
      },
    },
  );

  const showClearIcon = computed(() => {
    return (
      hasValue.value &&
      clearable.value &&
      !props.readonly &&
      !formField.isDisabled.value
    );
  });

  const displayText = computed(() => {
    return formatTimeRange(
      modelValue.value,
      adapter.value,
      timeZone.value,
      timeOnly.value.ampm,
      timeOnly.value.showSeconds,
    );
  });

  function commitValue(next: null | TimeRangeValue) {
    model.value = next;
    emit("change", next);
  }

  const showFooter = useFieldShowFooter({
    chrome: "FormField",
    componentName: "TimeRangeField",
    showFooter: () => timeOnly.value.showFooter,
    overlay: () =>
      resolveFieldOverlay(timeOnly.value.overlay, breakpoint.mobile),
  });

  function handlePickerChange(next: null | TimeRangeValue) {
    commitValue(next);

    if (showFooter.value) {
      emit("apply");

      return;
    }

    handleOpenChange(false);
  }

  function handlePickerCancel() {
    emit("cancel");
  }

  function clearValue(event?: Event) {
    event?.preventDefault();
    event?.stopPropagation();

    if (props.disabled || props.readonly) {
      return;
    }

    commitValue(null);
    emit("clear");
    handleOpenChange(false);
  }

  function handleClearPointer(event: MouseEvent) {
    event.preventDefault();
  }

  const inputBind = computed(() => {
    return mergePartBind(
      {
        value: displayText.value,
        readonly: timeOnly.value.editable
          ? formField.inputBind.value.readonly
          : true,
        onFocus: (event: FocusEvent) => {
          callListener(formField.inputBind.value.onFocus, event);
          handleOpenChange(true);
        },
        onKeydown: (event: KeyboardEvent) => {
          callListener(formField.inputBind.value.onKeydown, event);

          if (event.key === "Escape") {
            // Closing the picker handles the key: an overlay this field sits
            // in (Popover, Menu, Modal) must not close with it.
            if (open.value) {
              event.preventDefault();
            }

            handleOpenChange(false);
          }
        },
      },
      undefined,
      formField.inputBind.value,
    );
  });

  const overlay = computed(() => {
    return timeOnly.value.overlay;
  });

  const overlayCustomProps = computed(() => {
    return {
      modal: timeOnly.value.customProps?.modal,
      drawer: timeOnly.value.customProps?.drawer,
      menu: {
        anchorEl: containerRef.value,
        placement: "bottom-start" as const,
        ...timeOnly.value.customProps?.menu,
      },
    };
  });

  const timeRangePickerCustomProps = computed(() => {
    return timeOnly.value.customProps?.timeRangePicker;
  });

  const resolvedOverlay = computed(() => {
    return resolveFieldOverlay(timeOnly.value.overlay, breakpoint.mobile);
  });

  const fill = usePickerFill({
    chrome: "FormField",
    overlay: resolvedOverlay,
    componentName: "TimeRangeField",
    fill: () => timeOnly.value.fill,
  });

  const pickerClass = computed(() => {
    return resolveFieldPickerClassName(fill.value, resolvedOverlay.value);
  });

  const clearIconSize = computed(() => {
    return resolveFieldAdornmentIconSize(formField.merged.value.size);
  });

  const clearTone = computed(() => {
    return (
      get(listboxColorProps, [
        formField.merged.value.color ?? "primary",
        "clear",
      ]) ??
      "text-dark-400 hover:text-dark-600 dark:text-dark-500 dark:hover:text-dark-300"
    );
  });

  const clearBind = computed(() => {
    return mergePartBind(
      {},
      {},
      {
        tabindex: 0,
        role: "button",
        "data-field-clear": true,
        onMousedown: handleClearPointer,
        class: cn({
          "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors duration-150": true,
          [clearTone.value]: true,
          [timeOnly.value.classes?.clear ?? ""]: true,
        }),
      },
    );
  });

  return {
    open,
    fill,
    overlay,
    hasValue,
    timeOnly,
    formField,
    inputBind,
    clearable,
    clearBind,
    clearValue,
    modelValue,
    showFooter,
    pickerClass,
    containerRef,
    clearIconSize,
    showClearIcon,
    handleOpenChange,
    handlePickerChange,
    handlePickerCancel,
    overlayCustomProps,
    timeRangePickerCustomProps,
  };
}
