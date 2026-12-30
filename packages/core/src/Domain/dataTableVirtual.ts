// ** External Imports
import { defaultRangeExtractor } from "@tanstack/virtual-core";
import { isNil, sumBy } from "es-toolkit/compat";
import { median } from "es-toolkit/math";

// ** Local Imports
import {
  createVirtualRows,
  type VirtualRowItem,
  type VirtualRows,
} from "@/Domain/virtualRows";

/**
 * Rows rendered above and below the visible area.
 */
const DATATABLE_VIRTUAL_OVERSCAN = 8;

/**
 * Height assumed for the scroll area until it is measured.
 */
const DATATABLE_VIRTUAL_INITIAL_HEIGHT = 512;

/**
 * Rows of a virtual DataTable rendered while the virtualization code loads.
 */
export const DATATABLE_VIRTUAL_INITIAL_ROWS = 20;

/**
 * Heights assumed until the first rows are measured, by kind, in px.
 */
const DATATABLE_VIRTUAL_ROW_SIZES = {
  row: 44,
  expanded: 80,
  collapsed: 0,
};

type DataTableRowKind = keyof typeof DATATABLE_VIRTUAL_ROW_SIZES;

/**
 * A `<tr>` of the table body: the row itself, or the one below it with the
 * expanded content.
 */
export interface DataTableBodyRow<View extends { expanded: boolean }> {
  /**
   * Unique key, from the id of the row.
   */
  key: string;

  /**
   * Which `<tr>` of the row it is.
   */
  kind: "row" | "detail";

  /**
   * The row it belongs to.
   */
  view: View;
}

/**
 * An entry of a virtual DataTable: a rendered `<tr>`, or the space of the ones
 * that are not rendered.
 */
export type DataTableVirtualItem<View extends { expanded: boolean }> =
  VirtualRowItem<DataTableBodyRow<View>>;

/**
 * Handle returned by {@link createDataTableVirtual}.
 */
export type DataTableVirtual<View extends { expanded: boolean }> = VirtualRows<
  DataTableBodyRow<View>[],
  DataTableBodyRow<View>
>;

/**
 * Lists every `<tr>` of the table body. With `expandable`, each row is followed
 * by the one with its expanded content.
 */
export function getDataTableBodyRows<
  View extends { expanded: boolean; id: string },
>(views: readonly View[], expandable: boolean): DataTableBodyRow<View>[] {
  return views.flatMap((view) => {
    const row = { view, kind: "row" as const, key: `row-${view.id}` };

    if (!expandable) {
      return [row];
    }

    return [row, { view, kind: "detail" as const, key: `detail-${view.id}` }];
  });
}

/**
 * Heights of the `<tr>` elements that take the place of hidden rows. Striped
 * tables color every second `<tr>`, so an even number of hidden rows needs two
 * of them to keep the colors in place. The one with the height comes last, next
 * to the rows: it has to look like a row there, or the row below it loses the
 * half of the collapsed border they share.
 */
export function getDataTableSpacerHeights(spacer: {
  count: number;
  size: number;
}) {
  const height = Math.max(0, spacer.size);

  return spacer.count % 2 === 0 ? [0, height] : [height];
}

/**
 * How far the table moves up, in px, as a number that is never positive. While a
 * gesture runs on iOS and Safari the rows are drawn higher than their real
 * position, and near the top there is no hidden space to take that shift. A
 * `<tr>` has no margin, so the whole table takes it.
 */
export function getDataTableShift<View extends { expanded: boolean }>(
  items: DataTableVirtualItem<View>[],
) {
  return sumBy(items, (item) => {
    return item.kind === "spacer" ? Math.min(0, item.size) : 0;
  });
}

function getDataTableRowKind(
  row: undefined | DataTableBodyRow<{ expanded: boolean }>,
): DataTableRowKind {
  if (row?.kind !== "detail") {
    return "row";
  }

  return row.view.expanded ? "expanded" : "collapsed";
}

/**
 * Exact height of a `<tr>`. Collapsed borders give the rows heights with half
 * pixels, and rounding them adds up over thousands of rows.
 */
function measureDataTableRow(
  element: HTMLElement,
  entry: undefined | ResizeObserverEntry,
) {
  const observed = entry?.borderBoxSize?.[0]?.blockSize;

  if (!isNil(observed)) {
    return observed;
  }

  const { height } = element.getBoundingClientRect();
  const table = element.closest("table");
  const scale = table
    ? table.getBoundingClientRect().height / table.offsetHeight
    : 1;

  // Inside a dialog that is still opening, the page shows the table scaled.
  return Math.abs(scale - 1) > 0.01 ? height / scale : height;
}

