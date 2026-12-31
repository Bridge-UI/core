// ** External Imports
import { get, omit } from "es-toolkit/compat";
import {
  computed,
  ref,
  useAttrs,
  useSlots,
  type Ref,
  type SetupContext,
} from "vue";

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
  AutocompleteEmits,
  AutocompleteOwnProps,
  SelectOption,
  SelectValue,
} from "@/Components/Autocomplete/autocomplete.types";
import {
  formFieldBridgeKeys,
  useFormField,
} from "@/Components/FormField/composables/useFormField";
import type { FormFieldOwnProps } from "@/Components/FormField/formField.types";
import { useSelectBase } from "@/Components/Select/composables/useSelectBase";
import {
  callListener,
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
  "defaultValue",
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
  props: AutocompleteOwnProps,
  model: Ref<null | undefined | SelectValue | SelectValue[]>,
  triggerRef: Ref<null | HTMLInputElement | HTMLTextAreaElement>,
  emit: SetupContext<AutocompleteEmits>["emit"],
  declarativeOptions: Ref<SelectOption[]>,
) {
  const attrs = useAttrs();
  const slots = useSlots();
  const breakpoint = useBreakpoint();
  const resolveMessage = useResolveMessage();

  const containerRef = ref<null | HTMLElement>(null);

  const split = computed(() => {
    return splitComponentProps<
      AutocompleteOwnProps & Record<string, unknown>,
      typeof autocompleteBridgeKeys
    >({
      props: { ...attrs, ...props },
      bridgeKeys: autocompleteBridgeKeys,
    });
  });

  const autocompleteMerged = computed(() => {
    return split.value.componentProps;
  });

  const registryProps = computed((): AutocompleteRegistryProps => {
    return {
      classes: autocompleteMerged.value.classes,
    };
  });

  const { components, entry: bridgeAutocomplete } = useBridgeUIComponent<
    AutocompleteRegistryProps,
    "Autocomplete"
  >({
    chrome: "FormField",
    componentName: "Autocomplete",
    props: () => registryProps.value,
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<AutocompleteClasses>({
    entry: bridgeAutocomplete,
    props: () => registryProps.value,
  });

  const resolvedOverlay = computed(() => {
    return resolveFieldOverlay(
      autocompleteMerged.value.overlay,
      breakpoint.mobile,
    );
  });

  const showFooter = useFieldShowFooter({
    chrome: "FormField",
    overlay: resolvedOverlay,
    componentName: "Autocomplete",
    showFooter: () => autocompleteMerged.value.showFooter,
  });

  function resolveFreeText(
    query: string,
    selectedValues: SelectValue[],
    isMultiple: boolean,
  ) {
    if (autocompleteMerged.value.freeSolo === false) {
      return null;
    }

    return commitFreeSoloValue(query, selectedValues, isMultiple);
  }

  const {
    open,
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
    hasComposedList,
    isSearchEnabled,
    selectedOptions,
    triggerReadonly,
    highlightedIndex,
    handleTriggerInput,
    handleTriggerKeyDown,
    handleRegisteredOptionsChange,
  } = useSelectBase({
    emit,
    model,
    showFooter,
    triggerRef,
    resolveFreeText,
    declarativeOptions,
    optionComponentName: "AutocompleteOption",
    config: () => {
      return {
        disabled: props.disabled,
        readonly: props.readonly,
        loading: autocompleteMerged.value.loading,
        options: autocompleteMerged.value.options,
        asyncData: autocompleteMerged.value.asyncData,
        flipOptions: autocompleteMerged.value.flipOptions,
        optionLabel: autocompleteMerged.value.optionLabel,
        optionValue: autocompleteMerged.value.optionValue,
        multiple: Boolean(autocompleteMerged.value.multiple),
        searchable: autocompleteMerged.value.searchable ?? true,
        minItemsForSearch: autocompleteMerged.value.minItemsForSearch,
        optionDescription: autocompleteMerged.value.optionDescription,
      };
    },
  });

  const clearable = computed(() => {
    return autocompleteMerged.value.clearable === true;
  });

  const handleContainerRef = (element: null | Element) => {
    containerRef.value = element instanceof HTMLElement ? element : null;
  };

  function handleClearPointer(event: MouseEvent) {
    event.preventDefault();
  }

  function handleTriggerPointer(event: MouseEvent) {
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

    if (!open.value) {
      openMenu();
      return;
    }

    if (!isSearchActive.value) {
      closeMenu();
      triggerRef.value?.focus({ preventScroll: true });
    }
  }

  const formFieldInput = computed((): Omit<FormFieldOwnProps, "field"> => {
    const inherited = omit(split.value.inheritedAttrs, ["class"]);

    const formFieldCustom = splitComponentProps<
      Omit<FormFieldOwnProps, "field">,
      typeof formFieldBridgeKeys
    >({
      bridgeKeys: formFieldBridgeKeys,
      props: inherited as Omit<FormFieldOwnProps, "field">,
    }).componentProps;

    const endIcon =
      formFieldCustom.endIcon ??
      (hasNamedSlot(slots, "end") ? undefined : "chevronUpDown");

    const { listbox: _listbox, ...formFieldOnlyCustom } =
      (formFieldCustom.customProps ?? {}) as AutocompleteCustomProps;

    return {
      ...attrs,
      ...formFieldCustom,
      endIcon,
      classes: mergedClasses.value,
      customProps: {
        ...formFieldOnlyCustom,
        container: mergePartBind(
          formFieldOnlyCustom.container,
          {},
          {
            ref: handleContainerRef,
            onClick: handleTriggerPointer,
            class: cn({
              "cursor-pointer":
                !props.disabled && !props.readonly && !isSearchActive.value,
            }),
          },
        ),
      },
    };
  });

  const listboxCustomProps = computed(() => {
    return props.customProps?.listbox;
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
      componentName: "Autocomplete",
      likeInput: () => multiple.value,
      formValues: () => selectedValues.value.map(String),
      control: () => (multiple.value ? "textarea" : "input"),
    },
  );

  const showClearIcon = computed(() => {
    return (
      hasValue.value &&
      clearable.value &&
      !props.readonly &&
      !formField.isDisabled.value
    );
  });

  const listboxPalette = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      colorProps,
      get(components.value, ["Autocomplete", "tokens", "listbox", "color"]),
    );

    return getColorToken({
      tokens: classes,
      color: formField.merged.value.color,
      invalid: formField.invalidated.value,
    });
  });

  const selectedValueTextClass = computed(() => {
    return listboxPalette.value?.value;
  });

  const triggerBind = computed(() => {
    const showPointerCursor =
      !props.disabled && !props.readonly && !isSearchActive.value;

    const showTextCursor =
      !props.disabled &&
      !props.readonly &&
      isSearchActive.value &&
      isSearchEnabled.value;

    const showSelectedValueStyle =
      hasValue.value && !multiple.value && !isSearchActive.value;

    return mergePartBind(
      {
        role: "combobox",
        value: displayValue.value,
        "aria-controls": listboxId,
        "aria-expanded": open.value,
        readonly: triggerReadonly.value,
        "aria-autocomplete": isSearchEnabled.value ? "list" : undefined,
        "aria-activedescendant": open.value
          ? navigation.activeDescendantId.value
          : undefined,
        onKeydown: (event: KeyboardEvent) => {
          callListener(formField.inputBind.value.onKeydown, event);
          handleTriggerKeyDown(event);
        },
        placeholder:
          multiple.value &&
          hasValue.value &&
          !autocompleteMerged.value.persistentPlaceholder
            ? undefined
            : autocompleteMerged.value.placeholder,
        ...(multiple.value
          ? {
              rows: 1,
              onInput: (event: Event) => {
                callListener(formField.inputBind.value.onInput, event);
                handleTriggerInput(event);
                adjustHeight(event.target as HTMLTextAreaElement);
              },
            }
          : {
              onInput: (event: Event) => {
                callListener(formField.inputBind.value.onInput, event);
                handleTriggerInput(event);
              },
            }),
      },
      formField.inputBind.value,
      cn({
        "cursor-text": showTextCursor,
        "cursor-pointer": showPointerCursor,
        "resize-none overflow-hidden": multiple.value,
        [cn(selectedValueTextClass.value, mergedClasses.value.value) ?? ""]:
          showSelectedValueStyle,
      }),
    );
  });

  const clearIconSize = computed(() => {
    return resolveFieldAdornmentIconSize(formField.merged.value.size);
  });

  const clearBind = computed(() => {
    return mergePartBind(
      {},
      {},
      {
        tabindex: 0,
        role: "button",
        "data-autocomplete-clear": true,
        onMousedown: handleClearPointer,
        class: cn({
          "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors duration-150": true,
          [listboxPalette.value?.clear ?? ""]: true,
          [mergedClasses.value.clear ?? ""]: true,
        }),
      },
    );
  });

  const listboxProps = computed(() => {
    return {
      listboxId,
      isSelected,
      disableAutoFocus: true,
      overlay: props.overlay,
      virtual: props.virtual,
      loading: isLoading.value,
      multiple: multiple.value,
      maxHeight: props.maxHeight,
      showFooter: showFooter.value,
      entries: visibleEntries.value,
      options: visibleOptions.value,
      size: formField.merged.value.size,
      error: formField.invalidated.value,
      color: formField.merged.value.color,
      labelledBy: formField.controlId.value,
      rounded: formField.merged.value.rounded,
      highlightedIndex: highlightedIndex.value,
      disableMaxHeight: props.disableMaxHeight === true,
      hideEmptyMessage: autocompleteMerged.value.hideEmptyMessage === true,
      emptyMessage:
        autocompleteMerged.value.emptyMessage ?? resolveMessage("No options"),
      loadingMessage:
        autocompleteMerged.value.loadingMessage ?? resolveMessage("Loading..."),
      ...listboxCustomProps.value,
    };
  });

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
    handleApply,
    selectOption,
    handleCancel,
    containerRef,
    listboxProps,
    clearIconSize,
    mergedClasses,
    showClearIcon,
    visibleOptions,
    isSearchActive,
    selectedOptions,
    hasComposedList,
    highlightedIndex,
    handleRegisteredOptionsChange,
    hideEmptyMessage: computed(() => {
      return autocompleteMerged.value.hideEmptyMessage === true;
    }),
    emptyMessage: computed(() => {
      return (
        autocompleteMerged.value.emptyMessage ?? resolveMessage("No options")
      );
    }),
    loadingMessage: computed(() => {
      return (
        autocompleteMerged.value.loadingMessage ?? resolveMessage("Loading...")
      );
    }),
  };
}
