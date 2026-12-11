// ** External Imports
import { get, omit } from "es-toolkit/compat";
import type { ChangeEvent, FocusEvent, KeyboardEvent, MouseEvent } from "react";
import { useCallback, useRef, useState } from "react";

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
import type {
  FormFieldClasses,
  FormFieldCustomProps,
  FormFieldOwnProps,
  FormFieldSlots,
} from "@/Components/FormField/formField.types";
import {
  formFieldBridgeKeys,
  useFormField,
  type FormFieldOptions,
} from "@/Components/FormField/hooks/useFormField";
import type { MenuOwnProps } from "@/Components/Menu/menu.types";
import type { ModalOwnProps } from "@/Components/Modal/modal.types";
import {
  derived,
  mergePartBind,
  resolveFieldAdornmentIconSize,
  useBreakpoint,
  useFieldShowFooter,
  usePickerFill,
} from "@/Utils";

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
  drawer?: Partial<Omit<DrawerOwnProps, "show" | "children" | "onShowChange">>;

  /**
   * Props for the Menu overlay.
   */
  menu?: Partial<Omit<MenuOwnProps, "show" | "children" | "onShowChange">>;

  /**
   * Props for the Modal overlay.
   */
  modal?: Partial<Omit<ModalOwnProps, "show" | "children" | "onShowChange">>;
};

/**
 * Extra input handlers, run after the picker field's own.
 */
export type PickerFieldInputHandlers = {
  /**
   * Runs on blur.
   */
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;

  /**
   * Runs on change.
   */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;

  /**
   * Runs on key down, after Escape closed the picker.
   */
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
};

/**
 * Options for {@link usePickerField}.
 */
export type UsePickerFieldOptions<TValue> = {
  /**
   * Field classes (FormField parts plus `clear`).
   */
  classes?: FormFieldClasses & { clear?: string };

  /**
   * Whether the clear icon shows when there is a value.
   */
  clearable?: boolean;

  /**
   * Registry key of the field (`"DateField"`).
   */
  componentName: NonNullable<FormFieldOptions["componentName"]>;

  /**
   * The field's `customProps`.
   */
  customProps?: PickerFieldCustomProps;

  /**
   * Uncontrolled initial value.
   */
  defaultValue?: null | TValue;

  /**
   * Whether the field is disabled.
   */
  disabled?: boolean;

  /**
   * Formats the value for the input.
   */
  displayText: (value: null | TValue) => string;

  /**
   * Whether the user can type in the input.
   */
  editable?: boolean;

  /**
   * End icon shown when the field has no `end` slot or `endIcon`.
   */
  endIcon: IconSource;

  /**
   * Whether the picker stretches to the field width.
   */
  fill?: boolean;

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
  inheritedAttrs: Record<string, unknown>;

  /**
   * Extra input handlers, run after the field's own.
   */
  inputHandlers?: PickerFieldInputHandlers;

  /**
   * Called when the value changes.
   */
  onChange?: (value: null | TValue) => void;

  /**
   * Called when the clear icon clears the value.
   */
  onClear?: () => void;

  /**
   * Called when the picker closes.
   */
  onClose?: () => void;

  /**
   * Called after every commit, before `onChange`.
   */
  onCommit?: (value: null | TValue) => void;

  /**
   * Called when the picker opens.
   */
  onOpen?: () => void;

  /**
   * Where the picker opens.
   */
  overlay?: FieldOverlayMode;

  /**
   * `customProps` keys that belong to the field, not to FormField
   * (`["datePicker"]`).
   */
  ownCustomProps: readonly string[];

  /**
   * Whether the field is read-only.
   */
  readonly?: boolean;

  /**
   * Whether the picker drafts the value and commits it with Apply / Cancel.
   */
  showFooter?: boolean;

  /**
   * FormField slots (the field's slots without the picker ones).
   */
  slots?: FormFieldSlots;

  /**
   * Controlled value. `undefined` means uncontrolled.
   */
  value?: null | TValue;
};

/**
 * Scaffold shared by the picker fields (date, time, color): value, open
 * state, FormField wiring, clear icon, input binds and overlay props. Each
 * field keeps its own value parsing, formatting and picker.
 */
