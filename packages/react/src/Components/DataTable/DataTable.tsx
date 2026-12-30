// ** External Imports
import { isFunction, isNil, take } from "es-toolkit/compat";
import {
  Fragment,
  lazy,
  memo,
  Suspense,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

// ** Core Imports
import {
  DATATABLE_VIRTUAL_INITIAL_ROWS,
  getDataTableControlSize,
  isDataTableCellClipped,
  type DataTableColumnRange,
} from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { Button } from "@/Components/Button";
import { Chip } from "@/Components/Chip";
import type {
  DataTableCustomProps,
  DataTableItemSlotProps,
  DataTableProps,
} from "@/Components/DataTable/dataTable.types";
import { DataTableActionsMenu } from "@/Components/DataTable/DataTableActionsMenu";
import { DataTableColumnsMenu } from "@/Components/DataTable/DataTableColumnsMenu";
import { DataTableFilterMenu } from "@/Components/DataTable/DataTableFilterMenu";
import DataTablePagination from "@/Components/DataTable/DataTablePagination";
import { DataTableSearch } from "@/Components/DataTable/DataTableSearch";
import { DataTableSelection } from "@/Components/DataTable/DataTableSelection";
import { DataTableSortButton } from "@/Components/DataTable/DataTableSortButton";
import type { DataTableVirtualRowsProps } from "@/Components/DataTable/DataTableVirtualRows";
import {
  useDataTable,
  type DataTableCellView,
  type DataTableHeaderView,
} from "@/Components/DataTable/hooks/useDataTable";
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
import { Tooltip } from "@/Components/Tooltip";
import { derived, hasNamedSlot } from "@/Utils";
import { LoadingSpin } from "@/Utils/LoadingSpin";

// `lazy` drops the type parameter of the component.
const DataTableVirtualRows = lazy(loadDataTableVirtualRows) as unknown as <
  View extends { expanded: boolean },
>(
  props: DataTableVirtualRowsProps<View>,
) => ReactNode;

const dataTableLibDefaults = {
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
  loadingVariant: "overlay",
  selectionMode: "multiple",
} as const;

function renderDataTableSlot<P>(
  slot: ReactNode | undefined | ((props: P) => ReactNode),
  props: P,
  fallback: ReactNode,
): ReactNode {
  if (slot === undefined) {
    return fallback;
  }

  if (isFunction(slot)) {
    return slot(props);
  }

  return slot;
}

function resolveDataTableItemContent<T>(
  slot: undefined | ((props: DataTableItemSlotProps<T>) => ReactNode),
  row: T,
  cell: DataTableCellView,
): ReactNode {
  if (slot) {
    return slot({ row, id: cell.id, value: cell.value });
  }

  return cell.content;
}

function DataTableCellContent({
  cell,
  clipped,
}: {
  cell: { content: ReactNode; ellipsis: boolean; tooltip?: string };
  clipped: boolean;
}) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const [tooltipShow, setTooltipShow] = useState(false);

  if (!cell.ellipsis) {
    return clipped ? (
      <div className="overflow-hidden text-ellipsis">{cell.content}</div>
    ) : (
      cell.content
    );
  }

  return (
    <Fragment>
      <div
        ref={anchorRef}
        className="block min-w-0 w-full max-w-full overflow-hidden"
        onBlurCapture={cell.tooltip ? () => setTooltipShow(false) : undefined}
        onFocusCapture={cell.tooltip ? () => setTooltipShow(true) : undefined}
        onPointerEnter={cell.tooltip ? () => setTooltipShow(true) : undefined}
        onPointerLeave={cell.tooltip ? () => setTooltipShow(false) : undefined}
      >
        <div className="overflow-hidden text-ellipsis whitespace-nowrap">
          {cell.content}
        </div>
      </div>

      {cell.tooltip ? (
        <Tooltip
          show={tooltipShow}
          anchorEl={anchorRef}
          content={cell.tooltip}
          onShowChange={setTooltipShow}
        />
      ) : null}
    </Fragment>
  );
}

