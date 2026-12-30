<script setup lang="ts">
// ** External Imports
import { get, isNil, noop } from "es-toolkit/compat";
import {
  computed,
  defineAsyncComponent,
  onBeforeUpdate,
  onMounted,
  provide,
  ref,
  useSlots,
  watch,
} from "vue";

// ** Core Imports
import {
  LISTBOX_VIRTUAL_CHILDREN_WARNING,
  entriesFromListboxOptions,
  flattenListboxOptions,
  mapListboxEntriesToRows,
  mapListboxOptionIndexes,
  upsertListboxOption,
  type ListboxOption,
  type ListboxValue,
} from "@bridge-ui/core/Domain";
import { modalSizeProps } from "@bridge-ui/core/Tokens";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { ActionFooter } from "@/Components/ActionFooter";
import { FieldOverlay } from "@/Components/FieldOverlay";
import { List } from "@/Components/List";
import { useListbox } from "@/Components/Listbox/composables/useListbox";
import type {
  ListboxEmits,
  ListboxOwnProps,
  ListboxSlots,
} from "@/Components/Listbox/listbox.types";
import {
  LISTBOX_INJECTION_KEY,
  type ListboxContextValue,
} from "@/Components/Listbox/listboxInjectionKey";
import ListboxMappedRow from "@/Components/Listbox/ListboxMappedRow.vue";
import { loadListboxVirtualRows } from "@/Components/Listbox/loadListboxVirtualRows";
import { Progress } from "@/Components/Progress";
import { hasNamedSlot, mergeNestedComponentProps } from "@/Utils";

const ListboxVirtualRows = defineAsyncComponent(loadListboxVirtualRows);

defineSlots<ListboxSlots>();

const slots = useSlots();

const emit = defineEmits<ListboxEmits>();

const open = defineModel<boolean>({ default: false });

watch(open, (show) => {
  emit("show-change", show);
});

const props = withDefaults(defineProps<ListboxOwnProps>(), {
  size: "md",
  loading: false,
  multiple: false,
  overlay: "auto",
  virtual: undefined,
  showCheckmark: true,
  highlightedIndex: -1,
  matchWidth: undefined,
  showFooter: undefined,
  hideEmptyMessage: false,
  disableAutoFocus: false,
  placement: "bottom-start",
});

const resolveMessage = useResolveMessage();

const emptyMessage = computed(() => {
  return props.emptyMessage ?? resolveMessage("No options");
});

const loadingMessage = computed(() => {
  return props.loadingMessage ?? resolveMessage("Loading...");
});

const {
  merged,
  checkClass,
  scrollBind,
  footerBind,
  showFooter,
  messageBind,
  surfaceBind,
  sizeClasses,
  mergedClasses,
  applyButtonProps,
  optionHoverClass,
  cancelButtonProps,
  optionSelectedClass,
  optionHighlightedClass,
} = useListbox(props, {
  size: "md",
  color: "primary",
});

const resolvedOptions = computed(() => {
  return props.options ?? [];
});

const resolvedEntries = computed(() => {
  if (props.entries) {
    return props.entries;
  }

  return entriesFromListboxOptions(resolvedOptions.value);
});

const flatOptions = computed(() => {
  return flattenListboxOptions(resolvedEntries.value);
});

const optionIndexes = computed(() => {
  return mapListboxOptionIndexes(flatOptions.value);
});

// Slots are not reactive, so a computed would keep the first answer.
const hasComposedChildren = ref(hasNamedSlot(slots, "default"));

onBeforeUpdate(() => {
  hasComposedChildren.value = hasNamedSlot(slots, "default");
});

const isVirtual = computed(() => {
  return (
    merged.value.virtual === true &&
    !hasComposedChildren.value &&
    merged.value.disableMaxHeight !== true
  );
});

