<script setup lang="ts" generic="T extends Record<string, unknown>">
// ** External Imports
import { take } from "es-toolkit/compat";
import {
  computed,
  onMounted,
  shallowRef,
  useId,
  useSlots,
  watch,
  type VNodeChild,
} from "vue";

// ** Core Imports
import {
  DATATABLE_VIRTUAL_INITIAL_ROWS,
  getDataTableControlSize,
  isDataTableCellClipped,
  type DataTableCellView,
  type DataTableColumnRanges,
  type DataTableColumnSearch,
  type DataTableColumnWidths,
  type DataTableFilters,
  type DataTableResultsSelection,
  type PaginationCursor,
} from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { Button } from "@/Components/Button";
import { Chip } from "@/Components/Chip";
import { useDataTable } from "@/Components/DataTable/composables/useDataTable";
import type {
  DataTableItemSlotProps,
  DataTableOwnProps,
  DataTableSlots,
  DataTableSorting,
} from "@/Components/DataTable/dataTable.types";
import DataTableActionsMenu from "@/Components/DataTable/DataTableActionsMenu.vue";
import DataTableAllRows from "@/Components/DataTable/DataTableAllRows.vue";
import DataTableCellContent from "@/Components/DataTable/DataTableCellContent.vue";
import DataTableColumnsMenu from "@/Components/DataTable/DataTableColumnsMenu.vue";
import DataTableFilterMenu from "@/Components/DataTable/DataTableFilterMenu.vue";
import DataTablePagination from "@/Components/DataTable/DataTablePagination.vue";
import DataTableSearch from "@/Components/DataTable/DataTableSearch.vue";
import DataTableSelection from "@/Components/DataTable/DataTableSelection.vue";
import DataTableSortButton from "@/Components/DataTable/DataTableSortButton.vue";
import { loadDataTableVirtualRows } from "@/Components/DataTable/loadDataTableVirtualRows";
import { EmptyState } from "@/Components/EmptyState";
import { Icon } from "@/Components/Icon";
import { Pagination } from "@/Components/Pagination";
import { Progress } from "@/Components/Progress";
import { Select } from "@/Components/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/Components/Table";
import { hasNamedSlot } from "@/Utils";
import LoadingSpin from "@/Utils/LoadingSpin.vue";

defineSlots<
  DataTableSlots<T> & {
    [K in `item.${string}`]?: (props: DataTableItemSlotProps<T>) => VNodeChild;
  }
>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<
    Omit<
      DataTableOwnProps<T>,
      | "page"
      | "cursor"
      | "search"
      | "filters"
      | "perPage"
      | "sorting"
      | "expanded"
      | "selection"
      | "columnOrder"
      | "columnRanges"
      | "columnSearch"
      | "columnWidths"
      | "hiddenColumns"
      | "resultsSelection"
    >
  >(),
  {
    loading: false,
    full: undefined,
    resizable: false,
    showSearch: false,
    striped: undefined,
    reorderable: false,
    virtual: undefined,
    stickyHeader: false,
    hoverable: undefined,
    filterOverlay: "auto",
    columnsOverlay: "auto",
    showActiveFilters: false,
    loadingVariant: "overlay",
    showColumnVisibility: false,
    columnsShowFooter: undefined,
  },
);

const tableSlots = useSlots();
const resolveMessage = useResolveMessage();

const page = defineModel<number>("page");
const perPage = defineModel<number>("perPage");
const search = defineModel<string>("search");
const expanded = defineModel<string[]>("expanded");
const selection = defineModel<string[]>("selection");
const cursor = defineModel<PaginationCursor>("cursor");
const filters = defineModel<DataTableFilters>("filters");
const sorting = defineModel<DataTableSorting>("sorting");
const columnOrder = defineModel<string[]>("columnOrder");
const hiddenColumns = defineModel<string[]>("hiddenColumns");
const columnSearch = defineModel<DataTableColumnSearch>("columnSearch");
const columnRanges = defineModel<DataTableColumnRanges>("columnRanges");
const columnWidths = defineModel<DataTableColumnWidths>("columnWidths");
const resultsSelection =
  defineModel<DataTableResultsSelection>("resultsSelection");

