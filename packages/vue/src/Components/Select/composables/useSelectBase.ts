// ** External Imports
import { isNil, isObjectLike, isSymbol } from "es-toolkit/compat";
import {
  Comment,
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  Text,
  toValue,
  useId,
  useSlots,
  watch,
  type MaybeRefOrGetter,
  type Ref,
  type SetupContext,
} from "vue";

// ** Core Imports
import {
  createSelectAsyncSearch,
  filterListboxEntries,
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
import { useListboxNavigation } from "@/Components/Listbox/composables/useListboxNavigation";
import type {
  SelectEmits,
  SelectOption,
  SelectOwnProps,
  SelectValue,
} from "@/Components/Select/select.types";
import { hasNamedSlot } from "@/Utils";

/**
 * Value held by a listbox field: one value, or a list when `multiple`.
 */
export type SelectBaseModel = null | undefined | SelectValue | SelectValue[];

/**
 * Behavior settings read reactively by {@link useSelectBase}.
 */
export type SelectBaseConfig = Pick<
  SelectOwnProps,
  | "loading"
  | "options"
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
   * Whether several values can be selected.
   */
  multiple: boolean;

  /**
   * Whether the trigger filters the options while open, regardless of
   * their count.
   */
  searchable: boolean;
};

/**
 * Options for {@link useSelectBase}.
 */
export type UseSelectBaseOptions = {
  /**
   * Behavior settings (usually built from the merged props).
   */
  config: MaybeRefOrGetter<SelectBaseConfig>;

  /**
   * Options declared with option components in the default slot.
   */
  declarativeOptions: Ref<SelectOption[]>;

  /**
   * Emits the listbox field events.
   */
  emit: SetupContext<SelectEmits>["emit"];

  /**
   * The bound value (`defineModel()`).
   */
  model: Ref<SelectBaseModel>;

  /**
   * Name of the option component (`"SelectOption"`). Any other node in
   * the default slot makes it a composed list.
   */
  optionComponentName: string;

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
   * Whether selections are drafted and committed with Apply / Cancel.
   */
  showFooter: Ref<boolean>;

  /**
   * The trigger input or textarea.
   */
  triggerRef: Ref<null | HTMLInputElement | HTMLTextAreaElement>;
};

/**
 * State and behavior shared by Select and Autocomplete: options (static,
 * async, composed), selection, search, highlight, open / close, draft
 * values with Apply / Cancel, clear and chip removal.
 */