watch(
  () => {
    return merged.value.virtual === true && hasComposedChildren.value;
  },
  (ignored) => {
    if (ignored && process.env.NODE_ENV !== "production") {
      console.warn(LISTBOX_VIRTUAL_CHILDREN_WARNING);
    }
  },
  { immediate: true },
);

// Loads the rows before the first open.
onMounted(() => {
  if (isVirtual.value) {
    void loadListboxVirtualRows();
  }
});

const showEmptyState = computed(() => {
  return (
    !props.loading &&
    !hasComposedChildren.value &&
    flatOptions.value.length === 0 &&
    props.hideEmptyMessage !== true
  );
});

const resolvedCheckClass = computed(() => {
  return cn(checkClass.value, mergedClasses.value.check);
});

const registeredOptions = ref<ListboxOption[]>([]);

function resolveSelected(value: ListboxValue) {
  return props.isSelected?.(value) ?? false;
}

function handleSelect(option: ListboxOption) {
  if (option.disabled) {
    return;
  }

  emit("select", option);
}

function registerOption(option: ListboxOption) {
  // Mapped options are already known, only composed ones register.
  if (!hasComposedChildren.value) {
    return noop;
  }

  const next = upsertListboxOption(registeredOptions.value, option);

  if (next !== registeredOptions.value) {
    registeredOptions.value = next;
  }

  return () => {
    registeredOptions.value = registeredOptions.value.filter(
      (entry) => String(entry.value) !== String(option.value),
    );
  };
}

function getOptionIndex(value: ListboxValue) {
  if (!hasComposedChildren.value) {
    return optionIndexes.value.get(String(value)) ?? -1;
  }

  return registeredOptions.value.findIndex(
    (option) => String(option.value) === String(value),
  );
}

watch(
  registeredOptions,
  (options) => {
    if (!hasComposedChildren.value) {
      return;
    }

    emit("registered-options-change", options);
  },
  { deep: true },
);

const listboxContext = computed((): ListboxContextValue => {
  return {
    getOptionIndex,
    registerOption,
    onSelect: handleSelect,
    listboxId: props.listboxId,
    isSelected: resolveSelected,
    sizeClasses: sizeClasses.value,
    showCheckmark: props.showCheckmark,
    checkClass: resolvedCheckClass.value,
    highlightedIndex: props.highlightedIndex,
    optionHoverClass: optionHoverClass.value,
    optionSelectedClass: optionSelectedClass.value,
    optionHighlightedClass: optionHighlightedClass.value,
    optionCount: isVirtual.value ? flatOptions.value.length : undefined,
    mergedClasses: {
      optionHover: mergedClasses.value.optionHover,
      optionSelected: mergedClasses.value.optionSelected,
      optionHighlighted: mergedClasses.value.optionHighlighted,
    },
  };
});

provide(LISTBOX_INJECTION_KEY, listboxContext);

const mappedRows = computed(() => {
  return mapListboxEntriesToRows(resolvedEntries.value, resolveSelected);
});

const menuProps = computed(() => {
  return merged.value.customProps?.menu;
});

const modalProps = computed(() => {
  const modal = merged.value.customProps?.modal;

  if (!isVirtual.value) {
    return modal;
  }

  const panel = modal?.customProps?.panel;

  // Like the menu, a modal cannot take its width from the rendered options.
  return {
    ...modal,
    customProps: {
      ...modal?.customProps,
      panel: {
        ...panel,
        class: cn(
          "w-full",
          get(modalSizeProps, modal?.size ?? "md"),
          panel?.class,
        ),
      },
    },
  };
});

const drawerProps = computed(() => {
  return merged.value.customProps?.drawer;
});

const listProps = computed(() => {
  return merged.value.customProps?.list;
});

const listItemProps = computed(() => {
  return merged.value.customProps?.listItem;
});

const progressProps = computed(() => {
  return merged.value.customProps?.progress;
});

const listSectionProps = computed(() => {
  return merged.value.customProps?.listSection;
});

