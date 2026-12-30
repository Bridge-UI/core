// ** External Imports
import { get, isNil } from "es-toolkit/compat";
import { computed, ref, useAttrs, type Ref, type SetupContext } from "vue";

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
  ColorFieldEmits,
  ColorFieldOwnProps,
} from "@/Components/ColorField/colorField.types";
import { usePickerField } from "@/Components/FormField/composables/usePickerField";
import { mergePartBind, usePickerFieldProps } from "@/Utils";

const colorFieldBridgeKeys = [
  "fill",
  "alpha",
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

/**
 * Composes FormField + overlay + ColorPicker for a color input field.
 */
export function useColorField(
  props: ColorFieldOwnProps,
  model: Ref<null | string | undefined>,
  emit: SetupContext<ColorFieldEmits>["emit"],
) {
  const attrs = useAttrs();

  const draftText = ref<null | string>(null);

  const split = computed(() => {
    return splitComponentProps<
      ColorFieldOwnProps & Record<string, unknown>,
      typeof colorFieldBridgeKeys
    >({
      props: { ...attrs, ...props },
      bridgeKeys: colorFieldBridgeKeys,
    });
  });

  const colorOnly = usePickerFieldProps({
    componentName: "ColorField",
    bridgeKeys: colorFieldBridgeKeys,
    props: () => split.value.componentProps,
  });

  const format = computed((): ColorFormat => {
    return colorOnly.value.format ?? DEFAULT_COLOR_FORMAT;
  });

  const showSwatch = computed(() => {
    return colorOnly.value.showSwatch !== false;
  });

  /**
   * Commits the typed text: empty clears the value, an invalid color drops
   * the draft and keeps the current value.
   */
  function commitTypedText(raw: string) {
    const trimmed = raw.trim();

    if (trimmed.length === 0) {
      commitValue(null);

      return;
    }

    const normalized = normalizeColorValue(trimmed, format.value);

    if (!normalized) {
      draftText.value = null;

      return;
    }

    commitValue(normalized);
  }

  const { commitValue, ...field } = usePickerField<string>({
    model,
    endIcon: "palette",
    onOpen: () => emit("open"),
    componentName: "ColorField",
    onClose: () => emit("close"),
    onClear: () => emit("clear"),
    ownCustomProps: ["swatch", "colorPicker"],
    onChange: (value) => emit("change", value),
    inheritedAttrs: () => split.value.inheritedAttrs,
    onCommit: () => {
      draftText.value = null;
    },
    formValues: (value) => {
      return value ? [value] : [];
    },
    hasValue: (value) => {
      return !isNil(value) && value.length > 0;
    },
    config: () => {
      return {
        ...colorOnly.value,
        disabled: props.disabled,
        readonly: props.readonly,
      };
    },
    displayText: (value) => {
      if (draftText.value !== null) {
        return draftText.value;
      }

      return formatFieldValue(value, format.value);
    },
    inputHandlers: {
      onBlur: () => {
        if (colorOnly.value.editable && draftText.value !== null) {
          commitTypedText(draftText.value);
        }
      },
      onInput: (event: Event) => {
        if (colorOnly.value.editable) {
          draftText.value = (event.target as HTMLInputElement).value;
        }
      },
      onKeydown: (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          draftText.value = null;
        }

        if (
          event.key === "Enter" &&
          colorOnly.value.editable &&
          draftText.value !== null
        ) {
          event.preventDefault();
          commitTypedText(draftText.value);
        }
      },
    },
  });

  const parsedColor = computed(() => {
    return parseColor(field.modelValue.value);
  });

  const cssColor = computed(() => {
    return parsedColor.value ? toCssRgba(parsedColor.value) : undefined;
  });

  function handlePickerChange(next: null | string) {
    commitValue(next);

    if (field.showFooter.value) {
      emit("apply");
    }
  }

  function handlePickerCancel() {
    emit("cancel");
  }

  const colorPickerCustomProps = computed(() => {
    return colorOnly.value.customProps?.colorPicker;
  });

  const swatchBind = computed(() => {
    const fieldSwatch = get(sizeProps, [
      field.formField.merged.value.size ?? "md",
      "fieldSwatch",
    ]);

    const swatchRounded = get(
      roundedProps,
      field.formField.merged.value.rounded ?? "md",
    );

    return mergePartBind(
      colorOnly.value.customProps?.swatch,
      {
        "aria-hidden": true,
      },
      cn({
        "relative shrink-0 overflow-hidden": true,
        [CHECKERBOARD_CLASS]: true,
        [fieldSwatch]: true,
        [swatchRounded]: true,
        [colorOnly.value.classes?.swatch ?? ""]: true,
      }),
    );
  });

  const swatchFillBind = computed(() => {
    return {
      class: "absolute inset-0",
      style: cssColor.value ? { backgroundColor: cssColor.value } : undefined,
    };
  });

  return {
    ...field,
    format,
    colorOnly,
    showSwatch,
    swatchBind,
    swatchFillBind,
    handlePickerChange,
    handlePickerCancel,
    colorPickerCustomProps,
  };
}
