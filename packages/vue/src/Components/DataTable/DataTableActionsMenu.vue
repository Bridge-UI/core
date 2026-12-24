<script setup lang="ts">
// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import type { ButtonOwnProps } from "@/Components/Button/button.types";
import DataTableToolbarButton from "@/Components/DataTable/DataTableToolbarButton.vue";
import { useDataTableActionsMenu } from "@/Components/DataTable/composables/useDataTableActionsMenu";
import type {
  DataTableActionContext,
  DataTableActionGroup,
} from "@/Components/DataTable/dataTable.types";
import { Icon } from "@/Components/Icon";
import { List } from "@/Components/List";
import { ListItem } from "@/Components/ListItem";
import { ListSection } from "@/Components/ListSection";
import { Menu } from "@/Components/Menu";

defineOptions({ inheritAttrs: false, name: "DataTableActionsMenu" });

const props = defineProps<{
  buttonSize?: ButtonOwnProps["size"];
  getContext: () => DataTableActionContext;
  groups: DataTableActionGroup[];
  selectedCount: number;
}>();

const resolveMessage = useResolveMessage();
const {
  show,
  showCount,
  triggerRef,
  isDisabled,
  onShowChange,
  onSelectItem,
  onToggleShow,
  onItemKeyDown,
  onTriggerKeyDown,
} = useDataTableActionsMenu(props);
</script>

<template>
  <span ref="triggerRef" class="inline-flex">
    <DataTableToolbarButton
      :size="buttonSize"
      icon="moreHorizontal"
      end-icon="chevronDown"
      v-on:click="onToggleShow"
      v-on:keydown="onTriggerKeyDown"
      :label="resolveMessage('Actions')"
      :button-props="{ 'aria-expanded': show, 'aria-haspopup': 'menu' }"
    >
      <span
        v-if="showCount"
        class="rounded-sm bg-dark-100 px-1 tabular-nums dark:bg-dark-700"
      >
        {{ selectedCount }}
      </span>
    </DataTableToolbarButton>

    <Menu
      :model-value="show"
      placement="bottom-end"
      :anchor-el="triggerRef"
      :classes="{ content: 'p-1' }"
      v-on:update:model-value="onShowChange"
    >
      <List dense size="sm" role="none" :classes="{ root: 'min-w-44' }">
        <template :key="groupIndex" v-for="(group, groupIndex) in groups">
          <ListSection
            v-if="group.title"
            :title="group.title"
            :custom-props="{ root: { role: 'none' } }"
          />

          <ListItem
            interactive
            role="menuitem"
            :primary="item.label"
            :key="`${groupIndex}-${itemIndex}`"
            v-for="(item, itemIndex) in group.items"
            :classes="{
              interactive: cn({
                'cursor-default opacity-50 hover:bg-transparent dark:hover:bg-transparent':
                  isDisabled(item),
                'text-error-600 dark:text-error-400': item.color === 'error',
              }),
            }"
            :custom-props="{
              root: { role: 'none' },
              interactive: {
                'aria-disabled': isDisabled(item) || undefined,
                onClick: () => onSelectItem(item),
                onKeydown: (event: KeyboardEvent) => onItemKeyDown(event, item),
              },
            }"
          >
            <template v-slot:start v-if="item.icon">
              <Icon size="sm" :icon="item.icon" />
            </template>
          </ListItem>
        </template>
      </List>
    </Menu>
  </span>
</template>
