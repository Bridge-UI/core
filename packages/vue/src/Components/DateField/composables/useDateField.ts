// ** External Imports
import { get, isArray, isNil, omit } from "es-toolkit/compat";
import {
  computed,
  ref,
  useAttrs,
  useSlots,
  type Ref,
  type SetupContext,
} from "vue";

// ** Core Imports
import {
  formatDatePickerModel,
  resolveDatePickerMode,
  resolveFieldOverlay,
  resolveFieldPickerClassName,
  toDateFormValues,
  type DatePickerModel,
} from "@bridge-ui/core/Domain";
import { listboxColorProps } from "@bridge-ui/core/Tokens";
import { cn, splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import type {
  DateFieldCustomProps,
  DateFieldEmits,
  DateFieldOwnProps,
} from "@/Components/DateField/dateField.types";
import {
  formFieldBridgeKeys,
  useFormField,
} from "@/Components/FormField/composables/useFormField";
import type { FormFieldOwnProps } from "@/Components/FormField/formField.types";
import {
  callListener,
  hasNamedSlot,
  mergePartBind,
  resolveFieldAdornmentIconSize,
  useFieldShowFooter,
  usePickerFill,
} from "@/Utils";
import { useBreakpoint } from "@/Utils/useBreakpoint";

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
  const slots = useSlots();
  const adapter = useDateAdapter();
  const breakpoint = useBreakpoint();

  const open = ref(false);
  const containerRef = ref<null | HTMLElement>(null);

  const split = computed(() => {
    return splitComponentProps<
      DateFieldOwnProps & Record<string, unknown>,
      typeof dateFieldBridgeKeys
    >({
      props: { ...attrs, ...props },
      bridgeKeys: dateFieldBridgeKeys,
    });
  });

  const dateOnly = computed(() => {
    return split.value.componentProps;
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

  const resolvedOverlay = computed(() => {
    return resolveFieldOverlay(dateOnly.value.overlay, breakpoint.mobile);
  });

  const showFooter = useFieldShowFooter({
    chrome: "FormField",
    overlay: resolvedOverlay,
    componentName: "DateField",
    showFooter: () => dateOnly.value.showFooter,
  });

  const modelValue = computed(() => {
    return model.value ?? null;
  });

  const clearable = computed(() => {
    return dateOnly.value.clearable === true;
  });

  const hasValue = computed(() => {
    return hasDateFieldValue(modelValue.value);
  });

  const fill = usePickerFill({
    chrome: "FormField",
    overlay: resolvedOverlay,
    componentName: "DateField",
    fill: () => dateOnly.value.fill,
  });

  const pickerClass = computed(() => {
    return resolveFieldPickerClassName(fill.value, resolvedOverlay.value);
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
      (hasNamedSlot(slots, "end") ? undefined : "calendar");

    const {
      menu: _menu,
      clearIcon: _clearIcon,
      datePicker: _datePicker,
      ...formFieldOnlyCustom
    } = (dateOnly.value.customProps ?? {}) as DateFieldCustomProps;

    return {
      ...attrs,
      ...formFieldCustom,
      endIcon,
      classes: dateOnly.value.classes,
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
      componentName: "DateField",
      formValues: () => {
        return toDateFormValues(adapter.value, modelValue.value, {
          timeZone: timeZone.value,
          granularity: dateOnly.value.granularity ?? "day",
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
    return formatDatePickerModel(
      modelValue.value,
      adapter.value,
      timeZone.value,
      dateOnly.value.granularity ?? "day",
    );
  });

  function commitValue(next: DatePickerModel) {
    model.value = next;
    emit("change", next);
  }

  function handlePickerChange(next: DatePickerModel) {
    commitValue(next);

    if (showFooter.value) {
      emit("apply");

      return;
    }

    if (mode.value === "single") {
      handleOpenChange(false);
    }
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
        readonly: dateOnly.value.editable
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
    return dateOnly.value.overlay;
  });

  const overlayCustomProps = computed(() => {
    return {
      modal: dateOnly.value.customProps?.modal,
      drawer: dateOnly.value.customProps?.drawer,
      menu: {
        anchorEl: containerRef.value,
        placement: "bottom-start" as const,
        ...dateOnly.value.customProps?.menu,
      },
    };
  });

  const datePickerCustomProps = computed(() => {
    return dateOnly.value.customProps?.datePicker;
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
          [dateOnly.value.classes?.clear ?? ""]: true,
        }),
      },
    );
  });

  return {
    open,
    mode,
    fill,
    overlay,
    hasValue,
    dateOnly,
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
    datePickerCustomProps,
  };
}
