// ** External Imports
import { isNil } from "es-toolkit/compat";
import type { FormEvent, KeyboardEvent, RefObject } from "react";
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
  resolveSelectAsyncDebounce,
  resolveSelectAsyncOptions,
  selectValuesEqual,
  type ListboxEntry,
  type SelectAsyncSearch,
} from "@bridge-ui/core/Domain";
import { adjustAutosizeTextareaHeight } from "@bridge-ui/core/Utils";

// ** Local Imports
import { collectComposedListboxOptions } from "@/Components/Listbox/collectComposedListboxOptions";
import { useListboxNavigation } from "@/Components/Listbox/hooks/useListboxNavigation";
import type {
  SelectCallbacks,
  SelectOption,
  SelectOwnProps,
  SelectProps,
  SelectValue,
} from "@/Components/Select/select.types";
import { derived } from "@/Utils";

/**
 * Value held by a listbox field: one value, or a list when `multiple`.
 */
export type SelectBaseModel = SelectProps["value"];

/**
 * Options for {@link useSelectBase}.
 */
export type UseSelectBaseOptions = Pick<
  SelectCallbacks,
  | "onOpen"
  | "onApply"
  | "onClear"
  | "onClose"
  | "onCancel"
  | "onChange"
  | "onSearch"
  | "onSelect"
  | "onDeselect"
> &
  Pick<
    SelectOwnProps,
    | "loading"
    | "options"
    | "children"
    | "disabled"
    | "readonly"
    | "asyncData"
    | "flipOptions"
    | "optionLabel"
    | "optionValue"
    | "minItemsForSearch"
    | "optionDescription"
  > & {
    /**
     * Uncontrolled initial value.
     */
    defaultValue?: SelectBaseModel;

    /**
     * Whether several values can be selected.
     */
    multiple: boolean;

    /**
     * Turns the typed text into a value to commit when the menu closes
     * (Tab, click away) or Enter has no highlighted option. Return `null` to
     * commit nothing. When omitted, typed text is never committed.
     */
    resolveFreeText?: (
      query: string,
      selectedValues: SelectValue[],
      multiple: boolean,
    ) => SelectBaseModel;

    /**
     * Whether the trigger filters the options while open, regardless of
     * their count.
     */
    searchable: boolean;

    /**
     * Whether selections are drafted and committed with Apply / Cancel.
     */
    showFooter: boolean;

    /**
     * The trigger input or textarea.
     */
    triggerRef: RefObject<null | HTMLInputElement | HTMLTextAreaElement>;

    /**
     * Controlled value. `undefined` means uncontrolled.
     */
    value?: SelectBaseModel;
  };

/**
 * State and behavior shared by Select and Autocomplete: options (static,
 * async, composed), selection, search, highlight, open / close, draft
 * values with Apply / Cancel, clear and chip removal.
 */