const {
  merged,
  pageIds,
  bodyRows,
  rootBind,
  emptyBind,
  showEmpty,
  frameBind,
  showPager,
  isVirtual,
  tableProps,
  footerBind,
  loadingBar,
  showSearch,
  fixedLayout,
  getHeadBind,
  headerViews,
  loadingBind,
  onToggleRow,
  resultCount,
  showActions,
  toolbarBind,
  getCellBind,
  columnCount,
  cursorPaged,
  showPerPage,
  showToolbar,
  actionGroups,
  selectedBind,
  showSelected,
  getHeadAlign,
  getCellAlign,
  onTogglePage,
  onToggleSort,
  summaryCells,
  ariaRowCount,
  activeFilters,
  selectAllBind,
  selectedCount,
  showFooterBar,
  footerBarBind,
  tableScrollEl,
  clearSelection,
  loadingBarBind,
  paginationBind,
  selectAllOffer,
  selectAllState,
  onChangeSearch,
  pageStatusBind,
  onToggleExpand,
  visibilityItems,
  getActionContext,
  perPageLabelBind,
  perPageSlotProps,
  toolbarSearchRef,
  activeFiltersRef,
  selectedSlotProps,
  resolvedPageCount,
  selectionMultiple,
  visibilityEnabled,
  activeFiltersBind,
  defaultColumnOrder,
  onSelectAllResults,
  getResizeHandleBind,
  onColumnOrderChange,
  paginationSlotProps,
  onClearActiveFilters,
  onCommitColumnFilter,
  onRemoveActiveFilter,
  onHiddenColumnsChange,
} = useDataTable(
  props,
  {
    size: "md",
    full: true,
    rounded: "lg",
    loading: false,
    striped: false,
    variant: "plain",
    hoverable: false,
    stickyHeader: false,
    filterOverlay: "auto",
    columnsOverlay: "auto",
    selectionMode: "multiple",
    loadingVariant: "overlay",
  },
  {
    page,
    cursor,
    search,
    perPage,
    filters,
    sorting,
    expanded,
    selection,
    columnOrder,
    columnRanges,
    columnSearch,
    columnWidths,
    hiddenColumns,
    resultsSelection,
  },
);

const controlSize = computed(() => {
  return getDataTableControlSize(merged.value.size);
});

const checkboxSize = controlSize;

const selectionSummary = computed(() => {
  return resolveMessage(
    "{{selected}} of {{total}} row(s) selected.",
    selectedSlotProps.value.selectedCount,
    {
      total: selectedSlotProps.value.totalCount,
      selected: selectedSlotProps.value.selectedCount,
    },
  );
});

const selectAllStatus = computed(() => {
  if (selectAllOffer.value === "offer") {
    return resolveMessage(
      "All {{count}} rows on this page are selected.",
      pageIds.value.length,
      { count: pageIds.value.length },
    );
  }

  if (selectAllOffer.value === "none") {
    return "";
  }

  if (selectedCount.value < resultCount.value) {
    return resolveMessage(
      "{{selected}} of {{total}} results selected.",
      selectedCount.value,
      { total: resultCount.value, selected: selectedCount.value },
    );
  }

  return resolveMessage(
    "All {{total}} results are selected.",
    resultCount.value,
    { total: resultCount.value },
  );
});

const selectAllAction = computed(() => {
  if (selectAllOffer.value === "offer") {
    return resolveMessage("Select all {{total}} results", resultCount.value, {
      total: resultCount.value,
    });
  }

  return resolveMessage("Clear selection");
});

function onSelectAllAction() {
  if (selectAllOffer.value === "offer") {
    onSelectAllResults();

    return;
  }

  clearSelection();
}

const pageStatus = computed(() => {
  return resolveMessage("Page {{page}} of {{count}}", {
    page: paginationSlotProps.value.page,
    count: paginationSlotProps.value.count,
  });
});

/**
 * Component with the virtual rows, once it loads.
 */
const virtualRows = shallowRef<null | typeof DataTableAllRows>(null);

async function loadVirtualRows() {
  if (!isVirtual.value || virtualRows.value) {
    return;
  }

  const component = await loadDataTableVirtualRows();

  // `virtual` may have been turned off while the file was loading.
  if (isVirtual.value) {
    virtualRows.value = component as typeof DataTableAllRows;
  }
}

onMounted(loadVirtualRows);

watch(isVirtual, (enabled) => {
  if (!enabled) {
    virtualRows.value = null;
  }

  void loadVirtualRows();
});

