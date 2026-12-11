// ** External Imports
import { get, omit } from "es-toolkit/compat";
import {
  computed,
  ref,
  toValue,
  useAttrs,
  useSlots,
  type MaybeRefOrGetter,
  type Ref,
} from "vue";

// ** Core Imports
import {
  resolveFieldOverlay,
  resolveFieldPickerClassName,
  type FieldOverlayMode,
} from "@bridge-ui/core/Domain";
import { listboxColorProps } from "@bridge-ui/core/Tokens";
import { cn, splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { IconSource } from "@/Adapters/Icon";
import type { DrawerOwnProps } from "@/Components/Drawer/drawer.types";
import {
  formFieldBridgeKeys,
  useFormField,
  type FormFieldOptions,
} from "@/Components/FormField/composables/useFormField";
import type {
  FormFieldClasses,
  FormFieldCustomProps,
  FormFieldOwnProps,
} from "@/Components/FormField/formField.types";
import type { MenuOwnProps } from "@/Components/Menu/menu.types";
import type { ModalOwnProps } from "@/Components/Modal/modal.types";
import {
  callListener,
  hasNamedSlot,
  mergePartBind,
  resolveFieldAdornmentIconSize,
  useFieldShowFooter,
  usePickerFill,
} from "@/Utils";
import { useBreakpoint } from "@/Utils/useBreakpoint";

/**
 * Custom props every picker field forwards to its FormField and overlay.
 */
export type PickerFieldCustomProps = FormFieldCustomProps & {
  /**
   * Props for the clear icon.
   */
  clearIcon?: unknown;

  /**
   * Props for the Drawer overlay.
   */
  drawer?: Partial<Omit<DrawerOwnProps, "show">>;

  /**
   * Props for the Menu overlay.
   */
  menu?: Partial<Omit<MenuOwnProps, "show">>;

  /**
   * Props for the Modal overlay.
   */
  modal?: Partial<Omit<ModalOwnProps, "show">>;
};

/**
 * Behavior settings read reactively by {@link usePickerField}.
 */
export type PickerFieldConfig = {
  /**
   * Field classes (FormField parts plus `clear`).
   */
  classes?: FormFieldClasses & { clear?: string };

  /**
   * Whether the clear icon shows when there is a value.
   */
  clearable?: boolean;

  /**
   * The field's `customProps`.
   */
  customProps?: PickerFieldCustomProps;

  /**
   * Whether the field is disabled.
   */
  disabled?: boolean;

  /**
   * Whether the user can type in the input.
   */
  editable?: boolean;

  /**
   * Whether the picker stretches to the field width.
   */
  fill?: boolean;

  /**
   * Where the picker opens.
   */
  overlay?: FieldOverlayMode;

  /**
   * Whether the field is read-only.
   */
  readonly?: boolean;

  /**
   * Whether the picker drafts the value and commits it with Apply / Cancel.
   */
  showFooter?: boolean;
};

/**
 * Extra input handlers. `onKeydown` runs after Escape closed the picker;
 * `onBlur` and `onInput` replace FormField's.
 */
export type PickerFieldInputHandlers = {
  /**
   * Runs on blur.
   */
  onBlur?: (event: FocusEvent) => void;

  /**
   * Runs on input.
   */
  onInput?: (event: Event) => void;

  /**
   * Runs on key down, after Escape closed the picker.
   */
  onKeydown?: (event: KeyboardEvent) => void;
};

/**
 * Options for {@link usePickerField}.
 */
export type UsePickerFieldOptions<TValue> = {
  /**
   * Registry key of the field (`"DateField"`).
   */
  componentName: NonNullable<FormFieldOptions["componentName"]>;

  /**
   * Behavior settings (usually the field's own props).
   */
  config: MaybeRefOrGetter<PickerFieldConfig>;

  /**
   * Formats the value for the input.
   */
  displayText: (value: null | TValue) => string;

  /**
   * End icon shown when the field has no `end` slot or `endIcon`.
   */
  endIcon: IconSource;

  /**
   * Values the field submits with a form.
   */
  formValues: (value: null | TValue) => string[];

  /**
   * Whether the value counts as set (shows the clear icon).
   */
  hasValue: (value: null | TValue) => boolean;

  /**
   * Native attributes left after splitting the field's own props.
   */
  inheritedAttrs: MaybeRefOrGetter<Record<string, unknown>>;

  /**
   * Extra input handlers.
   */
  inputHandlers?: PickerFieldInputHandlers;

  /**
   * The bound value (`defineModel()`).
   */
  model: Ref<null | TValue | undefined>;

  /**
   * Called when the value changes.
   */
  onChange: (value: null | TValue) => void;

  /**
   * Called when the clear icon clears the value.
   */
  onClear: () => void;

  /**
   * Called when the picker closes.
   */
  onClose: () => void;

  /**
   * Called after every commit, before `onChange`.
   */
  onCommit?: (value: null | TValue) => void;

  /**
   * Called when the picker opens.
   */
  onOpen: () => void;

  /**
   * `customProps` keys that belong to the field, not to FormField
   * (`["datePicker"]`).
   */
  ownCustomProps: readonly string[];
};

/**
 * Scaffold shared by the picker fields (date, time, color): value, open
 * state, FormField wiring, clear icon, input binds and overlay props. Each
 * field keeps its own value parsing, formatting and picker.
 */
export function usePickerField<TValue>(options: UsePickerFieldOptions<TValue>) {
  const attrs = useAttrs();
  const slots = useSlots();
  const breakpoint = useBreakpoint();
  const { model, componentName, inputHandlers } = options;

  const open = ref(false);

  const containerRef = ref<null | HTMLElement>(null);

  const config = computed(() => {
    return toValue(options.config);
  });

  const modelValue = computed((): null | TValue => {
    return model.value ?? null;
  });

  const resolvedOverlay = computed(() => {
    return resolveFieldOverlay(config.value.overlay, breakpoint.mobile);
  });

  const showFooter = useFieldShowFooter({
    componentName,
    chrome: "FormField",
    overlay: resolvedOverlay,
    showFooter: () => config.value.showFooter,
  });

  const fill = usePickerFill({
    componentName,
    chrome: "FormField",
    overlay: resolvedOverlay,
    fill: () => config.value.fill,
  });

  const pickerClass = computed(() => {
    return resolveFieldPickerClassName(fill.value, resolvedOverlay.value);
  });

  const clearable = computed(() => {
    return config.value.clearable === true;
  });

  const hasValue = computed(() => {
    return options.hasValue(modelValue.value);
  });

  const overlay = computed(() => {
    return config.value.overlay;
  });

  const handleContainerRef = (element: null | Element) => {
    containerRef.value = element instanceof HTMLElement ? element : null;
  };

  function handleOpenChange(next: boolean) {
    if (next && (config.value.disabled || config.value.readonly)) {
      return;
    }

    if (open.value === next) {
      return;
    }

    open.value = next;

    if (next) {
      options.onOpen();
    } else {
      options.onClose();
    }
  }

  const inherited = computed(() => {
    return omit(toValue(options.inheritedAttrs), ["class"]);
  });

  const formFieldInput = computed((): Omit<FormFieldOwnProps, "field"> => {
    const { disabled, readonly } = config.value;

    const formFieldCustom = splitComponentProps<
      Omit<FormFieldOwnProps, "field">,
      typeof formFieldBridgeKeys
    >({
      bridgeKeys: formFieldBridgeKeys,
      props: inherited.value as Omit<FormFieldOwnProps, "field">,
    }).componentProps;

    const endIcon =
      formFieldCustom.endIcon ??
      (hasNamedSlot(slots, "end") ? undefined : options.endIcon);

    const formFieldOnlyCustom = omit(config.value.customProps ?? {}, [
      "menu",
      "clearIcon",
      ...options.ownCustomProps,
    ]) as FormFieldCustomProps;

    return {
      ...attrs,
      ...formFieldCustom,
      endIcon,
      classes: config.value.classes,
      customProps: {
        ...formFieldOnlyCustom,
        container: mergePartBind(
          formFieldOnlyCustom.container,
          {},
          {
            ref: handleContainerRef,
            class: cn({
              "cursor-pointer": !disabled && !readonly,
            }),
            onClick: (event: MouseEvent) => {
              if (disabled || readonly) {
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
      componentName,
      formValues: () => {
        return options.formValues(modelValue.value);
      },
    },
  );

  const showClearIcon = computed(() => {
    return (
      hasValue.value &&
      clearable.value &&
      !config.value.readonly &&
      !formField.isDisabled.value
    );
  });

  const displayText = computed(() => {
    return options.displayText(modelValue.value);
  });

  function commitValue(next: null | TValue) {
    model.value = next;
    options.onCommit?.(next);
    options.onChange(next);
  }

  function clearValue(event?: Event) {
    event?.preventDefault();
    event?.stopPropagation();

    if (config.value.disabled || config.value.readonly) {
      return;
    }

    commitValue(null);
    options.onClear();
    handleOpenChange(false);
  }

  function handleClearPointer(event: MouseEvent) {
    event.preventDefault();
  }

  const inputBind = computed(() => {
    return mergePartBind(
      {
        value: displayText.value,
        readonly: config.value.editable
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

          inputHandlers?.onKeydown?.(event);
        },
        ...(inputHandlers?.onBlur ? { onBlur: inputHandlers.onBlur } : {}),
        ...(inputHandlers?.onInput ? { onInput: inputHandlers.onInput } : {}),
      },
      undefined,
      formField.inputBind.value,
    );
  });

  const overlayCustomProps = computed(() => {
    return {
      modal: config.value.customProps?.modal,
      drawer: config.value.customProps?.drawer,
      menu: {
        anchorEl: containerRef.value,
        placement: "bottom-start" as const,
        ...config.value.customProps?.menu,
      },
    };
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
          [config.value.classes?.clear ?? ""]: true,
        }),
      },
    );
  });

  return {
    open,
    fill,
    overlay,
    hasValue,
    formField,
    inputBind,
    clearable,
    clearBind,
    clearValue,
    modelValue,
    showFooter,
    commitValue,
    pickerClass,
    containerRef,
    clearIconSize,
    showClearIcon,
    resolvedOverlay,
    handleOpenChange,
    overlayCustomProps,
  };
}