export function useSelectBase(options: UseSelectBaseOptions) {
  const listboxId = useId();

  const {
    value,
    onOpen,
    loading,
    onApply,
    onClear,
    onClose,
    children,
    disabled,
    multiple,
    onCancel,
    onChange,
    onSearch,
    onSelect,
    readonly,
    asyncData,
    onDeselect,
    searchable,
    showFooter,
    triggerRef,
    flipOptions,
    optionLabel,
    optionValue,
    defaultValue,
    resolveFreeText,
    minItemsForSearch,
    optionDescription,
    options: optionsInput,
  } = options;

  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [asyncLoading, setAsyncLoading] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [draftValues, setDraftValues] = useState<SelectValue[]>([]);
  const [asyncOptions, setAsyncOptions] = useState<SelectOption[]>([]);
  const [resolvedSelected, setResolvedSelected] = useState<SelectOption[]>([]);

  const [registeredOptions, setRegisteredOptions] = useState<SelectOption[]>(
    [],
  );

  const [uncontrolledValue, setUncontrolledValue] =
    useState<SelectBaseModel>(defaultValue);

  const asyncRequestIdRef = useRef(0);
  const asyncSearchRef = useRef<null | SelectAsyncSearch>(null);

  const isControlled = value !== undefined;
  const modelValue = isControlled ? value : uncontrolledValue;

  const optionKeys = useMemo(() => {
    return {
      optionLabel: optionLabel ?? "label",
      optionValue: optionValue ?? "value",
      optionDescription: optionDescription ?? "description",
    };
  }, [optionLabel, optionValue, optionDescription]);

  const staticEntries = useMemo(() => {
    return normalizeListboxEntries(optionsInput, optionKeys);
  }, [optionKeys, optionsInput]);

  const staticOptions = useMemo(() => {
    return flattenListboxOptions(staticEntries);
  }, [staticEntries]);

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

  const hasComposedChildren = !isNil(children);

  const composedOptionsFromChildren = useMemo(() => {
    return collectComposedListboxOptions(children);
  }, [children]);

  const resolvedEntries = useMemo((): ListboxEntry[] => {
    if (hasComposedChildren) {
      return [];
    }

    if (asyncOptions.length > 0) {
      const asyncEntries = normalizeListboxEntries(asyncOptions, optionKeys);

      if (flipOptions) {
        return [...asyncEntries].reverse();
      }

      return asyncEntries;
    }

    if (flipOptions) {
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
    flipOptions,
    asyncOptions,
    staticEntries,
    hasComposedChildren,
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
    if (multiple) {
      return Array.isArray(modelValue) ? modelValue : [];
    }

    return !isNil(modelValue) && modelValue !== ""
      ? [modelValue as SelectValue]
      : [];
  }, [multiple, modelValue]);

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

  const isAsync = derived(() => {
    return Boolean(asyncData);
  });

  const isSearchEnabled = derived(() => {
    return (
      isAsync || searchable || staticOptions.length >= (minItemsForSearch ?? 11)
    );
  });

  const isSearchActive = derived(() => {
    return open && isSearchEnabled;
  });

  const isLoading = derived(() => {
    return Boolean(loading) || asyncLoading;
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
    return readonly || disabled ? true : !isSearchActive;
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
    (next: SelectBaseModel) => {
      if (!isControlled) {
        setUncontrolledValue(next);
      }
    },
    [isControlled],
  );

  const emitChange = useCallback(
    (next: SelectBaseModel) => {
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
      if (!asyncData) {
        return;
      }

      // Only the latest request may write: an older one that resolves last
      // would show the results of a previous query.
      const requestId = ++asyncRequestIdRef.current;

      setAsyncLoading(true);

      try {
        const { options, resolvedSelected: resolved } =
          await resolveSelectAsyncOptions(
            asyncData,
            query,
            selectedValues,
            (items) => normalizeSelectOptions(items, optionKeys),
          );

        if (requestId !== asyncRequestIdRef.current) {
          return;
        }

        if (resolved.length > 0) {
          setResolvedSelected(resolved);
        }

        setAsyncOptions(options);
      } finally {
        if (requestId === asyncRequestIdRef.current) {
          setAsyncLoading(false);
        }
      }
    },
    [asyncData, optionKeys, selectedValues],
  );

  /**
   * Commits the value `resolveFreeText` makes of the typed text. Returns
   * whether a value was committed. `refocus` puts the focus back on the
   * trigger in multiple mode (Enter), never when the user is leaving.
   */
  const commitTypedValue = useCallback(
    (commitOptions?: { refocus?: boolean }) => {
      if (!resolveFreeText) {
        return false;
      }

      const next = resolveFreeText(searchQuery, selectedValues, multiple);

      if (isNil(next)) {
        return false;
      }

      setModel(next);
      emitChange(next);

      if (multiple) {
        requestAnimationFrame(() => {
          adjustHeight(triggerRef.current as HTMLTextAreaElement);

          if (commitOptions?.refocus) {
            triggerRef.current?.focus({ preventScroll: true });
          }
        });
      }

      return true;
    },
    [
      multiple,
      setModel,
      emitChange,
      triggerRef,
      searchQuery,
      adjustHeight,
      selectedValues,
      resolveFreeText,
    ],
  );

  const closeMenu = useCallback(
    (closeOptions?: { commitFreeText?: boolean }) => {
      asyncSearchRef.current?.cancel();

      if (open && closeOptions?.commitFreeText) {
        commitTypedValue();
      }

      setOpen((current) => {
        if (!current) {
          return current;
        }

        onClose?.();

        return false;
      });
      setSearchQuery("");
      setHighlightedIndex(-1);
    },
    [open, onClose, commitTypedValue],
  );

  const commitFreeText = useCallback(() => {
    if (!commitTypedValue({ refocus: true })) {
      return false;
    }

    setSearchQuery("");
    setHighlightedIndex(-1);

    if (!multiple) {
      closeMenu();
    }

    return true;
  }, [multiple, closeMenu, commitTypedValue]);

  const openMenu = useCallback(() => {
    if (disabled || readonly || open) {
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

    if (isAsync && asyncData) {
      asyncSearchRef.current?.searchImmediate("");
    }
  }, [
    open,
    onOpen,
    isAsync,
    disabled,
    readonly,
    asyncData,
    selectedValues,
    resolvedOptions,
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
            onSelect?.(option);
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
        onSelect?.(option);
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
          onSelect?.(option);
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
      onSelect?.(option);
      closeMenu();
    },
    [
      multiple,
      onSelect,
      setModel,
      closeMenu,
      emitChange,
      onDeselect,
      triggerRef,
      showFooter,
      draftValues,
      adjustHeight,
      selectedValues,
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

      if (disabled || readonly) {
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
    [onClear, disabled, multiple, readonly, setModel, closeMenu, emitChange],
  );

  const removeChip = useCallback(
    (
      option: SelectOption,
      event: { preventDefault: () => void; stopPropagation: () => void },
    ) => {
      event.preventDefault();
      event.stopPropagation();

      if (!multiple || disabled || readonly) {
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
      disabled,
      multiple,
      readonly,
      setModel,
      emitChange,
      onDeselect,
      triggerRef,
      adjustHeight,
      selectedValues,
    ],
  );

  /**
   * Selects the highlighted option. Returns whether there was one.
   */
  const selectHighlighted = useCallback(() => {
    const option = navigation.getHighlightedOption();

    if (!option) {
      return false;
    }

    selectOption(option);

    return true;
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
      if (disabled || readonly) {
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
          dismiss: () => closeMenu(),
          moveHighlight: navigation.moveHighlight,
          highlightLast: navigation.highlightLast,
          highlightFirst: navigation.highlightFirst,
          tabOut: () => closeMenu({ commitFreeText: true }),
          commitHighlighted: () => {
            if (!selectHighlighted()) {
              commitFreeText();
            }
          },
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
      disabled,
      multiple,
      openMenu,
      readonly,
      closeMenu,
      navigation,
      removeChip,
      searchQuery,
      commitFreeText,
      selectedOptions,
      selectHighlighted,
    ],
  );

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next) {
        openMenu();
      } else {
        closeMenu({ commitFreeText: true });
      }
    },
    [openMenu, closeMenu],
  );

  const resolveSelectedOptions = useCallback(async () => {
    if (!asyncData?.resolve || selectedValues.length === 0) {
      return;
    }

    setResolvedSelected(
      normalizeSelectOptions(
        await asyncData.resolve(selectedValues),
        optionKeys,
      ),
    );
  }, [asyncData, optionKeys, selectedValues]);

  useEffect(() => {
    if (!isAsync || !asyncData) {
      asyncSearchRef.current?.cancel();
      asyncSearchRef.current = null;
      return;
    }

    const search = createSelectAsyncSearch(
      (query) => void fetchAsyncOptions(query),
      resolveSelectAsyncDebounce(asyncData),
    );

    asyncSearchRef.current = search;

    return () => search.cancel();
  }, [isAsync, asyncData, fetchAsyncOptions]);

  useEffect(() => {
    adjustHeight(triggerRef.current as null | HTMLTextAreaElement);
  }, [open, multiple, triggerRef, adjustHeight]);

  useEffect(() => {
    void resolveSelectedOptions();
  }, [resolveSelectedOptions]);

  useEffect(() => {
    setAsyncOptions([]);
    void resolveSelectedOptions();
  }, [asyncData, resolveSelectedOptions]);

  return {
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
  };
}
