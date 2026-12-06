// ** External Imports
import { get, isNil, omit } from "es-toolkit/compat";
import type { ChangeEvent, FocusEvent, KeyboardEvent, MouseEvent } from "react";
import { useCallback, useRef, useState } from "react";

// ** Core Imports
import {
  formatDatePickerModel,
  resolveFieldOverlay,
  resolveFieldPickerClassName,
  resolveRangePickerOrientation,
  toDateFormValues,
  type DateRangeValue,
} from "@bridge-ui/core/Domain";
import { listboxColorProps } from "@bridge-ui/core/Tokens";
import { cn, splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import type {
  DateRangeFieldCustomProps,
  DateRangeFieldOwnProps,
  DateRangeFieldProps,
} from "@/Components/DateRangeField/dateRangeField.types";
import type { FormFieldOwnProps } from "@/Components/FormField/formField.types";
import {
  formFieldBridgeKeys,
  useFormField,
} from "@/Components/FormField/hooks/useFormField";
import {
  derived,
  mergePartBind,
  resolveFieldAdornmentIconSize,
  useFieldShowFooter,
  usePickerFill,
} from "@/Utils";
import { useBreakpoint } from "@/Utils/useBreakpoint";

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
  const containerRef = useRef<null | HTMLElement>(null);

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

  const openRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [uncontrolledValue, setUncontrolledValue] =
    useState<null | DateRangeValue>(() => {
      return defaultValue ?? null;
    });

  const { inheritedAttrs, componentProps: dateOnly } = splitComponentProps<
    DateRangeFieldProps,
    typeof dateRangeFieldBridgeKeys
  >({
    bridgeKeys: dateRangeFieldBridgeKeys,
    props: propsForSplit as DateRangeFieldProps,
  });

  const isControlled = derived(() => {
    return valueProp !== undefined;
  });

  const modelValue = derived((): null | DateRangeValue => {
    if (isControlled) {
      return valueProp ?? null;
    }

    return uncontrolledValue;
  });

  const timeZone = derived((): string | undefined => {
    return dateOnly.timeZone;
  });

  const clearable = derived(() => {
    return dateOnly.clearable === true;
  });

  const hasValue = derived(() => {
    return !isNil(modelValue);
  });

  const handleContainerRef = useCallback((element: null | HTMLElement) => {
    containerRef.current = element;
  }, []);

  const locked = derived(() => {
    return Boolean(props.disabled || props.readonly);
  });

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next && locked) {
        return;
      }

      if (openRef.current === next) {
        return;
      }

      openRef.current = next;
      setOpen(next);

      if (next) {
        onOpen?.();
      } else {
        onClose?.();
      }
    },
    [locked, onOpen, onClose],
  );

  const inherited = derived(() => {
    return omit(inheritedAttrs, ["onOpen", "onClose", "onClear", "onChange"]);
  });

  const { inheritedAttrs: formFieldAttrs, componentProps: formFieldCustom } =
    splitComponentProps<
      Omit<FormFieldOwnProps, "field">,
      typeof formFieldBridgeKeys
    >({
      bridgeKeys: formFieldBridgeKeys,
      props: inherited as Omit<FormFieldOwnProps, "field">,
    });

  const {
    menu: _menu,
    clearIcon: _clearIcon,
    dateRangePicker: _dateRangePicker,
    ...formFieldOnlyCustom
  } = (dateOnly.customProps ?? {}) as DateRangeFieldCustomProps;

  const formField = useFormField(
    {
      ...formFieldAttrs,
      ...formFieldCustom,
      slots: formFieldSlots,
      classes: dateOnly.classes,
      endIcon: formFieldCustom.endIcon ?? (slots?.end ? undefined : "calendar"),
      customProps: {
        ...formFieldOnlyCustom,
        container: mergePartBind(
          formFieldOnlyCustom.container,
          {},
          {
            ref: handleContainerRef,
            className: cn({
              "cursor-pointer": !props.disabled && !props.readonly,
            }),
            onClick: (event: MouseEvent<HTMLElement>) => {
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
    },
    {
      size: "md",
      rounded: "md",
      color: "primary",
      variant: "outline",
      showErrorIcon: true,
    },
    {
      componentName: "DateRangeField",
      formValues: () => {
        return toDateFormValues(adapter, modelValue, {
          timeZone,
          granularity: dateOnly.granularity ?? "day",
        });
      },
    },
  );

  const displayText = derived(() => {
    return formatDatePickerModel(
      modelValue,
      adapter,
      timeZone,
      dateOnly.granularity ?? "day",
    );
  });

  const showClearIcon = derived(() => {
    return hasValue && clearable && !props.readonly && !formField.isDisabled;
  });

  const commitValue = (next: null | DateRangeValue) => {
    if (!isControlled) {
      setUncontrolledValue(next);
    }

    onChange?.(next);
  };

  const resolvedOverlay = derived(() => {
    return resolveFieldOverlay(dateOnly.overlay, breakpoint.mobile);
  });

  const orientation = derived(() => {
    return resolveRangePickerOrientation(
      dateOnly.orientation,
      resolvedOverlay,
      breakpoint.mobile,
    );
  });

  const showFooter = useFieldShowFooter({
    chrome: "FormField",
    overlay: resolvedOverlay,
    showFooter: dateOnly.showFooter,
    componentName: "DateRangeField",
  });

  const handlePickerChange = (next: null | DateRangeValue) => {
    commitValue(next);

    if (showFooter) {
      onApply?.();
    }
  };

  const handlePickerCancel = () => {
    onCancel?.();
  };

  const clearValue = useCallback(
    (event?: { preventDefault: () => void; stopPropagation: () => void }) => {
      event?.preventDefault();
      event?.stopPropagation();

      if (props.disabled || props.readonly) {
        return;
      }

      commitValue(null);
      onClear?.();
      handleOpenChange(false);
    },
    [onClear, commitValue, handleOpenChange, props.disabled, props.readonly],
  );

  const handleClearPointer = useCallback((event: MouseEvent) => {
    event.preventDefault();
  }, []);

  const inputBind = derived(() => {
    return mergePartBind(
      {
        value: displayText,
        readOnly: dateOnly.editable ? formField.inputBind.readOnly : true,
        onChange: (event: ChangeEvent<HTMLInputElement>) => {
          formField.inputBind.onChange?.(event as never);
        },
        onFocus: (event: FocusEvent<HTMLInputElement>) => {
          formField.inputBind.onFocus?.(event as never);
          handleOpenChange(true);
        },
        onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
          formField.inputBind.onKeyDown?.(event as never);

          if (event.key === "Escape") {
            // Closing the picker handles the key: an overlay this field sits
            // in (Popover, Menu, Modal) must not close with it.
            if (open) {
              event.preventDefault();
            }

            handleOpenChange(false);
          }
        },
      },
      undefined,
      formField.inputBind,
    );
  });

  const fill = usePickerFill({
    fill: dateOnly.fill,
    chrome: "FormField",
    overlay: resolvedOverlay,
    componentName: "DateRangeField",
  });

  const pickerClassName = derived(() => {
    return resolveFieldPickerClassName(fill, resolvedOverlay);
  });

  const clearIconSize = resolveFieldAdornmentIconSize(formField.merged.size);

  const clearTone = derived(() => {
    return (
      get(listboxColorProps, [formField.merged.color ?? "primary", "clear"]) ??
      "text-dark-400 hover:text-dark-600 dark:text-dark-500 dark:hover:text-dark-300"
    );
  });

  const clearBind = derived(() => {
    return mergePartBind(
      {},
      {},
      {
        tabIndex: 0,
        role: "button",
        "data-field-clear": true,
        onMouseDown: handleClearPointer,
        className: cn({
          "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors duration-150": true,
          [clearTone]: true,
          [dateOnly.classes?.clear ?? ""]: true,
        }),
      },
    );
  });

  const overlayCustomProps = derived(() => {
    return {
      modal: dateOnly.customProps?.modal,
      drawer: dateOnly.customProps?.drawer,
      menu: {
        anchorEl: containerRef,
        placement: "bottom-start" as const,
        ...dateOnly.customProps?.menu,
      },
    };
  });

  return {
    open,
    fill,
    daySlot,
    hasValue,
    dateOnly,
    formField,
    inputBind,
    clearable,
    clearBind,
    footerSlot,
    clearValue,
    modelValue,
    showFooter,
    orientation,
    containerRef,
    clearIconSize,
    showClearIcon,
    pickerClassName,
    handleOpenChange,
    handlePickerChange,
    handlePickerCancel,
    overlayCustomProps,
    overlay: dateOnly.overlay,
    dateRangePickerCustomProps: dateOnly.customProps?.dateRangePicker,
  };
}
