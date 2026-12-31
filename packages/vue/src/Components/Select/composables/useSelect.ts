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
import { resolveFieldOverlay } from "@bridge-ui/core/Domain";
import { listboxColorProps as colorProps } from "@bridge-ui/core/Tokens";
import {
  cn,
  getColorToken,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import {
  formFieldBridgeKeys,
  useFormField,
} from "@/Components/FormField/composables/useFormField";
import type { FormFieldOwnProps } from "@/Components/FormField/formField.types";
import { useSelectBase } from "@/Components/Select/composables/useSelectBase";
import type {
  SelectClasses,
  SelectCustomProps,
  SelectEmits,
  SelectOption,
  SelectOwnProps,
  SelectValue,
} from "@/Components/Select/select.types";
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

const selectBridgeKeys = [
  "classes",
  "loading",
  "options",
  "overlay",
  "virtual",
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
] as const satisfies readonly (keyof SelectOwnProps)[];

type SelectRegistryProps = Pick<SelectOwnProps, "classes">;

export function useSelect(
  props: SelectOwnProps,
  model: Ref<null | undefined | SelectValue | SelectValue[]>,
  triggerRef: Ref<null | HTMLInputElement | HTMLTextAreaElement>,
  emit: SetupContext<SelectEmits>["emit"],
  declarativeOptions: Ref<SelectOption[]>,
) {
  const attrs = useAttrs();
  const slots = useSlots();
  const breakpoint = useBreakpoint();
  const resolveMessage = useResolveMessage();

  const containerRef = ref<null | HTMLElement>(null);

  const split = computed(() => {
    return splitComponentProps<
      SelectOwnProps & Record<string, unknown>,
      typeof selectBridgeKeys
    >({
      bridgeKeys: selectBridgeKeys,
      props: { ...attrs, ...props },
    });
  });

  const selectMerged = computed(() => {
    return split.value.componentProps;
  });

  const registryProps = computed((): SelectRegistryProps => {
    return {
      classes: selectMerged.value.classes,
    };
  });

  const { components, entry: bridgeSelect } = useBridgeUIComponent<
    SelectRegistryProps,
    "Select"
  >({
    chrome: "FormField",
    componentName: "Select",
    props: () => registryProps.value,
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<SelectClasses>({
    entry: bridgeSelect,
    props: () => registryProps.value,
  });

  const resolvedOverlay = computed(() => {
    return resolveFieldOverlay(selectMerged.value.overlay, breakpoint.mobile);
  });

  const showFooter = useFieldShowFooter({
    chrome: "FormField",
    componentName: "Select",
    overlay: resolvedOverlay,
    showFooter: () => selectMerged.value.showFooter,
  });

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
    declarativeOptions,
    optionComponentName: "SelectOption",
    config: () => {
      return {
        disabled: props.disabled,
        readonly: props.readonly,
        loading: selectMerged.value.loading,
        options: selectMerged.value.options,
        asyncData: selectMerged.value.asyncData,
        flipOptions: selectMerged.value.flipOptions,
        optionLabel: selectMerged.value.optionLabel,
        optionValue: selectMerged.value.optionValue,
        multiple: Boolean(selectMerged.value.multiple),
        searchable: Boolean(selectMerged.value.searchable),
        minItemsForSearch: selectMerged.value.minItemsForSearch,
        optionDescription: selectMerged.value.optionDescription,
      };
    },
  });

  const clearable = computed(() => {
    return selectMerged.value.clearable === true;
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

    if (target.closest("[data-select-clear]")) {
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
      (formFieldCustom.customProps ?? {}) as SelectCustomProps;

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
      componentName: "Select",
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
      get(components.value, ["Select", "tokens", "listbox", "color"]),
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
          !selectMerged.value.persistentPlaceholder
            ? undefined
            : selectMerged.value.placeholder,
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
        "data-select-clear": true,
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
      hideEmptyMessage: selectMerged.value.hideEmptyMessage === true,
      emptyMessage:
        selectMerged.value.emptyMessage ?? resolveMessage("No options"),
      loadingMessage:
        selectMerged.value.loadingMessage ?? resolveMessage("Loading..."),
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
      return selectMerged.value.hideEmptyMessage === true;
    }),
    emptyMessage: computed(() => {
      return selectMerged.value.emptyMessage ?? resolveMessage("No options");
    }),
    loadingMessage: computed(() => {
      return selectMerged.value.loadingMessage ?? resolveMessage("Loading...");
    }),
  };
}
