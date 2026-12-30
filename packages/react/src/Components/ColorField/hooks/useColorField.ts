// ** External Imports
import { get, isNil } from "es-toolkit/compat";
import type { ChangeEvent, FocusEvent, KeyboardEvent } from "react";
import { useState } from "react";

// ** Core Imports
import {
  DEFAULT_COLOR_FORMAT,
  formatColor,
  normalizeColorValue,
  parseColor,
  toCssRgba,
  type ColorFormat,
} from "@bridge-ui/core/Domain";
import {
  colorPickerRoundedProps as roundedProps,
  colorPickerSizeProps as sizeProps,
} from "@bridge-ui/core/Tokens";
import { cn, splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  ColorFieldOwnProps,
  ColorFieldProps,
} from "@/Components/ColorField/colorField.types";
import { usePickerField } from "@/Components/FormField/hooks/usePickerField";
import { derived, mergePartBind, usePickerFieldProps } from "@/Utils";

const colorFieldBridgeKeys = [
  "fill",
  "alpha",
  "value",
  "format",
  "classes",
  "overlay",
  "editable",
  "swatches",
  "clearable",
  "showFooter",
  "showSwatch",
  "customProps",
  "defaultValue",
] as const satisfies readonly (keyof ColorFieldOwnProps)[];

const CHECKERBOARD_CLASS =
  "bg-[image:repeating-conic-gradient(#d1d5db_0%_25%,#ffffff_0%_50%)] bg-[size:0.5rem_0.5rem] dark:bg-[image:repeating-conic-gradient(#4b5563_0%_25%,#1f2937_0%_50%)]";

function formatFieldValue(value: null | string, format: ColorFormat): string {
  if (isNil(value) || value.length === 0) {
    return "";
  }

  const parsed = parseColor(value);

  if (!parsed) {
    return value;
  }

  return formatColor(parsed, format);
}

export function useColorField(props: ColorFieldProps) {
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

  const [draftText, setDraftText] = useState<null | string>(null);

  const { inheritedAttrs, componentProps } = splitComponentProps<
    ColorFieldProps,
    typeof colorFieldBridgeKeys
  >({
    bridgeKeys: colorFieldBridgeKeys,
    props: propsForSplit as ColorFieldProps,
  });

  const colorOnly = usePickerFieldProps({
    props: componentProps,
    componentName: "ColorField",
    bridgeKeys: colorFieldBridgeKeys,
  });

  const format = derived((): ColorFormat => {
    return colorOnly.format ?? DEFAULT_COLOR_FORMAT;
  });

  const showSwatch = derived(() => {
    return colorOnly.showSwatch !== false;
  });

  /**
   * Commits the typed text: empty clears the value, an invalid color drops
   * the draft and keeps the current value.
   */
  function commitTypedText(raw: string) {
    const trimmed = raw.trim();

    if (trimmed.length === 0) {
      field.commitValue(null);

      return;
    }

    const normalized = normalizeColorValue(trimmed, format);

    if (!normalized) {
      setDraftText(null);

      return;
    }

    field.commitValue(normalized);
  }

  const field = usePickerField<string>({
    onOpen,
    onClear,
    onClose,
    onChange,
    defaultValue,
    inheritedAttrs,
    value: valueProp,
    endIcon: "palette",
    fill: colorOnly.fill,
    slots: formFieldSlots,
    disabled: props.disabled,
    readonly: props.readonly,
    classes: colorOnly.classes,
    overlay: colorOnly.overlay,
    componentName: "ColorField",
    editable: colorOnly.editable,
    clearable: colorOnly.clearable,
    showFooter: colorOnly.showFooter,
    customProps: colorOnly.customProps,
    ownCustomProps: ["swatch", "colorPicker"],
    onCommit: () => {
      setDraftText(null);
    },
    formValues: (value) => {
      return value ? [value] : [];
    },
    hasValue: (value) => {
      return !isNil(value) && value.length > 0;
    },
    displayText: (value) => {
      if (draftText !== null) {
        return draftText;
      }

      return formatFieldValue(value, format);
    },
    inputHandlers: {
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        if (colorOnly.editable) {
          setDraftText(event.target.value);
        }
      },
      onBlur: (_event: FocusEvent<HTMLInputElement>) => {
        if (colorOnly.editable && draftText !== null) {
          commitTypedText(draftText);
        }
      },
      onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Escape") {
          setDraftText(null);
        }

        if (event.key === "Enter" && colorOnly.editable && draftText !== null) {
          event.preventDefault();
          commitTypedText(draftText);
        }
      },
    },
  });

  const parsedColor = derived(() => {
    return parseColor(field.modelValue);
  });

  const cssColor = derived(() => {
    return parsedColor ? toCssRgba(parsedColor) : undefined;
  });

  const handlePickerChange = (next: null | string) => {
    field.commitValue(next);

    if (field.showFooter) {
      onApply?.();
    }
  };

  const handlePickerCancel = () => {
    onCancel?.();
  };

  const swatchBind = derived(() => {
    const fieldSwatch = get(sizeProps, [
      field.formField.merged.size ?? "md",
      "fieldSwatch",
    ]);

    const swatchRounded = get(
      roundedProps,
      field.formField.merged.rounded ?? "md",
    );

    return mergePartBind(
      colorOnly.customProps?.swatch,
      {},
      {
        "aria-hidden": true,
        className: cn({
          "relative shrink-0 overflow-hidden": true,
          [CHECKERBOARD_CLASS]: true,
          [fieldSwatch]: true,
          [swatchRounded]: true,
          [colorOnly.classes?.swatch ?? ""]: true,
        }),
      },
    );
  });

  const swatchFillBind = derived(() => {
    return {
      className: "absolute inset-0",
      style: cssColor ? { backgroundColor: cssColor } : undefined,
    };
  });

  return {
    format,
    cssColor,
    colorOnly,
    swatchBind,
    footerSlot,
    showSwatch,
    swatchFillBind,
    open: field.open,
    fill: field.fill,
    handlePickerChange,
    handlePickerCancel,
    overlay: colorOnly.overlay,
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
    overlayCustomProps: field.overlayCustomProps,
    colorPickerCustomProps: colorOnly.customProps?.colorPicker,
  };
}
