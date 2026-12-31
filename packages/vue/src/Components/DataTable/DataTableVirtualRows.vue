<script
  setup
  lang="ts"
  generic="View extends { expanded: boolean; id: string }"
>
// ** Core Imports
import {
  getDataTableSpacerHeights,
  type DataTableBodyRow,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useDataTableVirtual } from "@/Components/DataTable/composables/useDataTableVirtual";
import { TableCell, TableRow } from "@/Components/Table";

/**
 * Rows of a virtual `DataTable`. In its own module so that the virtualization
 * code is only loaded by the tables that use it.
 */
defineSlots<{
  default?: (props: { index: number; row: DataTableBodyRow<View> }) => unknown;
}>();

const props = defineProps<{
  columnCount: number;
  getArea: () => null | HTMLElement;
  rows: DataTableBodyRow<View>[];
}>();

const { items } = useDataTableVirtual(props);
</script>

<template>
  <template :key="item.key" v-for="item in items">
    <template v-if="item.kind === 'spacer'">
      <template
        :key="index"
        v-for="(height, index) in getDataTableSpacerHeights(item)"
      >
        <tr aria-hidden="true" v-if="height === 0" />

        <TableRow v-else aria-hidden="true" :style="{ height: `${height}px` }">
          <TableCell :colspan="columnCount" :classes="{ root: 'p-0' }" />
        </TableRow>
      </template>
    </template>

    <slot v-else :row="item.row" :index="item.index" />
  </template>
</template>