const visibleRows = computed(() => {
  if (isVirtual.value && !virtualRows.value) {
    return take(bodyRows.value, DATATABLE_VIRTUAL_INITIAL_ROWS);
  }

  return bodyRows.value;
});

function getScrollArea() {
  return tableScrollEl.value;
}

function getRowPosition(index: number) {
  if (!isVirtual.value) {
    return {};
  }

  return { "data-index": index, "aria-rowindex": index + 2 };
}

function renderItemCell(
  row: { original: T },
  cell: { content: VNodeChild; id: string; value?: unknown },
): VNodeChild {
  const slot = tableSlots[`item.${cell.id}`] ?? tableSlots.item;

  if (slot) {
    return slot({ id: cell.id, row: row.original, value: cell.value });
  }

  return cell.content;
}

function isCellClipped(cell: DataTableCellView): boolean {
  if (tableSlots[`item.${cell.id}`] ?? tableSlots.item) {
    return false;
  }

  return isDataTableCellClipped(cell, fixedLayout.value);
}

const paginationPage = computed({
  get: () => {
    return page.value ?? 1;
  },
  set: (value: number) => {
    page.value = value;
  },
});

const perPageSelectOptions = computed(() => {
  return perPageSlotProps.value.options.map((value) => {
    return { value, label: String(value) };
  });
});

function onPerPageSelect(value: unknown) {
  const next = Number(value);

  if (!Number.isFinite(next) || next < 1) {
    return;
  }

  perPageSlotProps.value.onPerPageChange(next);
}

const perPageSelectCustom = computed(() => {
  const fromProps = merged.value.customProps?.perPage?.customProps;

  return {
    ...fromProps,
    listbox: {
      matchWidth: true,
      showCheckmark: false,
      ...fromProps?.listbox,
    },
  };
});

const selectionName = useId();

const DataTableChild = (childProps: { node?: VNodeChild }) => {
  return childProps.node ?? null;
};
</script>

