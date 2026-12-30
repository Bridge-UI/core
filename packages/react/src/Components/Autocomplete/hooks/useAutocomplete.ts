// ** External Imports
import { get } from "es-toolkit/compat";
import type { FormEvent, KeyboardEvent, MouseEvent, RefObject } from "react";
import { useCallback, useMemo, useRef } from "react";

// ** Core Imports
import {
  commitFreeSoloValue,
  resolveFieldOverlay,
} from "@bridge-ui/core/Domain";
import { listboxColorProps as colorProps } from "@bridge-ui/core/Tokens";
import {
  cn,
  getColorToken,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import type {
  AutocompleteClasses,
  AutocompleteCustomProps,
  AutocompleteOwnProps,
  AutocompleteProps,
  SelectValue,
} from "@/Components/Autocomplete/autocomplete.types";
import type { FormFieldOwnProps } from "@/Components/FormField/formField.types";
import {
  formFieldBridgeKeys,
  useFormField,
} from "@/Components/FormField/hooks/useFormField";
import { useSelectBase } from "@/Components/Select/hooks/useSelectBase";
import {
  derived,
  hasNamedSlot,
  mergePartBind,
  resolveFieldAdornmentIconSize,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
  useFieldShowFooter,
} from "@/Utils";
import { useBreakpoint } from "@/Utils/useBreakpoint";

const autocompleteBridgeKeys = [
  "classes",
  "loading",
  "options",
  "overlay",
  "virtual",
  "children",
  "freeSolo",
  "multiple",
  "asyncData",
  "clearable",
  "maxHeight",
  "searchable",
  "showFooter",
  "flipOptions",
  "optionLabel",
  "optionValue",
  "placeholder",
  "emptyMessage",
  "loadingMessage",
  "disableMaxHeight",
  "hideEmptyMessage",
  "minItemsForSearch",
  "optionDescription",
  "persistentPlaceholder",
] as const satisfies readonly (keyof AutocompleteOwnProps)[];

type AutocompleteRegistryProps = Pick<AutocompleteOwnProps, "classes">;

export function useAutocomplete(
  props: AutocompleteProps,
  triggerRef: RefObject<null | HTMLInputElement | HTMLTextAreaElement>,
) {
  const resolveMessage = useResolveMessage();

  const {
    slots,
    onOpen,
    onClear,
    onClose,
    onApply,
    onChange,
    onSearch,
    onCancel,
    onDeselect,
    defaultValue,
    value: valueProp,
    onSelect: onSelectCallback,
    ...propsForSplit
  } = props;

  const breakpoint = useBreakpoint();

  const containerRef = useRef<null | HTMLElement>(null);

  const { inheritedAttrs, componentProps: autocompleteMerged } =
    splitComponentProps<AutocompleteOwnProps, typeof autocompleteBridgeKeys>({
      bridgeKeys: autocompleteBridgeKeys,
      props: propsForSplit as AutocompleteOwnProps,
    });

  const { components, entry: bridgeAutocomplete } = useBridgeUIComponent<
    AutocompleteRegistryProps,
    "Autocomplete"
  >({
    chrome: "FormField",
    componentName: "Autocomplete",
    props: { classes: autocompleteMerged.classes },
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<AutocompleteClasses>({
    entry: bridgeAutocomplete,
    props: { classes: autocompleteMerged.classes },
  });

  const multiple = Boolean(autocompleteMerged.multiple);

  const resolvedOverlay = derived(() => {
    return resolveFieldOverlay(autocompleteMerged.overlay, breakpoint.mobile);
  });

  const showFooter = useFieldShowFooter({
    chrome: "FormField",
    overlay: resolvedOverlay,
    componentName: "Autocomplete",
    showFooter: autocompleteMerged.showFooter,
  });

  const resolveFreeText = useCallback(
    (query: string, selectedValues: SelectValue[], isMultiple: boolean) => {
      if (autocompleteMerged.freeSolo === false) {
        return null;
      }

      return commitFreeSoloValue(query, selectedValues, isMultiple);
    },
    [autocompleteMerged.freeSolo],
  );

  const {
    open,
    hasValue,
    openMenu,
    closeMenu,
    listboxId,
    isLoading,
    navigation,
    clearValue,
    isSelected,
    removeChip,
    handleApply,
    adjustHeight,
    displayValue,
    handleCancel,
    selectOption,
    isSearchActive,
    visibleEntries,
    visibleOptions,
    selectedValues,
    isSearchEnabled,
    selectedOptions,
    triggerReadonly,
    handleOpenChange,
    highlightedIndex,
    handleTriggerInput,
    handleTriggerKeyDown,
    handleRegisteredOptionsChange,
  } = useSelectBase({
    onOpen,
    onApply,
    onClear,
    onClose,
    multiple,
    onCancel,
    onChange,
    onSearch,
    triggerRef,
    onDeselect,
    showFooter,
    defaultValue,
    resolveFreeText,
    value: valueProp,
    disabled: props.disabled,
    readonly: props.readonly,
    onSelect: onSelectCallback,
    loading: autocompleteMerged.loading,
    options: autocompleteMerged.options,
    children: autocompleteMerged.children,
    asyncData: autocompleteMerged.asyncData,
    flipOptions: autocompleteMerged.flipOptions,
    optionLabel: autocompleteMerged.optionLabel,
    optionValue: autocompleteMerged.optionValue,
    searchable: autocompleteMerged.searchable ?? true,
    minItemsForSearch: autocompleteMerged.minItemsForSearch,
    optionDescription: autocompleteMerged.optionDescription,
  });

  const clearable = derived(() => {
    return autocompleteMerged.clearable === true;
  });

  const handleClearPointer = useCallback((event: MouseEvent) => {
    event.preventDefault();
  }, []);

  const handleContainerClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (props.disabled || props.readonly) {
        return;
      }

      const target = event.target as HTMLElement;

      if (target.closest("[data-autocomplete-clear]")) {
        return;
      }

      if (
        target.closest(".wrapper-start-slot") ||
        target.closest(".wrapper-end-slot")
      ) {
        return;
      }

      if (!open) {
        openMenu();
        return;
      }

      if (!isSearchActive) {
        closeMenu();
        triggerRef.current?.focus({ preventScroll: true });
      }
    },
    [
      open,
      openMenu,
      closeMenu,
      triggerRef,
      props.disabled,
      props.readonly,
      isSearchActive,
    ],
  );

  const handleContainerRef = useCallback((element: null | HTMLElement) => {
    containerRef.current = element;
  }, []);

  const formFieldSlots = useMemo(() => {
    if (!slots) {
      return undefined;
    }

    const {
      chip: _chip,
      empty: _empty,
      option: _option,
      loading: _loading,
      afterOptions: _afterOptions,
      beforeOptions: _beforeOptions,
      ...rest
    } = slots;

    return rest;
  }, [slots]);

  const formFieldInput = useMemo((): Omit<FormFieldOwnProps, "field"> => {
    const { inheritedAttrs: formFieldAttrs, componentProps: formFieldCustom } =
      splitComponentProps<
        Omit<FormFieldOwnProps, "field">,
        typeof formFieldBridgeKeys
      >({
        bridgeKeys: formFieldBridgeKeys,
        props: inheritedAttrs as Omit<FormFieldOwnProps, "field">,
      });

    const endIcon =
      formFieldCustom.endIcon ??
      (hasNamedSlot(formFieldSlots, "end") ? undefined : "chevronUpDown");

    const { listbox: _listbox, ...formFieldOnlyCustom } =
      (formFieldCustom.customProps ?? {}) as AutocompleteCustomProps;

    return {
      ...formFieldAttrs,
      ...formFieldCustom,
      endIcon,
      slots: formFieldSlots,
      classes: mergedClasses,
      customProps: {
        ...formFieldOnlyCustom,
        container: mergePartBind(
          formFieldOnlyCustom.container,
          {},
          {
            ref: handleContainerRef,
            onClick: handleContainerClick,
            className: cn({
              "cursor-pointer":
                !props.disabled && !props.readonly && !isSearchActive,
            }),
          },
        ),
      },
    };
  }, [
    mergedClasses,
    formFieldSlots,
    inheritedAttrs,
    isSearchActive,
    props.disabled,
    props.readonly,
    handleContainerRef,
    handleContainerClick,
  ]);

  const formField = useFormField(
    formFieldInput,
    {
      size: "md",
      rounded: "md",
      color: "primary",
      variant: "outline",
      showErrorIcon: true,
    },
    {
      likeInput: () => multiple,
      componentName: "Autocomplete",
      formValues: () => selectedValues.map(String),
      control: () => (multiple ? "textarea" : "input"),
    },
  );

  const showClearIcon = derived(() => {
    return hasValue && clearable && !props.readonly && !formField.isDisabled;
  });

  const listboxPalette = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      colorProps,
      get(components, ["Autocomplete", "tokens", "listbox", "color"]),
    );

    return getColorToken({
      tokens: classes,
      color: formField.merged.color,
      invalid: formField.invalidated,
    });
  }, [components, formField.invalidated, formField.merged.color]);

  const selectedValueTextClass = listboxPalette?.value;

  const triggerBind = useMemo(() => {
    const showPointerCursor =
      !props.disabled && !props.readonly && !isSearchActive;

    const showTextCursor =
      !props.disabled && !props.readonly && isSearchActive && isSearchEnabled;

    const showSelectedValueStyle = hasValue && !multiple && !isSearchActive;

    return mergePartBind(
      {
        role: "combobox",
        value: displayValue,
        "aria-expanded": open,
        readOnly: triggerReadonly,
        "aria-controls": listboxId,
        "aria-autocomplete": isSearchEnabled ? "list" : undefined,
        "aria-activedescendant": open
          ? navigation.activeDescendantId
          : undefined,
        placeholder:
          multiple && hasValue && !autocompleteMerged.persistentPlaceholder
            ? undefined
            : autocompleteMerged.placeholder,
        onKeyDown: (
          event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
        ) => {
          formField.inputBind.onKeyDown?.(event as never);
          handleTriggerKeyDown(event);
        },
        ...(multiple
          ? {
              rows: 1,
              onInput: (event: FormEvent<HTMLTextAreaElement>) => {
                formField.inputBind.onInput?.(event as never);
                handleTriggerInput(event);
                adjustHeight(event.currentTarget);
              },
            }
          : {
              onInput: (event: FormEvent<HTMLInputElement>) => {
                formField.inputBind.onInput?.(event as never);
                handleTriggerInput(event);
              },
            }),
      },
      formField.inputBind,
      cn({
        "cursor-text": showTextCursor,
        "cursor-pointer": showPointerCursor,
        "min-w-0 flex-1": !multiple,
        "resize-none overflow-hidden": multiple,
        [cn(selectedValueTextClass, mergedClasses.value) ?? ""]:
          showSelectedValueStyle,
      }),
    );
  }, [
    open,
    hasValue,
    multiple,
    listboxId,
    adjustHeight,
    displayValue,
    isSearchActive,
    props.disabled,
    props.readonly,
    isSearchEnabled,
    triggerReadonly,
    handleTriggerInput,
    formField.inputBind,
    mergedClasses.value,
    handleTriggerKeyDown,
    selectedValueTextClass,
    autocompleteMerged.placeholder,
    autocompleteMerged.persistentPlaceholder,
    navigation.activeDescendantId,
  ]);

  const clearIconSize = resolveFieldAdornmentIconSize(formField.merged.size);

  const clearBind = useMemo(() => {
    return mergePartBind(
      {},
      {},
      {
        tabIndex: 0,
        role: "button",
        "data-autocomplete-clear": true,
        onMouseDown: handleClearPointer,
        className: cn({
          "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors duration-150": true,
          [listboxPalette?.clear ?? ""]: true,
          [mergedClasses.clear ?? ""]: true,
        }),
      },
    );
  }, [handleClearPointer, mergedClasses.clear, listboxPalette?.clear]);

  const emptyMessage =
    autocompleteMerged.emptyMessage ?? resolveMessage("No options");
  const loadingMessage =
    autocompleteMerged.loadingMessage ?? resolveMessage("Loading...");
  const hideEmptyMessage = autocompleteMerged.hideEmptyMessage === true;

  const listboxProps = useMemo(() => {
    return {
      multiple,
      listboxId,
      isSelected,
      showFooter,
      emptyMessage,
      loadingMessage,
      hideEmptyMessage,
      highlightedIndex,
      loading: isLoading,
      onApply: handleApply,
      onCancel: handleCancel,
      disableAutoFocus: true,
      overlay: props.overlay,
      entries: visibleEntries,
      options: visibleOptions,
      maxHeight: props.maxHeight,
      size: formField.merged.size,
      error: formField.invalidated,
      color: formField.merged.color,
      labelledBy: formField.controlId,
      rounded: formField.merged.rounded,
      virtual: autocompleteMerged.virtual,
      disableMaxHeight: props.disableMaxHeight === true,
      onRegisteredOptionsChange: handleRegisteredOptionsChange,
      ...props.customProps?.listbox,
    };
  }, [
    multiple,
    isLoading,
    listboxId,
    isSelected,
    showFooter,
    emptyMessage,
    handleApply,
    handleCancel,
    loadingMessage,
    visibleEntries,
    autocompleteMerged.virtual,
    visibleOptions,
    props.overlay,
    props.maxHeight,
    hideEmptyMessage,
    highlightedIndex,
    formField.controlId,
    formField.invalidated,
    formField.merged.size,
    formField.merged.color,
    props.disableMaxHeight,
    formField.merged.rounded,
    props.customProps?.listbox,
    handleRegisteredOptionsChange,
  ]);

  return {
    open,
    slots,
    hasValue,
    multiple,
    listboxId,
    formField,
    isLoading,
    clearable,
    clearBind,
    isSelected,
    clearValue,
    removeChip,
    triggerBind,
    selectOption,
    containerRef,
    listboxProps,
    emptyMessage,
    clearIconSize,
    mergedClasses,
    showClearIcon,
    loadingMessage,
    visibleOptions,
    isSearchActive,
    selectedOptions,
    highlightedIndex,
    hideEmptyMessage,
    handleOpenChange,
    children: autocompleteMerged.children,
  };
}