type DataTableHeadBind = ReturnType<
  ReturnType<typeof useDataTable>["getHeadBind"]
>;
type DataTableCellBind = ReturnType<
  ReturnType<typeof useDataTable>["getCellBind"]
>;
type DataTableResizeHandleBind = ReturnType<
  ReturnType<typeof useDataTable>["getResizeHandleBind"]
>;

const DataTableHeadCell = memo(function DataTableHeadCell({
  header,
  getHeadBind,
  checkboxSize,
  getHeadAlign,
  onTogglePage,
  onToggleSort,
  checkboxProps,
  filterOverlay,
  selectAllState,
  selectionMultiple,
  getResizeHandleBind,
  onCommitColumnFilter,
}: {
  checkboxProps?: DataTableCustomProps["checkbox"];
  checkboxSize: "md" | "sm";
  filterOverlay?: DataTableProps<unknown>["filterOverlay"];
  getHeadAlign: (
    header: DataTableHeaderView,
  ) => "center" | DataTableHeaderView["align"];
  getHeadBind: (header: DataTableHeaderView) => DataTableHeadBind;
  getResizeHandleBind: (
    header: DataTableHeaderView,
  ) => DataTableResizeHandleBind;
  header: DataTableHeaderView;
  onCommitColumnFilter: (
    columnId: string,
    values: string[],
    query: string,
    range: DataTableColumnRange,
  ) => void;
  onTogglePage: (selectAll: boolean) => void;
  onToggleSort: (columnId: string) => void;
  selectAllState: { checked: boolean; indeterminate: boolean };
  selectionMultiple: boolean;
}) {
  if (header.isSelection) {
    return (
      <TableHead align={getHeadAlign(header)} {...getHeadBind(header)}>
        {selectionMultiple ? (
          <DataTableSelection
            kind="page"
            size={checkboxSize}
            onChange={onTogglePage}
            checkboxProps={checkboxProps}
            checked={selectAllState.checked}
            indeterminate={selectAllState.indeterminate}
          />
        ) : null}
      </TableHead>
    );
  }

  if (header.isExpand) {
    return <TableHead align={getHeadAlign(header)} {...getHeadBind(header)} />;
  }

  return (
    <TableHead align={getHeadAlign(header)} {...getHeadBind(header)}>
      <div className="flex w-full min-w-0 items-center gap-1.5">
        <span className="min-w-0 truncate leading-normal">{header.header}</span>

        {header.sortable ? (
          <DataTableSortButton
            ariaSort={header.ariaSort}
            onClick={() => {
              onToggleSort(header.id);
            }}
          />
        ) : null}

        {header.filterable ? (
          <DataTableFilterMenu
            columnId={header.id}
            range={header.range}
            overlay={filterOverlay}
            active={header.filterActive}
            values={header.filterValues}
            options={header.filterOptions}
            searchable={header.searchable}
            rangeValue={header.rangeValue}
            multiple={header.filterMultiple}
            searchValue={header.searchQuery}
            onApply={(values, query, range) => {
              onCommitColumnFilter(header.id, values, query, range);
            }}
          />
        ) : null}
      </div>

      {header.resizable ? <span {...getResizeHandleBind(header)} /> : null}
    </TableHead>
  );
});

const DataTableBodyCell = memo(function DataTableBodyCell({
  cell,
  content,
  fixedLayout,
  getCellBind,
  getCellAlign,
}: {
  cell: DataTableCellView;
  content: ReactNode;
  fixedLayout: boolean;
  getCellAlign: (
    cell: DataTableCellView,
  ) => "center" | DataTableCellView["align"];
  getCellBind: (cell: DataTableCellView) => DataTableCellBind;
}) {
  return (
    <TableCell align={getCellAlign(cell)} {...getCellBind(cell)}>
      <DataTableCellContent
        cell={{
          ...cell,
          content,
        }}
        clipped={isDataTableCellClipped({ ...cell, content }, fixedLayout)}
      />
    </TableCell>
  );
});