export function usePickerField<TValue>(options: UsePickerFieldOptions<TValue>) {
  const {
    fill,
    value,
    slots,
    onOpen,
    classes,
    endIcon,
    onClear,
    onClose,
    overlay,
    disabled,
    editable,
    onChange,
    onCommit,
    readonly,
    clearable,
    formValues,
    showFooter,
    customProps,
    defaultValue,
    componentName,
    inputHandlers,
    inheritedAttrs,
    ownCustomProps,
  } = options;

  const breakpoint = useBreakpoint();

  const [open, setOpen] = useState(false);

  const [uncontrolledValue, setUncontrolledValue] = useState<null | TValue>(
    () => defaultValue ?? null,
  );

  const containerRef = useRef<null | HTMLElement>(null);

  const openRef = useRef(false);

  const isControlled = derived(() => {
    return value !== undefined;
  });

  const modelValue = derived((): null | TValue => {
    if (isControlled) {
      return value ?? null;
    }

    return uncontrolledValue;
  });

  const resolvedOverlay = derived(() => {
    return resolveFieldOverlay(overlay, breakpoint.mobile);
  });

  const resolvedShowFooter = useFieldShowFooter({
    showFooter,
    componentName,
    chrome: "FormField",
    overlay: resolvedOverlay,
  });

  const resolvedFill = usePickerFill({
    fill,
    componentName,
    chrome: "FormField",
    overlay: resolvedOverlay,
  });

  const pickerClassName = derived(() => {
    return resolveFieldPickerClassName(resolvedFill, resolvedOverlay);
  });

  const hasValue = derived(() => {
    return options.hasValue(modelValue);
  });

  const locked = derived(() => {
    return Boolean(disabled || readonly);
  });

  const handleContainerRef = useCallback((element: null | HTMLElement) => {
    containerRef.current = element;
  }, []);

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

  const formFieldOnlyCustom = omit(customProps ?? {}, [
    "menu",
    "clearIcon",
    ...ownCustomProps,
  ]) as FormFieldCustomProps;

  const formField = useFormField(
    {
      ...formFieldAttrs,
      ...formFieldCustom,
      slots,
      classes,
      endIcon: formFieldCustom.endIcon ?? (slots?.end ? undefined : endIcon),
      customProps: {
        ...formFieldOnlyCustom,
        container: mergePartBind(
          formFieldOnlyCustom.container,
          {},
          {
            ref: handleContainerRef,
            className: cn({
              "cursor-pointer": !disabled && !readonly,
            }),
            onClick: (event: MouseEvent<HTMLElement>) => {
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
    },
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
        return formValues(modelValue);
      },
    },
  );

  const showClearIcon = derived(() => {
    return hasValue && clearable && !readonly && !formField.isDisabled;
  });

  const displayText = derived(() => {
    return options.displayText(modelValue);
  });

  const commitValue = useCallback(
    (next: null | TValue) => {
      if (!isControlled) {
        setUncontrolledValue(next);
      }

      onCommit?.(next);
      onChange?.(next);
    },
    [onChange, onCommit, isControlled],
  );

  const clearValue = useCallback(
    (event?: { preventDefault: () => void; stopPropagation: () => void }) => {
      event?.preventDefault();
      event?.stopPropagation();

      if (disabled || readonly) {
        return;
      }

      commitValue(null);
      onClear?.();
      handleOpenChange(false);
    },
    [onClear, disabled, readonly, commitValue, handleOpenChange],
  );

  const handleClearPointer = useCallback((event: MouseEvent) => {
    event.preventDefault();
  }, []);

  const inputBind = derived(() => {
    return mergePartBind(
      {
        value: displayText,
        readOnly: editable ? formField.inputBind.readOnly : true,
        onFocus: (event: FocusEvent<HTMLInputElement>) => {
          formField.inputBind.onFocus?.(event as never);
          handleOpenChange(true);
        },
        onChange: (event: ChangeEvent<HTMLInputElement>) => {
          formField.inputBind.onChange?.(event as never);
          inputHandlers?.onChange?.(event);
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

          inputHandlers?.onKeyDown?.(event);
        },
        ...(inputHandlers?.onBlur
          ? {
              onBlur: (event: FocusEvent<HTMLInputElement>) => {
                formField.inputBind.onBlur?.(event as never);
                inputHandlers.onBlur?.(event);
              },
            }
          : {}),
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
          [classes?.clear ?? ""]: true,
        }),
      },
    );
  });

  const overlayCustomProps = derived(() => {
    return {
      modal: customProps?.modal,
      drawer: customProps?.drawer,
      menu: {
        anchorEl: containerRef,
        placement: "bottom-start" as const,
        ...customProps?.menu,
      },
    };
  });

  return {
    open,
    hasValue,
    formField,
    inputBind,
    clearBind,
    clearValue,
    modelValue,
    commitValue,
    containerRef,
    clearIconSize,
    showClearIcon,
    pickerClassName,
    resolvedOverlay,
    handleOpenChange,
    fill: resolvedFill,
    overlayCustomProps,
    clearable: clearable === true,
    showFooter: resolvedShowFooter,
  };
}
