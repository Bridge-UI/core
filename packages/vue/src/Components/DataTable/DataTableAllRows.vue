<script
  setup
  lang="ts"
  generic="View extends { expanded: boolean; id: string }"
>
// ** Core Imports
import type { DataTableBodyRow } from "@bridge-ui/core/Domain";

/**
 * Renders every row it gets. Also used when the virtual rows cannot be loaded.
 */
defineSlots<{
  default?: (props: { index: number; row: DataTableBodyRow<View> }) => unknown;
}>();

defineProps<{
  columnCount?: number;
  getArea?: () => null | HTMLElement;
  rows: DataTableBodyRow<View>[];
}>();
</script>

<template>
  <template :key="row.key" v-for="(row, index) in rows">
    <slot :row="row" :index="index" />
  </template>
</template>
