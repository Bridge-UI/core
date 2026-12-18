<script setup lang="ts">
// ** Core Imports
import {
  type DataTableVisibilityItem,
  type FieldOverlayMode,
} from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { Button } from "@/Components/Button";
import type { ButtonOwnProps } from "@/Components/Button/button.types";
import { useDataTableColumnsMenu } from "@/Components/DataTable/composables/useDataTableColumnsMenu";
import DataTableToolbarButton from "@/Components/DataTable/DataTableToolbarButton.vue";
import { FieldOverlay } from "@/Components/FieldOverlay";
import { Icon } from "@/Components/Icon";
import { List } from "@/Components/List";
import { ListItem } from "@/Components/ListItem";
import { ListSection } from "@/Components/ListSection";

defineOptions({ inheritAttrs: false, name: "DataTableColumnsMenu" });

const props = withDefaults(
  defineProps<{
    buttonSize?: ButtonOwnProps["size"];
    items: DataTableVisibilityItem[];
    overlay?: FieldOverlayMode;
    showFooter?: boolean;
  }>(),
  {
    overlay: "auto",
    showFooter: undefined,
  },
);

const emit = defineEmits<{
  change: [hiddenIds: string[]];
}>();

const resolveMessage = useResolveMessage();
const {
  show,
  onApply,
  onReset,
  isHidden,
  itemRole,
  triggerRef,
  controlSize,
  onToggleItem,
  onToggleShow,
  onItemKeyDown,
  overlayCustomProps,
  showFooter: showFooterResolved,
} = useDataTableColumnsMenu(props, (hiddenIds) => {
  emit("change", hiddenIds);
});
</script>

<template>
  <span class="relative inline-flex items-center">
    <span ref="triggerRef" class="inline-flex">
      <DataTableToolbarButton
        icon="columns"
        :size="buttonSize"
        v-on:click="onToggleShow"
        :label="resolveMessage('Columns')"
      />
    </span>

    <FieldOverlay
      v-model="show"
      :overlay="overlay"
      :custom-props="overlayCustomProps"
    >
      <div
        :class="
          cn({
            'min-w-52 overflow-hidden rounded-md bg-white shadow-lg ring-1 ring-black/5 dark:bg-dark-800 dark:ring-white/10': true,
            'p-1': !showFooterResolved,
            'px-1 pb-0.5 pt-1': showFooterResolved,
          })
        "
      >
        <div
          :class="
            cn({
              'flex max-h-60 flex-col overflow-y-auto overscroll-contain bridge-soft-scrollbar': true,
              'pb-2': showFooterResolved,
            })
          "
        >
          <List dense role="none" :size="controlSize">
            <ListSection
              :title="resolveMessage('Toggle columns')"
              :custom-props="{ root: { role: 'none' } }"
            />

            <ListItem
              interactive
              :key="item.id"
              :primary="item.label"
              v-for="item in items"
              :classes="{
                start: cn({
                  invisible: isHidden(item),
                  'opacity-50': !item.hideable,
                }),
                interactive: cn({
                  'cursor-default hover:bg-transparent dark:hover:bg-transparent':
                    !item.hideable,
                }),
              }"
              :custom-props="{
                root: { role: 'none' },
                interactive: {
                  role: itemRole,
                  'aria-checked': !isHidden(item),
                  'aria-disabled': !item.hideable || undefined,
                  onClick: () => onToggleItem(item),
                  onKeydown: (event: KeyboardEvent) =>
                    onItemKeyDown(event, item),
                },
              }"
            >
              <template #start>
                <Icon size="sm" icon="check" />
              </template>
            </ListItem>
          </List>
        </div>

        <div
          v-if="showFooterResolved"
          class="flex justify-end gap-2 border-t border-dark-200 px-2 pb-1 pt-1.5 dark:border-dark-700"
        >
          <Button size="sm" variant="outline" v-on:click="onReset">
            {{ resolveMessage("Reset") }}
          </Button>

          <Button size="sm" v-on:click="onApply">
            {{ resolveMessage("OK") }}
          </Button>
        </div>
      </div>
    </FieldOverlay>
  </span>
</template>