export function useSelectBase(options: UseSelectBaseOptions) {
  const slots = useSlots();
  const listboxId = useId();
  const { emit, model, triggerRef, showFooter, declarativeOptions } = options;

  const open = ref(false);
  const searchQuery = ref("");
  const asyncLoading = ref(false);
  const highlightedIndex = ref(-1);
  const draftValues = ref<SelectValue[]>([]);
  const asyncOptions = ref<SelectOption[]>([]);
  const resolvedSelected = ref<SelectOption[]>([]);
  const registeredOptions = ref<SelectOption[]>([]);

  let asyncRequestId = 0;
  let asyncSearch: null | SelectAsyncSearch = null;

  const config = computed(() => {
    return toValue(options.config);
  });

  const multiple = computed(() => {
    return config.value.multiple;
  });

  const optionKeys = computed(() => {
    return {
      optionLabel: config.value.optionLabel ?? "label",
      optionValue: config.value.optionValue ?? "value",
      optionDescription: config.value.optionDescription ?? "description",
    };
  });

  const staticEntries = computed(() => {
    if (declarativeOptions.value.length > 0) {
      return declarativeOptions.value.map((option) => ({
        option,
        type: "option" as const,
      }));
    }

    return normalizeListboxEntries(config.value.options, optionKeys.value);
  });

  const staticOptions = computed(() => {
    return flattenListboxOptions(staticEntries.value);
  });

  function isOptionNode(node: unknown): boolean {
    if (!isObjectLike(node)) {
      return false;
    }

    const type = (node as { type?: unknown }).type;

    if (!isObjectLike(type)) {
      return false;
    }

    const name = (type as { __name?: string; name?: string }).name;
    const scriptName = (type as { __name?: string }).__name;

    return (
      name === options.optionComponentName ||
      scriptName === options.optionComponentName
    );
  }

  function defaultSlotIsComposedList() {
    if (!hasNamedSlot(slots, "default")) {
      return false;
    }

    const nodes = slots.default?.({}) ?? [];

    return nodes.some((node) => {
      if (!isObjectLike(node)) {
        return false;
      }

      const type = (node as { type?: unknown }).type;

      if (type === Comment || type === Text || type === undefined) {
        return false;
      }

      if (isSymbol(type)) {
        return false;
      }

      return !isOptionNode(node);
    });
  }

  const hasComposedList = computed(() => {
    return defaultSlotIsComposedList();
  });

  const composedOptionsFromSlot = computed(() => {
    if (!hasComposedList.value) {
      return [];
    }

    return collectComposedListboxOptions(slots.default?.({}) ?? []);
  });

  const resolvedEntries = computed((): ListboxEntry[] => {
    if (hasComposedList.value) {
      return [];
    }

    if (asyncOptions.value.length > 0) {
      const asyncEntries = normalizeListboxEntries(
        asyncOptions.value,
        optionKeys.value,
      );

      if (config.value.flipOptions) {
        return [...asyncEntries].reverse();
      }

      return asyncEntries;
    }

    if (config.value.flipOptions) {
      return [...staticEntries.value].reverse().map((entry) => {
        if (entry.type === "section") {
          return { ...entry, options: [...entry.options].reverse() };
        }

        return entry;
      });
    }

    return staticEntries.value;
  });

  const resolvedOptions = computed(() => {
    if (hasComposedList.value) {
      return mergeListboxOptionsByValue(
        registeredOptions.value,
        composedOptionsFromSlot.value,
      );
    }

    return flattenListboxOptions(resolvedEntries.value);
  });

  const selectedValues = computed((): SelectValue[] => {
    const value = model.value;

    if (multiple.value) {
      return Array.isArray(value) ? value : [];
    }

    return !isNil(value) && value !== "" ? [value as SelectValue] : [];
  });

  const activeValues = computed(() => {
    return showFooter.value ? draftValues.value : selectedValues.value;
  });

  const selectedOptions = computed(() => {
    const map = new Map<SelectValue, SelectOption>();

    for (const option of [
      ...resolvedOptions.value,
      ...resolvedSelected.value,
    ]) {
      map.set(option.value, option);
    }

    return selectedValues.value.map((value) => {
      return (
        map.get(value) ?? {
          value,
          label: String(value),
        }
      );
    });
  });

  const hasValue = computed(() => {
    return selectedValues.value.length > 0;
  });

  const isAsync = computed(() => {
    return Boolean(config.value.asyncData);
  });

  const isSearchEnabled = computed(() => {
    if (isAsync.value || config.value.searchable) {
      return true;
    }

    const min = config.value.minItemsForSearch ?? 11;

    return staticOptions.value.length >= min;
  });

  const isSearchActive = computed(() => {
    return open.value && isSearchEnabled.value;
  });

  const isLoading = computed(() => {
    return Boolean(config.value.loading) || asyncLoading.value;
  });

  const visibleEntries = computed(() => {
    if (hasComposedList.value) {
      return [];
    }

    if (!isSearchActive.value || !searchQuery.value.trim()) {
      return resolvedEntries.value;
    }

    const query = searchQuery.value.trim().toLowerCase();

    return filterListboxEntries(resolvedEntries.value, (option) => {
      return option.label.toLowerCase().includes(query);
    });
  });

  const visibleOptions = computed(() => {
    if (hasComposedList.value) {
      return registeredOptions.value;
    }

    return flattenListboxOptions(visibleEntries.value);
  });

  const navigation = useListboxNavigation(
    () => visibleOptions.value,
    highlightedIndex,
    listboxId,
  );

  const triggerReadonly = computed(() => {
    if (config.value.readonly || config.value.disabled) {
      return true;
    }

    return !isSearchActive.value;
  });

  const displayValue = computed(() => {
    if (isSearchActive.value) {
      return searchQuery.value;
    }

    if (multiple.value) {
      return searchQuery.value;
    }

    return selectedOptions.value[0]?.label ?? "";
  });

  /**
   * Writable `open` for `v-model`: closing goes through `closeMenu`, so a
   * click away emits `close`, resets the search and commits free text.
   */
  const openModel = computed({
    get: () => open.value,
    set: (next: boolean) => {
      if (next) {
        openMenu();
      } else {
        closeMenu({ commitFreeText: true });
      }
    },
  });

  function adjustHeight(element: null | HTMLTextAreaElement) {
    if (!element || !multiple.value) {
      return;
    }

    adjustAutosizeTextareaHeight(element);
  }

  function isSelected(value: SelectValue) {
    return activeValues.value.some((item) => selectValuesEqual(item, value));
  }

  function commitValue(next: SelectBaseModel) {
    if (multiple.value) {
      const value = Array.isArray(next) ? next : [];
      model.value = value;
      emit("change", value);

      return;
    }

    const value = (next ?? "") as SelectValue;
    model.value = value;
    emit("change", value);
  }

  /**
   * Commits the value `resolveFreeText` makes of the typed text. Returns
   * whether a value was committed. `refocus` puts the focus back on the
   * trigger in multiple mode (Enter), never when the user is leaving.
   */
  function commitTypedValue(commitOptions?: { refocus?: boolean }) {
    if (!options.resolveFreeText) {
      return false;
    }

    const next = options.resolveFreeText(
      searchQuery.value,
      selectedValues.value,
      multiple.value,
    );

    if (isNil(next)) {
      return false;
    }

    commitValue(next);

    if (multiple.value) {
      void nextTick(() => {
        adjustHeight(triggerRef.value as HTMLTextAreaElement);

        if (commitOptions?.refocus) {
          triggerRef.value?.focus({ preventScroll: true });
        }
      });
    }

    return true;
  }

  function openMenu() {
    if (config.value.disabled || config.value.readonly || open.value) {
      return;
    }

    draftValues.value = [...selectedValues.value];
    open.value = true;
    searchQuery.value = "";
    navigation.highlightCurrentSelection((value) =>
      selectedValues.value.some((item) => selectValuesEqual(item, value)),
    );
    emit("open");

    if (isAsync.value && config.value.asyncData) {
      asyncSearch?.searchImmediate("");
    }
  }

  function closeMenu(closeOptions?: { commitFreeText?: boolean }) {
    asyncSearch?.cancel();

    const wasOpen = open.value;

    if (wasOpen && closeOptions?.commitFreeText) {
      commitTypedValue();
    }

    searchQuery.value = "";
    highlightedIndex.value = -1;

    if (!wasOpen) {
      return;
    }

    open.value = false;
    emit("close");
  }

  function commitFreeText() {
    if (!commitTypedValue({ refocus: true })) {
      return false;
    }

    searchQuery.value = "";
    highlightedIndex.value = -1;

    if (!multiple.value) {
      closeMenu();
    }

    return true;
  }

  function selectOption(option: SelectOption) {
    if (option.disabled) {
      return;
    }

    if (showFooter.value) {
      if (multiple.value) {
        const current = [...draftValues.value];
        const index = current.findIndex((value) =>
          selectValuesEqual(value, option.value),
        );

        if (index >= 0) {
          current.splice(index, 1);
          emit("deselect", option);
        } else {
          current.push(option.value);
          emit("select", option);
        }

        draftValues.value = current;
        searchQuery.value = "";
        highlightedIndex.value = -1;
        void nextTick(() => {
          triggerRef.value?.focus({ preventScroll: true });
        });

        return;
      }

      draftValues.value = [option.value];
      emit("select", option);
      searchQuery.value = "";
      highlightedIndex.value = -1;

      return;
    }

    if (multiple.value) {
      const current = [...selectedValues.value];
      const index = current.findIndex((value) =>
        selectValuesEqual(value, option.value),
      );

      if (index >= 0) {
        current.splice(index, 1);
        emit("deselect", option);
      } else {
        current.push(option.value);
        emit("select", option);
      }

      commitValue(current);
      searchQuery.value = "";
      highlightedIndex.value = -1;
      void nextTick(() => {
        adjustHeight(triggerRef.value as HTMLTextAreaElement);
        triggerRef.value?.focus({ preventScroll: true });
      });

      return;
    }

    commitValue(option.value);
    emit("select", option);
    closeMenu();
  }

  function handleApply() {
    if (multiple.value) {
      commitValue(draftValues.value);
    } else {
      const next = draftValues.value[0] ?? null;
      commitValue(next);
    }

    closeMenu();

    emit("apply");
  }

  function handleCancel() {
    draftValues.value = [...selectedValues.value];

    closeMenu();

    emit("cancel");
  }

  function clearValue(event?: Event) {
    event?.preventDefault();
    event?.stopPropagation();

    if (config.value.disabled || config.value.readonly) {
      return;
    }

    if (multiple.value) {
      commitValue([]);
    } else {
      commitValue(null);
    }

    emit("clear");
    closeMenu();
  }

  function removeChip(option: SelectOption, event: Event) {
    event.preventDefault();
    event.stopPropagation();

    if (!multiple.value || config.value.disabled || config.value.readonly) {
      return;
    }

    const current = selectedValues.value.filter(
      (value) => !selectValuesEqual(value, option.value),
    );

    commitValue(current);
    emit("deselect", option);
    void nextTick(() => adjustHeight(triggerRef.value as HTMLTextAreaElement));
  }

  /**
   * Selects the highlighted option. Returns whether there was one.
   */
  function selectHighlighted() {
    const option = navigation.getHighlightedOption();

    if (!option) {
      return false;
    }

    selectOption(option);

    return true;
  }

  function handleTriggerInput(event: Event) {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;

    searchQuery.value = target.value;
    emit("search", searchQuery.value);

    if (!open.value) {
      openMenu();
    }

    navigation.resetHighlight();

    if (isAsync.value) {
      asyncSearch?.searchDebounced(searchQuery.value);
    }
  }

  function handleTriggerKeyDown(event: KeyboardEvent) {
    if (config.value.disabled || config.value.readonly) {
      return;
    }

    handleSelectTriggerKeyDown(
      event,
      {
        open: open.value,
        multiple: multiple.value,
        searchQuery: searchQuery.value,
        selectedCount: selectedOptions.value.length,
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
          const last = selectedOptions.value.at(-1);

          if (last) {
            removeChip(last, event);
          }
        },
      },
    );
  }

  async function fetchAsyncOptions(query: string) {
    const asyncData = config.value.asyncData;

    if (!asyncData) {
      return;
    }

    // Only the latest request may write: an older one that resolves last
    // would show the results of a previous query.
    const requestId = ++asyncRequestId;

    asyncLoading.value = true;

    try {
      const { options, resolvedSelected: resolved } =
        await resolveSelectAsyncOptions(
          asyncData,
          query,
          selectedValues.value,
          (items) => normalizeSelectOptions(items, optionKeys.value),
        );

      if (requestId !== asyncRequestId) {
        return;
      }

      if (resolved.length > 0) {
        resolvedSelected.value = resolved;
      }

      asyncOptions.value = options;
    } finally {
      if (requestId === asyncRequestId) {
        asyncLoading.value = false;
      }
    }
  }

  async function resolveSelectedOptions() {
    const asyncData = config.value.asyncData;

    if (!asyncData?.resolve || selectedValues.value.length === 0) {
      return;
    }

    resolvedSelected.value = normalizeSelectOptions(
      await asyncData.resolve(selectedValues.value),
      optionKeys.value,
    );
  }

  function handleRegisteredOptionsChange(options: SelectOption[]) {
    if (options.length === 0) {
      return;
    }

    const current = registeredOptions.value;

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
      return;
    }

    registeredOptions.value = options;
  }

  watch(
    () => [open.value, multiple.value, triggerRef.value] as const,
    () => {
      adjustHeight(triggerRef.value as null | HTMLTextAreaElement);
    },
    { immediate: true },
  );

  watch(
    () => model.value,
    () => {
      void resolveSelectedOptions();
    },
    { immediate: true },
  );

  watch(
    () => config.value.asyncData,
    (asyncData) => {
      asyncSearch?.cancel();
      asyncOptions.value = [];
      void resolveSelectedOptions();

      if (!asyncData) {
        asyncSearch = null;
        return;
      }

      asyncSearch = createSelectAsyncSearch(
        (query) => void fetchAsyncOptions(query),
        resolveSelectAsyncDebounce(asyncData),
      );
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    asyncSearch?.cancel();
  });

  onMounted(() => {
    adjustHeight(triggerRef.value as null | HTMLTextAreaElement);
  });

  return {
    hasValue,
    multiple,
    openMenu,
    closeMenu,
    isLoading,
    listboxId,
    clearValue,
    isSelected,
    navigation,
    removeChip,
    handleApply,
    adjustHeight,
    displayValue,
    handleCancel,
    selectOption,
    isSearchActive,
    selectedValues,
    visibleEntries,
    visibleOptions,
    open: openModel,
    hasComposedList,
    isSearchEnabled,
    selectedOptions,
    triggerReadonly,
    highlightedIndex,
    handleTriggerInput,
    handleTriggerKeyDown,
    handleRegisteredOptionsChange,
  };
}
