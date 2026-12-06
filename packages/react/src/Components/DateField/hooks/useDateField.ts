// ** External Imports
import { get, isArray, isNil, omit } from "es-toolkit/compat";
import type { ChangeEvent, FocusEvent, KeyboardEvent, MouseEvent } from "react";
import { useCallback, useRef, useState } from "react";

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
  DateFieldOwnProps,
  DateFieldProps,
} from "@/Components/DateField/dateField.types";
import type { FormFieldOwnProps } from "@/Components/FormField/formField.types";
import {
  formFieldBridgeKeys,
  useFormField,
} from "@/Components/FormField/hooks/useFormField";
import {
  derived,
  mergePartBind,
  resolveFieldAdornmentIconSize,
  useBreakpoint,
  useFieldShowFooter,
  usePickerFill,
} from "@/Utils";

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
  const [uncontrolledValue, setUncontrolledValue] = useState<DatePickerModel>(
    () => defaultValue ?? null,
  );

  const { inheritedAttrs, componentProps: dateOnly } = splitComponentProps<
    DateFieldProps,
    typeof dateFieldBridgeKeys
  >({
    bridgeKeys: dateFieldBridgeKeys,
    props: propsForSplit as DateFieldProps,
  });

  const isControlled = derived(() => {
    return valueProp !== undefined;
  });

  const modelValue = derived((): DatePickerModel => {
    if (isControlled) {
      return valueProp ?? null;
    }

    return uncontrolledValue;
  });

  const timeZone = derived((): string | undefined => {
    return dateOnly.timeZone;
  });

  const mode = derived(() => {
    return resolveDatePickerMode({
      range: dateOnly.range,
      multiple: dateOnly.multiple,
    });
  });

  const resolvedOverlay = derived(() => {
    return resolveFieldOverlay(dateOnly.overlay, breakpoint.mobile);
  });

  const showFooter = useFieldShowFooter({
    chrome: "FormField",
    overlay: resolvedOverlay,
    componentName: "DateField",
    showFooter: dateOnly.showFooter,
  });

  const clearable = derived(() => {
    return dateOnly.clearable === true;
  });

  const hasValue = derived(() => {
    return hasDateFieldValue(modelValue);
  });

  const fill = usePickerFill({
    fill: dateOnly.fill,
    chrome: "FormField",
    overlay: resolvedOverlay,
    componentName: "DateField",
  });

  const pickerClassName = derived(() => {
    return resolveFieldPickerClassName(fill, resolvedOverlay);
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
    return omit(inheritedAttrs, ["onOpen", "onClear", "onClose", "onChange"]);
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
    datePicker: _datePicker,
    ...formFieldOnlyCustom
  } = (dateOnly.customProps ?? {}) as DateFieldCustomProps;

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
      componentName: "DateField",
      formValues: () => {
        return toDateFormValues(adapter, modelValue, {
          timeZone,
          granularity: dateOnly.granularity ?? "day",
        });
      },
    },
  );

  const showClearIcon = derived(() => {
    return hasValue && clearable && !props.readonly && !formField.isDisabled;
  });

  const displayText = derived(() => {
    return formatDatePickerModel(
      modelValue,
      adapter,
      timeZone,
      dateOnly.granularity ?? "day",
    );
  });

  const commitValue = useCallback(
    (next: DatePickerModel) => {
      if (!isControlled) {
        setUncontrolledValue(next);
      }

      onChange?.(next);
    },
    [isControlled, onChange],
  );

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

  const handlePickerChange = (next: DatePickerModel) => {
    commitValue(next);

    if (showFooter) {
      onApply?.();

      return;
    }

    if (mode === "single") {
      handleOpenChange(false);
    }
  };

  const handlePickerCancel = () => {
    onCancel?.();
  };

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
    mode,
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
    containerRef,
    clearIconSize,
    showClearIcon,
    pickerClassName,
    handleOpenChange,
    handlePickerChange,
    handlePickerCancel,
    overlayCustomProps,
    overlay: dateOnly.overlay,
    datePickerCustomProps: dateOnly.customProps?.datePicker,
  };
}