<template>
  <div v-bind="rootBind">
    <div v-if="showToolbar" v-bind="toolbarBind">
      <div class="min-w-0 flex-1">
        <slot name="toolbar" />
      </div>

      <div class="flex min-w-0 items-center gap-2">
        <DataTableColumnsMenu
          v-if="visibilityEnabled"
          :items="visibilityItems"
          :button-size="controlSize"
          :overlay="merged.columnsOverlay"
          :reorderable="merged.reorderable"
          :default-order="defaultColumnOrder"
          v-on:change="onHiddenColumnsChange"
          v-on:order-change="onColumnOrderChange"
          :show-footer="merged.columnsShowFooter"
        />

        <DataTableActionsMenu
          v-if="showActions"
          :groups="actionGroups"
          :button-size="controlSize"
          :selected-count="selectedCount"
          :get-context="getActionContext"
        />

        <slot name="toolbarActions" />

        <div class="min-w-0" v-if="showSearch" ref="toolbarSearchRef">
          <slot name="search">
            <DataTableSearch
              :size="controlSize"
              :model-value="search ?? ''"
              v-on:update:model-value="onChangeSearch"
              :field-props="merged.customProps?.search"
            />
          </slot>
        </div>
      </div>
    </div>

    <div
      role="group"
      ref="activeFiltersRef"
      v-bind="activeFiltersBind"
      v-if="activeFilters.length > 0"
      :aria-label="resolveMessage('Active filters')"
    >
      <Chip
        dismissible
        :key="chip.id"
        :size="controlSize"
        :data-filter-id="chip.id"
        v-for="chip in activeFilters"
        v-on:dismiss="onRemoveActiveFilter(chip.id)"
        :clear-label="
          resolveMessage('Remove {{column}} filter', { column: chip.label })
        "
      >
        <span class="font-medium">{{ chip.label }}:</span> {{ chip.value }}
      </Chip>

      <Button
        size="xs"
        variant="flat"
        color="primary"
        v-on:click="onClearActiveFilters"
      >
        {{ resolveMessage("Clear filters") }}
      </Button>
    </div>

    <div v-bind="frameBind">
      <div
        role="status"
        class="sr-only"
        v-if="showSelected && selectionMultiple"
      >
        {{ selectAllStatus }}
      </div>

      <div v-bind="selectAllBind" v-if="selectAllOffer !== 'none'">
        <span aria-hidden="true">{{ selectAllStatus }}</span>

        <Button
          size="xs"
          variant="flat"
          color="primary"
          v-on:click="onSelectAllAction"
        >
          {{ selectAllAction }}
        </Button>
      </div>

      <div class="relative">
        <Table v-bind="tableProps">
          <TableHeader v-bind="merged.customProps?.header">
            <TableRow
              v-bind="{
                'aria-rowindex': ariaRowCount ? 1 : undefined,
                ...merged.customProps?.row,
              }"
            >
              <TableHead
                :key="header.id"
                :align="getHeadAlign(header)"
                v-bind="getHeadBind(header)"
                v-for="header in headerViews"
              >
                <DataTableSelection
                  kind="page"
                  :size="checkboxSize"
                  v-on:change="onTogglePage"
                  :checked="selectAllState.checked"
                  :indeterminate="selectAllState.indeterminate"
                  :checkbox-props="merged.customProps?.checkbox"
                  v-if="header.isSelection && selectionMultiple"
                />

                <div
                  class="flex w-full min-w-0 items-center gap-1.5"
                  v-else-if="!header.isSelection && !header.isExpand"
                >
                  <span class="min-w-0 truncate leading-normal">
                    <DataTableChild :node="header.header" />
                  </span>

                  <DataTableSortButton
                    v-if="header.sortable"
                    :sort="header.ariaSort"
                    v-on:click="onToggleSort(header.id)"
                  />

                  <DataTableFilterMenu
                    :range="header.range"
                    :column-id="header.id"
                    v-if="header.filterable"
                    :active="header.filterActive"
                    :values="header.filterValues"
                    :overlay="merged.filterOverlay"
                    :options="header.filterOptions"
                    :searchable="header.searchable"
                    :range-value="header.rangeValue"
                    :multiple="header.filterMultiple"
                    :search-value="header.searchQuery"
                    v-on:apply="
                      (values, query, range) =>
                        onCommitColumnFilter(header.id, values, query, range)
                    "
                  />
                </div>

                <span
                  v-if="header.resizable"
                  v-bind="getResizeHandleBind(header)"
                />
              </TableHead>
            </TableRow>
            <TableRow
              :classes="{ root: 'h-0' }"
              v-if="merged.loading && loadingBar"
            >
              <TableCell
                :colspan="columnCount"
                :classes="{
                  root: 'relative h-0 border-0 p-0 after:hidden',
                }"
              >
                <div v-bind="loadingBarBind">
                  <slot name="loading">
                    <Progress
                      size="xs"
                      rounded="none"
                      v-bind="merged.customProps?.progress"
                    />
                  </slot>
                </div>
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody v-bind="merged.customProps?.body">
            <TableRow v-if="showEmpty">
              <TableCell align="center" :colspan="columnCount">
                <div v-bind="emptyBind">
                  <slot name="empty">
                    <EmptyState
                      icon="inbox"
                      :size="merged.size"
                      :title="resolveMessage('No data')"
                    />
                  </slot>
                </div>
              </TableCell>
            </TableRow>

            <component
              v-else
              :rows="visibleRows"
              :get-area="getScrollArea"
              :column-count="columnCount"
              :is="virtualRows ?? DataTableAllRows"
            >
              <template #default="{ index, row: { kind, view: row } }">
                <TableRow
                  v-if="kind === 'row'"
                  v-bind="{
                    ...getRowPosition(index),
                    ...merged.customProps?.row,
                  }"
                >
                  <TableCell
                    :key="cell.id"
                    v-for="cell in row.cells"
                    :align="getCellAlign(cell)"
                    v-bind="getCellBind(cell)"
                  >
                    <DataTableSelection
                      kind="row"
                      :value="row.id"
                      :size="checkboxSize"
                      :name="selectionName"
                      :checked="row.selected"
                      v-if="cell.isSelection"
                      :multiple="selectionMultiple"
                      :radio-props="merged.customProps?.radio"
                      :checkbox-props="merged.customProps?.checkbox"
                      v-on:change="(checked) => onToggleRow(row.id, checked)"
                    />

                    <button
                      type="button"
                      v-else-if="cell.isExpand"
                      :aria-expanded="row.expanded"
                      :aria-label="resolveMessage('Expand row')"
                      v-on:click="onToggleExpand(row.id, !row.expanded)"
                      class="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm leading-none hover:bg-dark-500/10 dark:hover:bg-dark-500/15"
                    >
                      <span
                        :class="{ 'rotate-90': row.expanded }"
                        class="inline-flex transition-transform duration-200 motion-reduce:transition-none"
                      >
                        <Icon size="sm" icon="chevronRight" />
                      </span>
                    </button>

                    <DataTableCellContent
                      v-else
                      :tooltip="cell.tooltip"
                      :ellipsis="cell.ellipsis"
                      :clipped="isCellClipped(cell)"
                    >
                      <DataTableChild :node="renderItemCell(row, cell)" />
                    </DataTableCellContent>
                  </TableCell>
                </TableRow>

                <TableRow v-else v-bind="getRowPosition(index)">
                  <TableCell
                    :colspan="columnCount"
                    :classes="{
                      root: cn({
                        'p-0': true,
                        'border-0': !row.expanded,
                      }),
                    }"
                  >
                    <div
                      :aria-hidden="!row.expanded"
                      :class="
                        cn({
                          'grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none': true,
                          'grid-rows-[1fr]': row.expanded,
                          'grid-rows-[0fr]': !row.expanded,
                        })
                      "
                    >
                      <div class="min-h-0 overflow-hidden">
                        <div class="p-3">
                          <slot name="expanded" :row="row.original" />
                        </div>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              </template>
            </component>
          </TableBody>

          <TableFooter v-if="summaryCells">
            <TableRow
              v-bind="{
                'aria-rowindex': ariaRowCount,
                ...merged.customProps?.row,
              }"
            >
              <TableCell
                :key="cell.id"
                :align="getCellAlign(cell)"
                v-bind="getCellBind(cell)"
                v-for="cell in summaryCells"
              >
                <DataTableChild :node="cell.content" />
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>

        <div
          v-bind="loadingBind"
          v-if="merged.loading"
          :aria-hidden="loadingBar || undefined"
        >
          <slot name="loading" v-if="!loadingBar">
            <LoadingSpin />
          </slot>
        </div>
      </div>

      <div v-bind="footerBind" v-if="hasNamedSlot(tableSlots, 'footer')">
        <slot name="footer" />
      </div>

      <div v-if="showFooterBar" v-bind="footerBarBind">
        <div v-bind="paginationBind">
          <div v-if="showSelected" v-bind="selectedBind">
            <slot name="selected" v-bind="selectedSlotProps">
              {{ selectionSummary }}
            </slot>
          </div>

          <slot name="perPage" v-bind="perPageSlotProps" v-if="showPerPage">
            <div class="flex shrink-0 items-center gap-2">
              <span v-bind="perPageLabelBind">
                {{ resolveMessage("Rows per page") }}
              </span>
              <!-- `customProps.perPage` replaces what comes before it. -->
              <!-- eslint-disable vue/attributes-order -->
              <Select
                hide-error-message
                :clearable="false"
                :size="controlSize"
                :aria-label="resolveMessage('Rows per page')"
                v-bind="merged.customProps?.perPage"
                overlay="menu"
                :options="perPageSelectOptions"
                :custom-props="perPageSelectCustom"
                :model-value="perPageSlotProps.perPage"
                v-on:update:model-value="onPerPageSelect"
                :classes="{
                  ...merged.customProps?.perPage?.classes,
                  root: cn('w-20', merged.customProps?.perPage?.classes?.root),
                }"
              />
              <!-- eslint-enable vue/attributes-order -->
            </div>
          </slot>

          <div v-if="showPager" class="flex shrink-0 items-center gap-3">
            <span
              v-bind="pageStatusBind"
              v-if="
                resolvedPageCount !== undefined &&
                !hasNamedSlot(tableSlots, 'pagination')
              "
            >
              {{ pageStatus }}
            </span>

            <slot name="pagination" v-bind="paginationSlotProps">
              <Pagination
                mode="simple"
                v-if="cursorPaged"
                :size="controlSize"
                v-bind="merged.customProps?.cursorPagination"
                v-on:next="paginationSlotProps.onNext"
                :has-next="paginationSlotProps.hasNext"
                v-on:previous="paginationSlotProps.onPrevious"
                :has-previous="paginationSlotProps.hasPrevious"
              />

              <DataTablePagination
                :size="controlSize"
                v-bind="merged.customProps?.pagination"
                v-model="paginationPage"
                :count="resolvedPageCount"
                v-else-if="resolvedPageCount !== undefined"
              />
            </slot>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
