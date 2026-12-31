<script setup lang="ts">
// ** External Imports
import { onMounted, watch } from "vue";

// ** Core Imports
import {
  getListboxOptionId,
  scrollListboxOptionIntoView,
  type ListboxRow,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import type { ListboxVirtualOptions } from "@/Components/Listbox/composables/useListboxVirtual";

/**
 * Renders every row, for when the virtual rows cannot be loaded.
 */
defineSlots<{
  default?: (props: { index: number; row: ListboxRow }) => unknown;
}>();

const props = defineProps<ListboxVirtualOptions>();

function scrollHighlightedIntoView() {
  scrollListboxOptionIntoView(
    getListboxOptionId(props.listboxId, props.highlightedIndex),
  );
}

onMounted(() => {
  scrollHighlightedIntoView();
});

watch(
  () => [props.listboxId, props.highlightedIndex],
  scrollHighlightedIntoView,
  { flush: "post" },
);
</script>

<template>
  <template :key="row.key" v-for="(row, index) in rows">
    <slot :row="row" :index="index" />
  </template>
</template>
