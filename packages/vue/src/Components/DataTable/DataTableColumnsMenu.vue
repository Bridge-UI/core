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
    defaultOrder: string[];
    items: DataTableVisibilityItem[];
    overlay?: FieldOverlayMode;
    reorderable?: boolean;
    showFooter?: boolean;
  }>(),
  {
    overlay: "auto",
    reorderable: false,
    showFooter: undefined,
  },
);

const emit = defineEmits<{
  change: [hiddenIds: string[]];
  orderChange: [order: string[]];
}>();

const resolveMessage = useResolveMessage();
const {
  show,
  listRef,
  onApply,
  onReset,
  triggerRef,
  controlSize,
  getItemBind,
  announcement,
  onToggleShow,
  orderedItems,
  onHandleKeyDown,
  overlayCustomProps,
  onHandlePointerDown,
  showFooter: showFooterResolved,
} = useDataTableColumnsMenu(
  props,
  (hiddenIds) => {
    emit("change", hiddenIds);
  },
  (order) => {
    emit("orderChange", order);
  },
);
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
        <div role="status" class="sr-only" v-if="reorderable">
          {{ announcement }}
        </div>

        <div
          ref="listRef"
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

            <template :key="item.id" v-for="item in orderedItems">
              <li
                role="none"
                v-if="reorderable"
                :data-column-id="item.id"
                class="flex items-center gap-1"
              >
                <ListItem interactive v-bind="getItemBind(item)">
                  <template #start>
                    <Icon size="sm" icon="check" />
                  </template>
                </ListItem>

                <button
                  type="button"
                  data-column-handle=""
                  v-on:keydown="onHandleKeyDown($event, item)"
                  v-on:pointerdown="onHandlePointerDown($event, item)"
                  :aria-label="
                    resolveMessage('Move {{column}}', { column: item.label })
                  "
                  class="inline-flex size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-dark-400 hover:bg-black/5 hover:text-dark-600 focus-visible:outline-2 focus-visible:outline-primary-500 active:cursor-grabbing dark:text-dark-500 dark:hover:bg-white/10 dark:hover:text-dark-300"
                >
                  <Icon size="sm" icon="gripVertical" />
                </button>
              </li>

              <ListItem v-else interactive v-bind="getItemBind(item)">
                <template #start>
                  <Icon size="sm" icon="check" />
                </template>
              </ListItem>
            </template>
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
