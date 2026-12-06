// ** External Imports
import { get, isNil } from "es-toolkit/compat";
import type { FormEvent, KeyboardEvent, MouseEvent, RefObject } from "react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

// ** Core Imports
import {
  createSelectAsyncSearch,
  filterListboxEntries,
  findSelectedListboxOptionIndex,
  flattenListboxOptions,
  handleSelectTriggerKeyDown,
  mergeListboxOptionsByValue,
  normalizeListboxEntries,
  normalizeSelectOptions,
  resolveFieldOverlay,
  resolveSelectAsyncDebounce,
  resolveSelectAsyncOptions,
  selectValuesEqual,
  type ListboxEntry,
  type SelectAsyncSearch,
} from "@bridge-ui/core/Domain";
import { listboxColorProps as colorProps } from "@bridge-ui/core/Tokens";
import {
  adjustAutosizeTextareaHeight,
  cn,
  getColorToken,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import type { FormFieldOwnProps } from "@/Components/FormField/formField.types";
import {
  formFieldBridgeKeys,
  useFormField,
} from "@/Components/FormField/hooks/useFormField";
import { collectComposedListboxOptions } from "@/Components/Listbox/collectComposedListboxOptions";
import { useListboxNavigation } from "@/Components/Listbox/hooks/useListboxNavigation";
import type {
  SelectClasses,
  SelectCustomProps,
  SelectOption,
  SelectOwnProps,
  SelectProps,
  SelectValue,
} from "@/Components/Select/select.types";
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

const selectBridgeKeys = [
  "classes",
  "loading",
  "options",
  "overlay",
  "children",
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
] as const satisfies readonly (keyof SelectOwnProps)[];

type SelectRegistryProps = Pick<SelectOwnProps, "classes">;

export function useSelect(
  props: SelectProps,
  triggerRef: RefObject<null | HTMLInputElement | HTMLTextAreaElement>,
) {
  const listboxId = useId();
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
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<null | HTMLElement>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [draftValues, setDraftValues] = useState<SelectValue[]>([]);

  const [asyncLoading, setAsyncLoading] = useState(false);
  const asyncSearchRef = useRef<null | SelectAsyncSearch>(null);
  const [asyncOptions, setAsyncOptions] = useState<SelectOption[]>([]);
  const [resolvedSelected, setResolvedSelected] = useState<SelectOption[]>([]);
  const [uncontrolledValue, setUncontrolledValue] =
    useState<SelectProps["value"]>(defaultValue);

  const isControlled = valueProp !== undefined;
  const modelValue = isControlled ? valueProp : uncontrolledValue;

  const { inheritedAttrs, componentProps: selectMerged } = splitComponentProps<
    SelectOwnProps,
    typeof selectBridgeKeys
  >({
    bridgeKeys: selectBridgeKeys,
    props: propsForSplit as SelectOwnProps,
  });

  const { components, entry: bridgeSelect } = useBridgeUIComponent<
    SelectRegistryProps,
    "Select"
  >({
    chrome: "FormField",
    componentName: "Select",
    props: { classes: selectMerged.classes },
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<SelectClasses>({
    entry: bridgeSelect,
    props: { classes: selectMerged.classes },
  });

  const multiple = Boolean(selectMerged.multiple);

  const optionKeys = useMemo(() => {
    return {
      optionLabel: selectMerged.optionLabel ?? "label",
      optionValue: selectMerged.optionValue ?? "value",
      optionDescription: selectMerged.optionDescription ?? "description",
    };
  }, [
    selectMerged.optionLabel,
    selectMerged.optionValue,
    selectMerged.optionDescription,
  ]);

  const staticEntries = useMemo(() => {
    return normalizeListboxEntries(selectMerged.options, optionKeys);
  }, [optionKeys, selectMerged.options]);

  const staticOptions = useMemo(() => {
    return flattenListboxOptions(staticEntries);
  }, [staticEntries]);

  const [registeredOptions, setRegisteredOptions] = useState<SelectOption[]>(
    [],
  );

  const handleRegisteredOptionsChange = useCallback(
    (options: SelectOption[]) => {
      if (options.length === 0) {
        return;
      }

      setRegisteredOptions((current) => {
        if (
          current.length === options.length &&
          current.every((option, index) => {
            const next = options[index];

            return (
              option.label === next?.label &&
              option.description === next?.description &&
              String(option.value) === String(next?.value) &&
              Boolean(option.disabled) === Boolean(next?.disabled)
            );
          })
        ) {
          return current;
        }

        return options;
      });
    },
    [],
  );

  const hasComposedChildren = !isNil(selectMerged.children);

  const composedOptionsFromChildren = useMemo(() => {
    return collectComposedListboxOptions(selectMerged.children);
  }, [selectMerged.children]);

  const resolvedEntries = useMemo((): ListboxEntry[] => {
    if (hasComposedChildren) {
      return [];
    }

    if (asyncOptions.length > 0) {
      const asyncEntries = normalizeListboxEntries(asyncOptions, optionKeys);

      if (selectMerged.flipOptions) {
        return [...asyncEntries].reverse();
      }

      return asyncEntries;
    }

    if (selectMerged.flipOptions) {
      return [...staticEntries].reverse().map((entry) => {
        if (entry.type === "section") {
          return { ...entry, options: [...entry.options].reverse() };
        }

        return entry;
      });
    }

    return staticEntries;
  }, [
    optionKeys,
    asyncOptions,
    staticEntries,
    hasComposedChildren,
    selectMerged.flipOptions,
  ]);

  const resolvedOptions = useMemo(() => {
    if (hasComposedChildren) {
      return mergeListboxOptionsByValue(
        registeredOptions,
        composedOptionsFromChildren,
      );
    }

    return flattenListboxOptions(resolvedEntries);
  }, [
    resolvedEntries,
    registeredOptions,
    hasComposedChildren,
    composedOptionsFromChildren,
  ]);

  const selectedValues = useMemo((): SelectValue[] => {
    const value = modelValue;

    if (multiple) {
      return Array.isArray(value) ? value : [];
    }

    return !isNil(value) && value !== "" ? [value as SelectValue] : [];
  }, [multiple, modelValue]);

  const resolvedOverlay = derived(() => {
    return resolveFieldOverlay(selectMerged.overlay, breakpoint.mobile);
  });

  const showFooter = useFieldShowFooter({
    chrome: "FormField",
    componentName: "Select",
    overlay: resolvedOverlay,
    showFooter: selectMerged.showFooter,
  });

  const activeValues = derived(() => {
    return showFooter ? draftValues : selectedValues;
  });

  const selectedOptions = useMemo(() => {
    const map = new Map<SelectValue, SelectOption>();

    for (const option of [...resolvedOptions, ...resolvedSelected]) {
      map.set(option.value, option);
    }

    return selectedValues.map((value) => {
      return (
        map.get(value) ?? {
          value,
          label: String(value),
        }
      );
    });
  }, [selectedValues, resolvedOptions, resolvedSelected]);

  const hasValue = derived(() => {
    return selectedValues.length > 0;
  });

  const clearable = derived(() => {
    return selectMerged.clearable === true;
  });

  const isAsync = derived(() => {
    return Boolean(selectMerged.asyncData);
  });

  const isSearchEnabled = derived(() => {
    return (
      isAsync ||
      selectMerged.searchable ||
      staticOptions.length >= (selectMerged.minItemsForSearch ?? 11)
    );
  });

  const isSearchActive = derived(() => {
    return open && isSearchEnabled;
  });

  const isLoading = derived(() => {
    return Boolean(selectMerged.loading) || asyncLoading;
  });

  const visibleEntries = useMemo(() => {
    if (hasComposedChildren) {
      return [];
    }

    if (!isSearchActive || !searchQuery.trim()) {
      return resolvedEntries;
    }

    const query = searchQuery.trim().toLowerCase();

    return filterListboxEntries(resolvedEntries, (option) => {
      return option.label.toLowerCase().includes(query);
    });
  }, [searchQuery, isSearchActive, resolvedEntries, hasComposedChildren]);

  const visibleOptions = useMemo(() => {
    if (hasComposedChildren) {
      return registeredOptions;
    }

    return flattenListboxOptions(visibleEntries);
  }, [visibleEntries, registeredOptions, hasComposedChildren]);

  const navigation = useListboxNavigation(
    visibleOptions,
    highlightedIndex,
    setHighlightedIndex,
    listboxId,
  );

  const triggerReadonly = derived(() => {
    return props.readonly || props.disabled ? true : !isSearchActive;
  });

  const displayValue = useMemo(() => {
    if (isSearchActive) {
      return searchQuery;
    }

    if (multiple) {
      return searchQuery;
    }

    return selectedOptions[0]?.label ?? "";
  }, [multiple, searchQuery, isSearchActive, selectedOptions]);

  const setModel = useCallback(
    (next: SelectProps["value"]) => {
      if (!isControlled) {
        setUncontrolledValue(next);
      }
    },
    [isControlled],
  );

  const emitChange = useCallback(
    (next: SelectProps["value"]) => {
      if (multiple) {
        const value = Array.isArray(next) ? next : [];
        onChange?.(value);

        return;
      }

      const value = (next ?? "") as SelectValue;
      onChange?.(value);
    },
    [multiple, onChange],
  );

  const isSelected = useCallback(
    (value: SelectValue) => {
      return activeValues.some((item) => selectValuesEqual(item, value));
    },
    [activeValues],
  );

  const adjustHeight = useCallback(
    (element: null | HTMLTextAreaElement) => {
      if (!element || !multiple) {
        return;
      }

      adjustAutosizeTextareaHeight(element);
    },
    [multiple],
  );

  const fetchAsyncOptions = useCallback(
    async (query: string) => {
      const asyncData = selectMerged.asyncData;

      if (!asyncData) {
        return;
      }

      setAsyncLoading(true);

      try {
        const { options, resolvedSelected: resolved } =
          await resolveSelectAsyncOptions(
            asyncData,
            query,
            selectedValues,
            (items) => normalizeSelectOptions(items, optionKeys),
          );

        if (resolved.length > 0) {
          setResolvedSelected(resolved);
        }

        setAsyncOptions(options);
      } finally {
        setAsyncLoading(false);
      }
    },
    [optionKeys, selectedValues, selectMerged.asyncData],
  );

  const closeMenu = useCallback(() => {
    asyncSearchRef.current?.cancel();

    setOpen((current) => {
      if (!current) {
        return current;
      }

      onClose?.();

      return false;
    });
    setSearchQuery("");
    setHighlightedIndex(-1);
  }, [onClose]);

  const openMenu = useCallback(() => {
    if (props.disabled || props.readonly || open) {
      return;
    }

    setDraftValues(selectedValues);
    setOpen(true);
    setSearchQuery("");
    setHighlightedIndex(
      findSelectedListboxOptionIndex(resolvedOptions, (value) =>
        selectedValues.some((item) => selectValuesEqual(item, value)),
      ),
    );
    onOpen?.();

    if (isAsync && selectMerged.asyncData) {
      asyncSearchRef.current?.searchImmediate("");
    }
  }, [
    open,
    onOpen,
    isAsync,
    props.disabled,
    props.readonly,
    selectedValues,
    resolvedOptions,
    selectMerged.asyncData,
  ]);

  const selectOption = useCallback(
    (option: SelectOption) => {
      if (option.disabled) {
        return;
      }

      if (showFooter) {
        if (multiple) {
          const current = [...draftValues];
          const index = current.findIndex((value) =>
            selectValuesEqual(value, option.value),
          );

          if (index >= 0) {
            current.splice(index, 1);
            onDeselect?.(option);
          } else {
            current.push(option.value);
            onSelectCallback?.(option);
          }

          setDraftValues(current);
          setSearchQuery("");
          setHighlightedIndex(-1);

          requestAnimationFrame(() => {
            triggerRef.current?.focus({ preventScroll: true });
          });

          return;
        }

        setDraftValues([option.value]);
        onSelectCallback?.(option);
        setSearchQuery("");
        setHighlightedIndex(-1);

        return;
      }

      if (multiple) {
        const current = [...selectedValues];
        const index = current.findIndex((value) =>
          selectValuesEqual(value, option.value),
        );

        if (index >= 0) {
          current.splice(index, 1);
          onDeselect?.(option);
        } else {
          current.push(option.value);
          onSelectCallback?.(option);
        }

        setModel(current);
        emitChange(current);
        setSearchQuery("");
        setHighlightedIndex(-1);

        requestAnimationFrame(() => {
          adjustHeight(triggerRef.current as HTMLTextAreaElement);
          triggerRef.current?.focus({ preventScroll: true });
        });

        return;
      }

      setModel(option.value);
      emitChange(option.value);
      onSelectCallback?.(option);
      closeMenu();
    },
    [
      multiple,
      setModel,
      closeMenu,
      emitChange,
      onDeselect,
      triggerRef,
      showFooter,
      draftValues,
      adjustHeight,
      selectedValues,
      onSelectCallback,
    ],
  );

  const handleApply = useCallback(() => {
    if (multiple) {
      setModel(draftValues);
      emitChange(draftValues);
    } else {
      const next = draftValues[0] ?? null;
      setModel(next);
      emitChange(next);
    }

    closeMenu();

    onApply?.();
  }, [onApply, multiple, setModel, closeMenu, emitChange, draftValues]);

  const handleCancel = useCallback(() => {
    setDraftValues(selectedValues);

    closeMenu();

    onCancel?.();
  }, [onCancel, closeMenu, selectedValues]);

  const clearValue = useCallback(
    (event?: { preventDefault: () => void; stopPropagation: () => void }) => {
      event?.preventDefault();
      event?.stopPropagation();

      if (props.disabled || props.readonly) {
        return;
      }

      if (multiple) {
        setModel([]);
        emitChange([]);
      } else {
        setModel(null);
        emitChange(null);
      }

      onClear?.();
      closeMenu();
    },
    [
      onClear,
      multiple,
      setModel,
      closeMenu,
      emitChange,
      props.disabled,
      props.readonly,
    ],
  );

  const removeChip = useCallback(
    (
      option: SelectOption,
      event: { preventDefault: () => void; stopPropagation: () => void },
    ) => {
      event.preventDefault();
      event.stopPropagation();

      if (!multiple || props.disabled || props.readonly) {
        return;
      }

      const current = selectedValues.filter(
        (value) => !selectValuesEqual(value, option.value),
      );

      setModel(current);
      emitChange(current);
      onDeselect?.(option);

      requestAnimationFrame(() => {
        adjustHeight(triggerRef.current as HTMLTextAreaElement);
      });
    },
    [
      multiple,
      setModel,
      emitChange,
      onDeselect,
      triggerRef,
      adjustHeight,
      props.disabled,
      props.readonly,
      selectedValues,
    ],
  );

  const selectHighlighted = useCallback(() => {
    const option = navigation.getHighlightedOption();

    if (option) {
      selectOption(option);
    }
  }, [navigation, selectOption]);

  const handleTriggerInput = useCallback(
    (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const target = event.currentTarget;

      setSearchQuery(target.value);
      onSearch?.(target.value);

      if (!open) {
        openMenu();
      }

      navigation.resetHighlight();

      if (isAsync) {
        asyncSearchRef.current?.searchDebounced(target.value);
      }
    },
    [open, isAsync, onSearch, openMenu, navigation],
  );

  const handleTriggerKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (props.disabled || props.readonly) {
        return;
      }

      handleSelectTriggerKeyDown(
        event,
        {
          open: open,
          multiple: multiple,
          searchQuery: searchQuery,
          selectedCount: selectedOptions.length,
        },
        {
          open: openMenu,
          tabOut: () => closeMenu(),
          dismiss: () => closeMenu(),
          commitHighlighted: selectHighlighted,
          moveHighlight: navigation.moveHighlight,
          highlightLast: navigation.highlightLast,
          highlightFirst: navigation.highlightFirst,
          removeLastSelected: () => {
            const last = selectedOptions.at(-1);

            if (last) {
              removeChip(last, event);
            }
          },
        },
      );
    },
    [
      open,
      multiple,
      openMenu,
      closeMenu,
      navigation,
      removeChip,
      searchQuery,
      props.disabled,
      props.readonly,
      selectedOptions,
      selectHighlighted,
    ],
  );

  const handleClearPointer = useCallback((event: MouseEvent) => {
    event.preventDefault();
  }, []);

  const handleContainerClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (props.disabled || props.readonly) {
        return;
      }

      const target = event.target as HTMLElement;

      if (target.closest("[data-select-clear]")) {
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
      (formFieldCustom.customProps ?? {}) as SelectCustomProps;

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
      componentName: "Select",
      likeInput: () => multiple,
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
      get(components, ["Select", "tokens", "listbox", "color"]),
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
          multiple && hasValue && !selectMerged.persistentPlaceholder
            ? undefined
            : selectMerged.placeholder,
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
    selectMerged.placeholder,
    selectMerged.persistentPlaceholder,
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
        "data-select-clear": true,
        onMouseDown: handleClearPointer,
        className: cn({
          "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors duration-150": true,
          [listboxPalette?.clear ?? ""]: true,
          [mergedClasses.clear ?? ""]: true,
        }),
      },
    );
  }, [handleClearPointer, mergedClasses.clear, listboxPalette?.clear]);

  const resolveSelectedOptions = useCallback(async () => {
    const asyncData = selectMerged.asyncData;

    if (!asyncData?.resolve || selectedValues.length === 0) {
      return;
    }

    setResolvedSelected(
      normalizeSelectOptions(
        await asyncData.resolve(selectedValues),
        optionKeys,
      ),
    );
  }, [optionKeys, selectedValues, selectMerged.asyncData]);

  useEffect(() => {
    if (!isAsync || !selectMerged.asyncData) {
      asyncSearchRef.current?.cancel();
      asyncSearchRef.current = null;
      return;
    }

    const search = createSelectAsyncSearch(
      (query) => void fetchAsyncOptions(query),
      resolveSelectAsyncDebounce(selectMerged.asyncData),
    );

    asyncSearchRef.current = search;

    return () => search.cancel();
  }, [isAsync, fetchAsyncOptions, selectMerged.asyncData]);

  useEffect(() => {
    adjustHeight(triggerRef.current as null | HTMLTextAreaElement);
  }, [open, multiple, triggerRef, adjustHeight]);

  useEffect(() => {
    void resolveSelectedOptions();
  }, [resolveSelectedOptions]);

  useEffect(() => {
    setAsyncOptions([]);
    void resolveSelectedOptions();
  }, [resolveSelectedOptions, selectMerged.asyncData]);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next) {
        openMenu();
      } else {
        closeMenu();
      }
    },
    [openMenu, closeMenu],
  );

  const emptyMessage =
    selectMerged.emptyMessage ?? resolveMessage("No options");
  const loadingMessage =
    selectMerged.loadingMessage ?? resolveMessage("Loading...");
  const hideEmptyMessage = selectMerged.hideEmptyMessage === true;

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
    children: selectMerged.children,
  };
}
