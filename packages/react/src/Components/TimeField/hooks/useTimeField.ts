// ** External Imports
import { isNil } from "es-toolkit/compat";

// ** Core Imports
import { toTimeFormValues, type TimeValue } from "@bridge-ui/core/Domain";
import { cn, splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import { usePickerField } from "@/Components/FormField/hooks/usePickerField";
import type {
  TimeFieldOwnProps,
  TimeFieldProps,
} from "@/Components/TimeField/timeField.types";
import { derived, usePickerFieldProps } from "@/Utils";

const timeFieldBridgeKeys = [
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
] as const satisfies readonly (keyof TimeFieldOwnProps)[];

function formatTimeValue(
  value: null | TimeValue,
  adapter: ReturnType<typeof useDateAdapter>,
  timeZone?: string,
  ampm?: boolean,
  showSeconds?: boolean,
): string {
  if (isNil(value)) {
    return "";
  }

  return adapter.formatTime(value, timeZone, { ampm, showSeconds });
}

export function useTimeField(props: TimeFieldProps) {
  const adapter = useDateAdapter();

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

  const { inheritedAttrs, componentProps } = splitComponentProps<
    TimeFieldProps,
    typeof timeFieldBridgeKeys
  >({
    bridgeKeys: timeFieldBridgeKeys,
    props: propsForSplit as TimeFieldProps,
  });

  const timeOnly = usePickerFieldProps({
    props: componentProps,
    componentName: "TimeField",
    bridgeKeys: timeFieldBridgeKeys,
  });

  const timeZone = derived((): string | undefined => {
    return timeOnly.timeZone;
  });

  const field = usePickerField<TimeValue>({
    onOpen,
    onClear,
    onClose,
    onChange,
    defaultValue,
    inheritedAttrs,
    value: valueProp,
    endIcon: "clock",
    fill: timeOnly.fill,
    slots: formFieldSlots,
    disabled: props.disabled,
    readonly: props.readonly,
    classes: timeOnly.classes,
    overlay: timeOnly.overlay,
    componentName: "TimeField",
    editable: timeOnly.editable,
    clearable: timeOnly.clearable,
    ownCustomProps: ["timePicker"],
    showFooter: timeOnly.showFooter,
    customProps: timeOnly.customProps,
    hasValue: (value) => {
      return !isNil(value);
    },
    formValues: (value) => {
      return toTimeFormValues(adapter, value, {
        timeZone,
        showSeconds: timeOnly.showSeconds,
      });
    },
    displayText: (value) => {
      return formatTimeValue(
        value,
        adapter,
        timeZone,
        timeOnly.ampm,
        timeOnly.showSeconds,
      );
    },
  });

  const overlayCustomProps = derived(() => {
    const { menu } = field.overlayCustomProps;

    // Menu defaults to `min-w-32`; TimePanel is often slightly narrower (~124px).
    return {
      ...field.overlayCustomProps,
      menu: {
        ...menu,
        classes: {
          ...menu.classes,
          content: cn("min-w-0", menu.classes?.content),
        },
      },
    };
  });

  const handlePickerChange = (next: null | TimeValue) => {
    field.commitValue(next);

    if (field.showFooter) {
      onApply?.();

      return;
    }

    field.handleOpenChange(false);
  };

  const handlePickerCancel = () => {
    onCancel?.();
  };

  return {
    timeOnly,
    footerSlot,
    open: field.open,
    fill: field.fill,
    handlePickerChange,
    handlePickerCancel,
    overlayCustomProps,
    hasValue: field.hasValue,
    overlay: timeOnly.overlay,
    formField: field.formField,
    inputBind: field.inputBind,
    clearable: field.clearable,
    clearBind: field.clearBind,
    clearValue: field.clearValue,
    modelValue: field.modelValue,
    showFooter: field.showFooter,
    containerRef: field.containerRef,
    clearIconSize: field.clearIconSize,
    showClearIcon: field.showClearIcon,
    pickerClassName: field.pickerClassName,
    handleOpenChange: field.handleOpenChange,
    timePickerCustomProps: timeOnly.customProps?.timePicker,
  };
}
