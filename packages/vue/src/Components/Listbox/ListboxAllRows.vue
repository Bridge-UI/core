<script setup lang="ts">
// ** Core Imports
import type { ListboxRow } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { ListboxVirtualOptions } from "@/Components/Listbox/composables/useListboxVirtual";

/**
 * Renders every row, for when the virtual rows cannot be loaded.
 */
defineSlots<{
  default?: (props: { index: number; row: ListboxRow }) => unknown;
}>();

defineProps<ListboxVirtualOptions>();
</script>

<template>
  <template :key="row.key" v-for="(row, index) in rows">
    <slot :row="row" :index="index" />
  </template>
</template>
