<script setup lang="ts">
// ** Core Imports
import { getVirtualSpacerStyle, type ListboxRow } from "@bridge-ui/core/Domain";

// ** Local Imports
import {
  useListboxVirtual,
  type ListboxVirtualOptions,
} from "@/Components/Listbox/composables/useListboxVirtual";

/**
 * Rows of a virtual `Listbox`. In its own module so that the virtualization
 * code is only loaded by the lists that use it.
 */
defineSlots<{
  default?: (props: { index: number; row: ListboxRow }) => unknown;
}>();

const props = defineProps<ListboxVirtualOptions>();

const { items } = useListboxVirtual(props);
</script>

<template>
  <template :key="item.key" v-for="item in items">
    <li
      class="shrink-0"
      aria-hidden="true"
      role="presentation"
      v-if="item.kind === 'spacer'"
      :style="getVirtualSpacerStyle(item.size)"
    />

    <slot v-else :row="item.row" :index="item.index" />
  </template>
</template>