const matchWidth = computed(() => {
  if (!isNil(merged.value.matchWidth)) {
    return merged.value.matchWidth;
  }

  // The width of the rendered options changes while a virtual list scrolls.
  return isVirtual.value ? true : undefined;
});

const overlayCustomProps = computed(() => {
  return {
    modal: modalProps.value,
    drawer: drawerProps.value,
    menu: {
      anchorEl: props.anchorEl,
      placement: props.placement,
      disableAutoFocus: props.disableAutoFocus,
      ...(!isNil(props.rounded) ? { rounded: props.rounded } : {}),
      ...(!isNil(matchWidth.value) ? { matchWidth: matchWidth.value } : {}),
      ...menuProps.value,
    },
  };
});

const progressBind = computed(() => {
  return {
    size: "xs" as const,
    "aria-hidden": true,
    color: merged.value.color,
    ...mergeNestedComponentProps(progressProps.value, {
      class: "shrink-0",
      classes: { bar: mergedClasses.value.loading },
    }),
  };
});

const listBind = computed(() => {
  return {
    role: "listbox",
    id: props.listboxId,
    "aria-labelledby": props.labelledBy,
    "aria-multiselectable": props.multiple || undefined,
    ...mergeNestedComponentProps(listProps.value),
  };
});

function handleApply() {
  emit("apply");

  open.value = false;
}

function handleCancel() {
  emit("cancel");

  open.value = false;
}
</script>

<template>
  <FieldOverlay
    v-model="open"
    :overlay="overlay"
    :custom-props="overlayCustomProps"
  >
    <div :class="surfaceBind">
      <slot name="beforeOptions" v-if="hasNamedSlot(slots, 'beforeOptions')" />

      <template v-if="loading">
        <Progress v-bind="progressBind" />

        <div v-bind="messageBind">
          <slot name="loading" v-if="hasNamedSlot(slots, 'loading')" />

          <span v-else>{{ loadingMessage }}</span>
        </div>
      </template>

      <div v-else v-bind="scrollBind">
        <List v-bind="listBind">
          <slot v-if="hasComposedChildren" />

          <ListboxVirtualRows
            :rows="mappedRows"
            v-else-if="isVirtual"
            :listbox-id="listboxId"
            :highlighted-index="highlightedIndex"
          >
            <template #default="{ row, index }">
              <ListboxMappedRow
                :row="row"
                :data-index="index"
                :list-item-props="listItemProps"
                :list-section-props="listSectionProps"
              >
                <template #option="option" v-if="hasNamedSlot(slots, 'option')">
                  <slot name="option" v-bind="option" />
                </template>
              </ListboxMappedRow>
            </template>
          </ListboxVirtualRows>

          <template v-else>
            <ListboxMappedRow
              :row="row"
              :key="row.key"
              v-for="row in mappedRows"
              :list-item-props="listItemProps"
              :list-section-props="listSectionProps"
            >
              <template #option="option" v-if="hasNamedSlot(slots, 'option')">
                <slot name="option" v-bind="option" />
              </template>
            </ListboxMappedRow>
          </template>
        </List>
      </div>

      <div
        v-bind="messageBind"
        v-if="showEmptyState && !hasNamedSlot(slots, 'empty')"
      >
        {{ emptyMessage }}
      </div>

      <slot
        name="empty"
        v-else-if="showEmptyState && hasNamedSlot(slots, 'empty')"
      />

      <slot name="afterOptions" v-if="hasNamedSlot(slots, 'afterOptions')" />

      <div v-if="showFooter" v-bind="footerBind">
        <slot name="footer" :apply="handleApply" :cancel="handleCancel">
          <ActionFooter
            :color="merged.color"
            v-on:apply="handleApply"
            v-on:cancel="handleCancel"
            :custom-props="{
              applyButton: applyButtonProps,
              cancelButton: cancelButtonProps,
            }"
          />
        </slot>
      </div>
    </div>
  </FieldOverlay>
</template>