const DataTableSelectionCell = memo(function DataTableSelectionCell({
  cell,
  rowId,
  selected,
  radioProps,
  getCellBind,
  onToggleRow,
  checkboxSize,
  getCellAlign,
  selectionName,
  checkboxProps,
  selectionMultiple,
}: {
  cell: DataTableCellView;
  checkboxProps?: DataTableCustomProps["checkbox"];
  checkboxSize: "md" | "sm";
  getCellAlign: (
    cell: DataTableCellView,
  ) => "center" | DataTableCellView["align"];
  getCellBind: (cell: DataTableCellView) => DataTableCellBind;
  onToggleRow: (rowId: string, selected: boolean) => void;
  radioProps?: DataTableCustomProps["radio"];
  rowId: string;
  selected: boolean;
  selectionMultiple: boolean;
  selectionName: string;
}) {
  return (
    <TableCell align={getCellAlign(cell)} {...getCellBind(cell)}>
      <DataTableSelection
        kind="row"
        value={rowId}
        checked={selected}
        size={checkboxSize}
        name={selectionName}
        radioProps={radioProps}
        multiple={selectionMultiple}
        checkboxProps={checkboxProps}
        onChange={(checked) => {
          onToggleRow(rowId, checked);
        }}
      />
    </TableCell>
  );
});

const DataTableExpandCell = memo(function DataTableExpandCell({
  cell,
  rowId,
  expanded,
  getCellBind,
  getCellAlign,
  onToggleExpand,
}: {
  cell: DataTableCellView;
  expanded: boolean;
  getCellAlign: (
    cell: DataTableCellView,
  ) => "center" | DataTableCellView["align"];
  getCellBind: (cell: DataTableCellView) => DataTableCellBind;
  onToggleExpand: (rowId: string, expanded: boolean) => void;
  rowId: string;
}) {
  const resolveMessage = useResolveMessage();

  return (
    <TableCell align={getCellAlign(cell)} {...getCellBind(cell)}>
      <button
        type="button"
        aria-expanded={expanded}
        aria-label={resolveMessage("Expand row")}
        onClick={() => {
          onToggleExpand(rowId, !expanded);
        }}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm leading-none hover:bg-dark-500/10 dark:hover:bg-dark-500/15"
      >
        <span
          className={cn({
            "inline-flex transition-transform duration-200 motion-reduce:transition-none": true,
            "rotate-90": expanded,
          })}
        >
          <Icon size="sm" icon="chevronRight" />
        </span>
      </button>
    </TableCell>
  );
});

