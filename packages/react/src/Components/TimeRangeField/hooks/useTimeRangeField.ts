// ** External Imports
import { get, isNil, omit } from "es-toolkit/compat";
import type { ChangeEvent, FocusEvent, KeyboardEvent, MouseEvent } from "react";
import { useCallback, useRef, useState } from "react";

// ** Core Imports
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
import type { FormFieldOwnProps } from "@/Components/FormField/formField.types";
import {
  formFieldBridgeKeys,
  useFormField,
} from "@/Components/FormField/hooks/useFormField";
import type {
  TimeRangeFieldCustomProps,
  TimeRangeFieldOwnProps,
  TimeRangeFieldProps,
} from "@/Components/TimeRangeField/timeRangeField.types";
import {
  derived,
  mergePartBind,
  resolveFieldAdornmentIconSize,
  useFieldShowFooter,
  usePickerFill,
} from "@/Utils";
import { useBreakpoint } from "@/Utils/useBreakpoint";

const timeRangeFieldBridgeKeys = [
  "ampm",
  "fill",
  "value",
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
  adapter: ReturnType<typeof useDateAdapter>,
  timeZone?: string,
  ampm?: boolean,
  showSeconds?: boolean,
): string {
  if (isNil(value) || !isTimeRangeValue(value)) {
    return "";
  }

  return `${adapter.formatTime(value[0], timeZone, { ampm, showSeconds })} – ${adapter.formatTime(value[1], timeZone, { ampm, showSeconds })}`;
}

export function useTimeRangeField(props: TimeRangeFieldProps) {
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

  const { footer: footerSlot, ...formFieldSlots } = slots ?? {};

  const openRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [uncontrolledValue, setUncontrolledValue] =
    useState<null | TimeRangeValue>(() => defaultValue ?? null);

  const { inheritedAttrs, componentProps: timeOnly } = splitComponentProps<
    TimeRangeFieldProps,
    typeof timeRangeFieldBridgeKeys
  >({
    bridgeKeys: timeRangeFieldBridgeKeys,
    props: propsForSplit as TimeRangeFieldProps,
  });

  const isControlled = derived(() => {
    return valueProp !== undefined;
  });

  const modelValue = derived((): null | TimeRangeValue => {
    if (isControlled) {
      return valueProp ?? null;
    }

    return uncontrolledValue;
  });

  const timeZone = derived((): string | undefined => {
    return timeOnly.timeZone;
  });

  const clearable = derived(() => {
    return timeOnly.clearable === true;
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
    timeRangePicker: _timeRangePicker,
    ...formFieldOnlyCustom
  } = (timeOnly.customProps ?? {}) as TimeRangeFieldCustomProps;

  const formField = useFormField(
    {
      ...formFieldAttrs,
      ...formFieldCustom,
      slots: formFieldSlots,
      classes: timeOnly.classes,
      endIcon:
        formFieldCustom.endIcon ?? (formFieldSlots.end ? undefined : "clock"),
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
      componentName: "TimeRangeField",
      formValues: () => {
        return toTimeFormValues(adapter, modelValue, {
          timeZone,
          showSeconds: timeOnly.showSeconds,
        });
      },
    },
  );

  const displayText = derived(() => {
    return formatTimeRange(
      modelValue,
      adapter,
      timeZone,
      timeOnly.ampm,
      timeOnly.showSeconds,
    );
  });

  const showClearIcon = derived(() => {
    return hasValue && clearable && !props.readonly && !formField.isDisabled;
  });

  const commitValue = (next: null | TimeRangeValue) => {
    if (!isControlled) {
      setUncontrolledValue(next);
    }

    onChange?.(next);
  };

  const showFooter = useFieldShowFooter({
    chrome: "FormField",
    showFooter: timeOnly.showFooter,
    componentName: "TimeRangeField",
    overlay: resolveFieldOverlay(timeOnly.overlay, breakpoint.mobile),
  });

  const handlePickerChange = (next: null | TimeRangeValue) => {
    commitValue(next);

    if (showFooter) {
      onApply?.();

      return;
    }

    handleOpenChange(false);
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
        readOnly: timeOnly.editable ? formField.inputBind.readOnly : true,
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

  const resolvedOverlay = derived(() => {
    return resolveFieldOverlay(timeOnly.overlay, breakpoint.mobile);
  });

  const fill = usePickerFill({
    fill: timeOnly.fill,
    chrome: "FormField",
    overlay: resolvedOverlay,
    componentName: "TimeRangeField",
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
          [timeOnly.classes?.clear ?? ""]: true,
        }),
      },
    );
  });

  const overlayCustomProps = derived(() => {
    return {
      modal: timeOnly.customProps?.modal,
      drawer: timeOnly.customProps?.drawer,
      menu: {
        anchorEl: containerRef,
        placement: "bottom-start" as const,
        ...timeOnly.customProps?.menu,
      },
    };
  });

  return {
    open,
    fill,
    timeOnly,
    hasValue,
    formField,
    inputBind,
    clearable,
    clearBind,
    clearValue,
    modelValue,
    showFooter,
    footerSlot,
    containerRef,
    clearIconSize,
    showClearIcon,
    pickerClassName,
    handleOpenChange,
    handlePickerChange,
    handlePickerCancel,
    overlayCustomProps,
    overlay: timeOnly.overlay,
    timeRangePickerCustomProps: timeOnly.customProps?.timeRangePicker,
  };
}
