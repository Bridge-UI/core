<script setup lang="ts">
// ** External Imports
import { useSlots } from "vue";

// ** Core Imports
import type { ListboxRow } from "@bridge-ui/core/Domain";

// ** Local Imports
import type {
  ListboxCustomProps,
  ListboxSlots,
} from "@/Components/Listbox/listbox.types";
import { ListItem } from "@/Components/ListItem";
import { ListSection } from "@/Components/ListSection";
import { hasNamedSlot } from "@/Utils";

defineSlots<Pick<ListboxSlots, "option">>();

const slots = useSlots();

defineProps<{
  listItemProps?: ListboxCustomProps["listItem"];
  listSectionProps?: ListboxCustomProps["listSection"];
  row: ListboxRow;
}>();
</script>

<template>
  <ListSection
    :title="row.title"
    :sticky="row.sticky"
    v-bind="listSectionProps"
    v-if="row.kind === 'section'"
  />

  <ListItem
    v-else
    interactive
    :value="row.option.value"
    :disabled="row.option.disabled"
    :secondary="row.option.description"
    :primary="hasNamedSlot(slots, 'option') ? undefined : row.option.label"
    v-bind="listItemProps"
  >
    <template #default v-if="hasNamedSlot(slots, 'option')">
      <slot name="option" :option="row.option" :selected="row.selected" />
    </template>
  </ListItem>
</template>