function DataTable<T extends Record<string, unknown>>(
  props: DataTableProps<T>,
) {
  const {
    slots,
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
    resultCount,
    searchValue,
    getHeadBind,
    headerViews,
    loadingBind,
    onToggleRow,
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
    clearSelection,
    loadingBarBind,
    paginationBind,
    selectAllOffer,
    selectAllState,
    onChangeSearch,
    pageStatusBind,
    onToggleExpand,
    visibilityItems,
    tableScrollElRef,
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
    onSelectAllResults,
    defaultColumnOrder,
    getResizeHandleBind,
    onColumnOrderChange,
    paginationSlotProps,
    onClearActiveFilters,
    onCommitColumnFilter,
    onRemoveActiveFilter,
    onHiddenColumnsChange,
  } = useDataTable(props, dataTableLibDefaults);

  const selectionName = useId();
  const resolveMessage = useResolveMessage();
  const perPageCustom = merged.customProps?.perPage;
  const controlSize = getDataTableControlSize(merged.size);

  const checkboxSize = controlSize;

  const selectionSummary = resolveMessage(
    "{{selected}} of {{total}} row(s) selected.",
    selectedSlotProps.selectedCount,
    {
      total: selectedSlotProps.totalCount,
      selected: selectedSlotProps.selectedCount,
    },
  );

  const selectAllStatus = derived(() => {
    if (selectAllOffer === "offer") {
      return resolveMessage(
        "All {{count}} rows on this page are selected.",
        pageIds.length,
        { count: pageIds.length },
      );
    }

    if (selectAllOffer === "none") {
      return "";
    }

    if (selectedCount < resultCount) {
      return resolveMessage(
        "{{selected}} of {{total}} results selected.",
        selectedCount,
        { total: resultCount, selected: selectedCount },
      );
    }

    return resolveMessage("All {{total}} results are selected.", resultCount, {
      total: resultCount,
    });
  });

  const renderBodyRow = (
    { key, kind, view: row }: (typeof bodyRows)[number],
    index?: number,
  ) => {
    const position = isNil(index)
      ? {}
      : { "data-index": index, "aria-rowindex": index + 2 };

    if (kind === "detail") {
      return (
        <TableRow key={key} {...position}>
          <TableCell
            colSpan={columnCount}
            classes={{
              root: cn({
                "p-0": true,
                "border-0": !row.expanded,
              }),
            }}
          >
            <div
              aria-hidden={!row.expanded}
              className={cn({
                "grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none": true,
                "grid-rows-[1fr]": row.expanded,
                "grid-rows-[0fr]": !row.expanded,
              })}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="p-3">{slots?.expanded?.(row.original)}</div>
              </div>
            </div>
          </TableCell>
        </TableRow>
      );
    }

    return (
      <TableRow key={key} {...position} {...merged.customProps?.row}>
        {row.cells.map((cell) => {
          if (cell.isSelection) {
            return (
              <DataTableSelectionCell
                cell={cell}
                key={cell.id}
                rowId={row.id}
                selected={row.selected}
                getCellBind={getCellBind}
                onToggleRow={onToggleRow}
                getCellAlign={getCellAlign}
                checkboxSize={checkboxSize}
                selectionName={selectionName}
                selectionMultiple={selectionMultiple}
                radioProps={merged.customProps?.radio}
                checkboxProps={merged.customProps?.checkbox}
              />
            );
          }

          if (cell.isExpand) {
            return (
              <DataTableExpandCell
                cell={cell}
                key={cell.id}
                rowId={row.id}
                expanded={row.expanded}
                getCellBind={getCellBind}
                getCellAlign={getCellAlign}
                onToggleExpand={onToggleExpand}
              />
            );
          }

          return (
            <DataTableBodyCell
              cell={cell}
              key={cell.id}
              fixedLayout={fixedLayout}
              getCellBind={getCellBind}
              getCellAlign={getCellAlign}
              content={resolveDataTableItemContent(
                slots?.item?.[cell.id],
                row.original,
                cell,
              )}
            />
          );
        })}
      </TableRow>
    );
  };

  const pageStatus = resolveMessage("Page {{page}} of {{count}}", {
    page: paginationSlotProps.page,
    count: paginationSlotProps.count,
  });

  return (
    <div {...rootBind}>
      {showToolbar ? (
        <div {...toolbarBind}>
          <div className="min-w-0 flex-1">{slots?.toolbar}</div>

          <div className="flex min-w-0 items-center gap-2">
            {visibilityEnabled ? (
              <DataTableColumnsMenu
                items={visibilityItems}
                buttonSize={controlSize}
                overlay={merged.columnsOverlay}
                onChange={onHiddenColumnsChange}
                reorderable={merged.reorderable}
                defaultOrder={defaultColumnOrder}
                onOrderChange={onColumnOrderChange}
                showFooter={merged.columnsShowFooter}
              />
            ) : null}

            {showActions ? (
              <DataTableActionsMenu
                groups={actionGroups}
                buttonSize={controlSize}
                selectedCount={selectedCount}
                getContext={getActionContext}
              />
            ) : null}

            {slots?.toolbarActions}

            {showSearch ? (
              <div className="min-w-0" ref={toolbarSearchRef}>
                {slots?.search ?? (
                  <DataTableSearch
                    size={controlSize}
                    value={searchValue}
                    onChange={onChangeSearch}
                    fieldProps={merged.customProps?.search}
                  />
                )}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {activeFilters.length > 0 ? (
        <div
          role="group"
          ref={activeFiltersRef}
          aria-label={resolveMessage("Active filters")}
          {...activeFiltersBind}
        >
          {activeFilters.map((chip) => {
            return (
              <Chip
                dismissible
                key={chip.id}
                size={controlSize}
                data-filter-id={chip.id}
                onDismiss={() => {
                  onRemoveActiveFilter(chip.id);
                }}
                clearLabel={resolveMessage("Remove {{column}} filter", {
                  column: chip.label,
                })}
              >
                <span className="font-medium">{chip.label}:</span> {chip.value}
              </Chip>
            );
          })}

          <Button
            size="xs"
            variant="flat"
            color="primary"
            onClick={onClearActiveFilters}
          >
            {resolveMessage("Clear filters")}
          </Button>
        </div>
      ) : null}

      <div {...frameBind}>
        {showSelected && selectionMultiple ? (
          <div role="status" className="sr-only">
            {selectAllStatus}
          </div>
        ) : null}

        {selectAllOffer !== "none" ? (
          <div {...selectAllBind}>
            <span aria-hidden="true">{selectAllStatus}</span>

            <Button
              size="xs"
              variant="flat"
              color="primary"
              onClick={
                selectAllOffer === "offer" ? onSelectAllResults : clearSelection
              }
            >
              {selectAllOffer === "offer"
                ? resolveMessage("Select all {{total}} results", resultCount, {
                    total: resultCount,
                  })
                : resolveMessage("Clear selection")}
            </Button>
          </div>
        ) : null}

        <div className="relative">
          <Table {...tableProps}>
            <TableHeader {...merged.customProps?.header}>
              <TableRow
                aria-rowindex={ariaRowCount ? 1 : undefined}
                {...merged.customProps?.row}
              >
                {headerViews.map((header) => {
                  return (
                    <DataTableHeadCell
                      key={header.id}
                      header={header}
                      getHeadBind={getHeadBind}
                      getHeadAlign={getHeadAlign}
                      checkboxSize={checkboxSize}
                      onTogglePage={onTogglePage}
                      onToggleSort={onToggleSort}
                      selectAllState={selectAllState}
                      filterOverlay={merged.filterOverlay}
                      selectionMultiple={selectionMultiple}
                      getResizeHandleBind={getResizeHandleBind}
                      onCommitColumnFilter={onCommitColumnFilter}
                      checkboxProps={merged.customProps?.checkbox}
                    />
                  );
                })}
              </TableRow>
              {merged.loading && loadingBar ? (
                <TableRow classes={{ root: "h-0" }}>
                  <TableCell
                    colSpan={columnCount}
                    classes={{
                      root: "relative h-0 border-0 p-0 after:hidden",
                    }}
                  >
                    <div {...loadingBarBind}>
                      {slots?.loading ?? (
                        <Progress
                          size="xs"
                          rounded="none"
                          {...merged.customProps?.progress}
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableHeader>

            <TableBody {...merged.customProps?.body}>
              {showEmpty ? (
                <TableRow>
                  <TableCell align="center" colSpan={columnCount}>
                    <div {...emptyBind}>
                      {slots?.empty ?? (
                        <EmptyState
                          icon="inbox"
                          size={merged.size}
                          title={resolveMessage("No data")}
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}

              {!showEmpty && isVirtual ? (
                <Suspense
                  fallback={take(bodyRows, DATATABLE_VIRTUAL_INITIAL_ROWS).map(
                    (row, index) => renderBodyRow(row, index),
                  )}
                >
                  <DataTableVirtualRows
                    rows={bodyRows}
                    renderRow={renderBodyRow}
                    columnCount={columnCount}
                    areaRef={tableScrollElRef}
                  />
                </Suspense>
              ) : null}

              {!showEmpty && !isVirtual
                ? bodyRows.map((row) => renderBodyRow(row))
                : null}
            </TableBody>

            {summaryCells ? (
              <TableFooter>
                <TableRow
                  aria-rowindex={ariaRowCount}
                  {...merged.customProps?.row}
                >
                  {summaryCells.map((cell) => {
                    return (
                      <TableCell
                        key={cell.id}
                        align={getCellAlign(cell)}
                        {...getCellBind(cell)}
                      >
                        {cell.content}
                      </TableCell>
                    );
                  })}
                </TableRow>
              </TableFooter>
            ) : null}
          </Table>
          {merged.loading ? (
            <div {...loadingBind} aria-hidden={loadingBar || undefined}>
              {!loadingBar ? (slots?.loading ?? <LoadingSpin />) : null}
            </div>
          ) : null}
        </div>

        {hasNamedSlot(slots, "footer") ? (
          <div {...footerBind}>{slots?.footer}</div>
        ) : null}

        {showFooterBar ? (
          <div {...footerBarBind}>
            <div {...paginationBind}>
              {showSelected
                ? renderDataTableSlot(
                    slots?.selected,
                    selectedSlotProps,
                    <div {...selectedBind}>{selectionSummary}</div>,
                  )
                : null}

              {showPerPage
                ? renderDataTableSlot(
                    slots?.perPage,
                    perPageSlotProps,
                    <div className="flex shrink-0 items-center gap-2">
                      <span {...perPageLabelBind}>
                        {resolveMessage("Rows per page")}
                      </span>
                      <Select
                        hideErrorMessage
                        clearable={false}
                        size={controlSize}
                        aria-label={resolveMessage("Rows per page")}
                        {...perPageCustom}
                        overlay="menu"
                        value={perPageSlotProps.perPage}
                        options={perPageSlotProps.options.map((value) => {
                          return { value, label: String(value) };
                        })}
                        classes={{
                          ...perPageCustom?.classes,
                          root: cn("w-20", perPageCustom?.classes?.root),
                        }}
                        onChange={(value) => {
                          const next = Number(value);

                          if (!Number.isFinite(next) || next < 1) {
                            return;
                          }

                          perPageSlotProps.onPerPageChange(next);
                        }}
                        customProps={{
                          ...perPageCustom?.customProps,
                          listbox: {
                            matchWidth: true,
                            showCheckmark: false,
                            ...perPageCustom?.customProps?.listbox,
                          },
                        }}
                      />
                    </div>,
                  )
                : null}

              {showPager ? (
                <div className="flex shrink-0 items-center gap-3">
                  {resolvedPageCount !== undefined &&
                  !hasNamedSlot(slots, "pagination") ? (
                    <span {...pageStatusBind}>{pageStatus}</span>
                  ) : null}

                  {renderDataTableSlot(
                    slots?.pagination,
                    paginationSlotProps,
                    cursorPaged ? (
                      <Pagination
                        size={controlSize}
                        {...merged.customProps?.cursorPagination}
                        mode="simple"
                        onNext={paginationSlotProps.onNext}
                        hasNext={paginationSlotProps.hasNext}
                        onPrevious={paginationSlotProps.onPrevious}
                        hasPrevious={paginationSlotProps.hasPrevious}
                      />
                    ) : resolvedPageCount !== undefined ? (
                      <DataTablePagination
                        size={controlSize}
                        page={paginationSlotProps.page}
                        count={paginationSlotProps.count}
                        {...merged.customProps?.pagination}
                        onChange={paginationSlotProps.onPageChange}
                      />
                    ) : null,
                  )}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default memo(DataTable) as typeof DataTable;