/**
 * Heights to assume for the rows that are not rendered, from the ones that are.
 */
function readDataTableRowSizes(
  elements: HTMLElement[],
  rows: DataTableBodyRow<{ expanded: boolean }>[],
) {
  const heights: Record<DataTableRowKind, number[]> = {
    row: [],
    expanded: [],
    collapsed: [],
  };

  for (const element of elements) {
    heights[getDataTableRowKind(rows[Number(element.dataset.index)])].push(
      measureDataTableRow(element, undefined),
    );
  }

  const row = heights.row.length > 0 ? median(heights.row) : 0;

  if (row === 0) {
    return null;
  }

  return {
    row,
    collapsed: heights.collapsed.length > 0 ? median(heights.collapsed) : 0,
    expanded:
      (heights.expanded.length > 0 && median(heights.expanded)) ||
      DATATABLE_VIRTUAL_ROW_SIZES.expanded,
  };
}

/**
 * Renders only the rows of a DataTable near its visible area. `getArea` returns
 * the element that scrolls, with the `<table>` as its child, and each rendered
 * `<tr>` must have its index in `data-index`.
 *
 * `onChange` asks for a new render. With `sync`, the scroll was just corrected
 * and the render has to happen before the next paint, or the rows jump.
 */
export function createDataTableVirtual<View extends { expanded: boolean }>({
  getArea,
  onChange,
}: {
  getArea: () => null | HTMLElement;
  onChange: (sync: boolean) => void;
}): DataTableVirtual<View> {
  let rows: DataTableBodyRow<View>[] = [];

  /**
   * Row that had the focus last. It stays rendered after it scrolls away, or
   * the page would lose the focus, and a menu opened from the row would close.
   */
  let focusedKey: null | string = null;

  /**
   * Shift of the last entries, for the next `sync`.
   */
  let shift = 0;

  /**
   * Table that is shifted now.
   */
  let shiftedTable: null | HTMLElement = null;

  function releaseShift() {
    shiftedTable?.style.removeProperty("margin-top");
    shiftedTable = null;
  }

  function applyShift() {
    if (shift === 0) {
      releaseShift();

      return;
    }

    shiftedTable =
      getArea()?.querySelector<HTMLElement>(":scope > table") ?? null;
    shiftedTable?.style.setProperty("margin-top", `${shift}px`);
  }

  const virtual = createVirtualRows<DataTableBodyRow<View>, DataTableRowKind>({
    onChange,
    watchSpacing: true,
    getKind: getDataTableRowKind,
    measureRow: measureDataTableRow,
    readSizes: readDataTableRowSizes,
    overscan: DATATABLE_VIRTUAL_OVERSCAN,
    initialSizes: DATATABLE_VIRTUAL_ROW_SIZES,
    initialHeight: DATATABLE_VIRTUAL_INITIAL_HEIGHT,
    initialSpacing: { gap: 0, paddingEnd: 0, paddingStart: 0 },
    getElements: () => {
      const area = getArea();
      const list = area?.querySelector<HTMLElement>(":scope > table > tbody");

      return isNil(area) || isNil(list) ? null : { area, list };
    },
    // The header is above the rows, in the same scroll area.
    readSpacing: (list) => {
      const header =
        list.parentElement?.querySelector<HTMLElement>(":scope > thead");

      return { gap: 0, paddingEnd: 0, paddingStart: header?.offsetHeight ?? 0 };
    },
    getIndexes: (range, currentRows) => {
      const indexes = new Set(defaultRangeExtractor(range));
      const focusedIndex = isNil(focusedKey)
        ? -1
        : currentRows.findIndex((row) => row.key === focusedKey);

      if (focusedIndex >= 0) {
        indexes.add(focusedIndex);
      }

      return [...indexes].sort((a, b) => a - b);
    },
    onAttach: (area, list) => {
      function handleFocus({ target }: FocusEvent) {
        const row = [...list.children].find((child) => {
          return child.contains(target as Node);
        });

        focusedKey =
          row instanceof HTMLElement
            ? (rows[Number(row.dataset.index)]?.key ?? null)
            : null;
      }

      area.addEventListener("focusin", handleFocus);

      return () => {
        area.removeEventListener("focusin", handleFocus);
      };
    },
  });

  return {
    sync() {
      applyShift();
      virtual.sync();
    },
    destroy() {
      releaseShift();
      virtual.destroy();
    },
    getItems(nextRows) {
      rows = nextRows;

      const items = virtual.getItems(nextRows);

      shift = getDataTableShift(items);

      return items;
    },
  };
}
