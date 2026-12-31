// ** External Imports
import {
  Virtualizer,
  elementScroll,
  observeElementOffset,
  observeElementRect,
  type Range,
  type VirtualizerOptions,
} from "@tanstack/virtual-core";
import { isEqual, isNil, noop } from "es-toolkit/compat";

/**
 * Row of a virtual list. The key is unique and follows the row when it moves.
 */
export interface VirtualRow {
  /**
   * Key of the row.
   */
  key: string;
}

/**
 * An entry of a virtual list: a rendered row, or the space of the rows that are
 * not rendered.
 */
export type VirtualRowItem<Row extends VirtualRow> =
  | {
      index: number;
      key: string;
      kind: "row";
      row: Row;
    }
  | {
      /**
       * Number of rows it stands for.
       */
      count: number;
      key: string;
      kind: "spacer";

      /**
       * Height in px. Negative when the rows below it move up instead.
       */
      size: number;
    };

/**
 * Position of a rendered row, in px from the top of the list.
 */
export interface VirtualRowPosition {
  /**
   * Bottom of the row.
   */
  end: number;

  /**
   * Index of the row, counting the section titles.
   */
  index: number;

  /**
   * Top of the row.
   */
  start: number;
}

/**
 * Spacing of the list around and between its rows, in px.
 */
export interface VirtualRowSpacing {
  /**
   * Space between two rows.
   */
  gap: number;

  /**
   * Space below the last row.
   */
  paddingEnd: number;

  /**
   * Space above the first row.
   */
  paddingStart: number;
}

/**
 * Handle of a virtual list. `State` is what it reads on every render.
 */
export interface VirtualRows<State, Row extends VirtualRow> {
  /**
   * Stops observing the list. `sync` starts it again.
   */
  destroy: () => void;

  /**
   * Entries to render for `state`. Safe to call while rendering.
   */
  getItems: (state: State) => VirtualRowItem<Row>[];

  /**
   * Reads the rendered rows back. Call it after every render.
   */
  sync: () => void;
}

/**
 * Options of {@link createVirtualRows}.
 */
export interface VirtualRowsOptions<
  Row extends VirtualRow,
  Kind extends string,
> {
  /**
   * The element with the rows and the one that scrolls it, or `null` while they
   * are not in the document.
   */
  getElements: () => null | { area: HTMLElement; list: HTMLElement };

  /**
   * Indexes of the rows to render, in order.
   */
  getIndexes: (range: Range, rows: Row[]) => number[];

  /**
   * Kind of a row. The rows of a kind have about the same height.
   */
  getKind: (row: Row | undefined) => Kind;

  /**
   * Height assumed for the scroll area until it is measured.
   */
  initialHeight: number;

  /**
   * Heights assumed until the first rows are measured, by kind.
   */
  initialSizes: Record<Kind, number>;

  /**
   * Spacing assumed until the list is measured.
   */
  initialSpacing: VirtualRowSpacing;

  /**
   * Height of a rendered row, or `0` when it has none yet. `entry` comes from
   * the observer that watches the row.
   */
  measureRow: (
    element: HTMLElement,
    entry: undefined | ResizeObserverEntry,
  ) => number;

  /**
   * Runs when the list starts to be observed. Returns the cleanup.
   */
  onAttach?: (area: HTMLElement, list: HTMLElement) => () => void;

  /**
   * Asks for a new render. With `sync`, the scroll was just corrected and the
   * render has to happen before the next paint, or the rows jump.
   */
  onChange: (sync: boolean) => void;

  /**
   * Runs after the rows are measured. May scroll the area.
   */
  onMeasured?: (area: HTMLElement) => void;

  /**
   * Runs after the virtualizer sets the scroll position.
   */
  onScrollWritten?: (scrollTop: number) => void;

  /**
   * Rows rendered above and below the visible area.
   */
  overscan: number;

  /**
   * Heights to assume for the rows that are not rendered, from the ones that
   * are, or `null` to try again on the next render.
   */
  readSizes: (
    elements: HTMLElement[],
    rows: Row[],
  ) => null | Record<Kind, number>;

  /**
   * Reads the spacing of the list from the page.
   */
  readSpacing: (list: HTMLElement, area: HTMLElement) => VirtualRowSpacing;

  /**
   * Reads the spacing after every render, for when it changes with the content.
   */
  watchSpacing?: boolean;
}

/**
 * Gives the rows pinned above the visible area their real position back. While
 * a gesture runs on iOS and Safari the virtualizer cannot write the scroll, so
 * it draws every row `heldOffset` px higher instead. The space above the visible
 * rows has to take that shift, and it only does when the pinned rows above it
 * stay in place.
 */
export function releaseVirtualPinnedRows(
  positions: VirtualRowPosition[],
  startIndex: number,
  heldOffset: number,
): VirtualRowPosition[] {
  if (heldOffset === 0) {
    return positions;
  }

  let first = positions.findIndex(({ index }) => index >= startIndex);

  // The overscan is next to the visible rows, so it moves with them.
  while (
    first > 0 &&
    positions[first - 1]!.index === positions[first]!.index - 1
  ) {
    first -= 1;
  }

  return positions.map((position, order) => {
    if (order >= first) {
      return position;
    }

    return {
      index: position.index,
      end: position.end + heldOffset,
      start: position.start + heldOffset,
    };
  });
}

/**
 * Puts a spacer in the place of each run of rows that is not rendered. The list
 * adds its gap around the spacer as around any row, so the spacer leaves it out.
 * A row that does not start where the previous one ends gets a spacer too: near
 * the top, there are no hidden rows to take the shift of a gesture on iOS.
 */
export function getVirtualRowItems<Row extends VirtualRow>(
  positions: VirtualRowPosition[],
  rows: Row[],
  totalSize: number,
  { gap, paddingEnd, paddingStart }: VirtualRowSpacing,
) {
  const items: VirtualRowItem<Row>[] = [];

  let nextIndex = 0;
  let offset = paddingStart;

  function addSpacer(index: number, start: number) {
    if (index === nextIndex && Math.abs(start - offset) < 0.5) {
      return;
    }

    items.push({
      kind: "spacer",
      count: index - nextIndex,
      key: `spacer-${nextIndex}`,
      size: start - gap - offset,
    });
  }

  for (const { end, index, start } of positions) {
    const row = rows[index];

    if (isNil(row)) {
      continue;
    }

    addSpacer(index, start);
    items.push({ row, index, kind: "row", key: row.key });

    nextIndex = index + 1;
    offset = end + gap;
  }

  if (nextIndex < rows.length) {
    addSpacer(rows.length, totalSize - paddingEnd + gap);
  }

  return items;
}

/**
 * Style of a spacer. Elements cannot have a negative height, so a negative size
 * pulls the next row up with the margin.
 */
export function getVirtualSpacerStyle(size: number) {
  return {
    height: `${Math.max(0, size)}px`,
    marginBottom: `${Math.min(0, size)}px`,
  };
}

/**
 * Height a row takes in the list, with its margins.
 */
export function measureVirtualRow(
  element: HTMLElement,
  entry: undefined | ResizeObserverEntry,
) {
  const height = entry?.borderBoxSize?.[0]?.blockSize ?? element.offsetHeight;

  if (height === 0) {
    return 0;
  }

  const style = window.getComputedStyle(element);
  const marginTop = Number.parseFloat(style.marginTop) || 0;
  const marginBottom = Number.parseFloat(style.marginBottom) || 0;

  return Math.round(height + marginTop + marginBottom);
}

/**
 * Renders only the rows near the visible area. The rows stay in the flow of the
 * list, so sticky elements keep working. Each rendered row must be a child of
 * the list with its index in `data-index`.
 */
export function createVirtualRows<Row extends VirtualRow, Kind extends string>({
  getKind,
  onChange,
  onAttach,
  overscan,
  readSizes,
  getIndexes,
  onMeasured,
  measureRow,
  getElements,
  readSpacing,
  initialSizes,
  watchSpacing,
  initialHeight,
  initialSpacing,
  onScrollWritten,
}: VirtualRowsOptions<Row, Kind>): VirtualRows<Row[], Row> {
  let rows: Row[] = [];
  let spacing = initialSpacing;
  let area: null | HTMLElement = null;
  let sizes: null | Record<Kind, number> = null;

  /**
   * Undoes `onAttach`.
   */
  let release: () => void = noop;

  /**
   * Whether `sync` is running. A render it asks for already happens before the
   * paint, and a framework may refuse a synchronous one at that point.
   */
  let syncing = false;

  /**
   * Tells the virtualizer the current scroll position right away.
   */
  let reportScroll: () => void = noop;

  /**
   * The virtualizer lays every row out again when it gets a new function, so the
   * same one is kept until the rows or the assumed heights change.
   */
  let itemKey = createItemKey();

  function createItemKey() {
    const keyRows = rows;
    const keySizes = sizes;

    return {
      rows: keyRows,
      sizes: keySizes,
      get: (index: number) => keyRows[index]?.key ?? String(index),
    };
  }

  function getOptions(): VirtualizerOptions<HTMLElement, HTMLElement, string> {
    const currentRows = rows;

    if (itemKey.rows !== rows || itemKey.sizes !== sizes) {
      itemKey = createItemKey();
    }

    return {
      ...spacing,
      overscan,
      getItemKey: itemKey.get,
      count: currentRows.length,
      getScrollElement: () => area,
      initialRect: { width: 0, height: initialHeight },
      rangeExtractor: (range) => getIndexes(range, currentRows),
      onChange: (_, sync) => {
        onChange(sync && !syncing);
      },
      estimateSize: (index) => {
        return (sizes ?? initialSizes)[getKind(currentRows[index])];
      },
      scrollToFn: (offset, options, instance) => {
        elementScroll(offset, options, instance);
        onScrollWritten?.(area?.scrollTop ?? 0);
      },
      observeElementRect: (instance, callback) => {
        return observeElementRect(instance, ({ width, height }) => {
          callback({ width, height: height || initialHeight });
        });
      },
      observeElementOffset: (instance, callback) => {
        const stop = observeElementOffset(instance, callback);

        reportScroll = () => callback(area?.scrollTop ?? 0, false);

        return () => {
          reportScroll = noop;
          stop?.();
        };
      },
      measureElement: (element, entry, instance) => {
        const index = instance.indexFromElement(element);
        const measured = entry
          ? undefined
          : instance.itemSizeCache.get(instance.options.getItemKey(index));

        return (
          measured ??
          (measureRow(element, entry) || instance.options.estimateSize(index))
        );
      },
    };
  }

  const virtualizer = new Virtualizer(getOptions());

  function detach() {
    if (isNil(area)) {
      return;
    }

    area.style.removeProperty("overflow-anchor");
    release();
    release = noop;
    area = null;
  }

  function attach(list: HTMLElement, nextArea: HTMLElement) {
    detach();

    sizes = null;
    area = nextArea;
    spacing = readSpacing(list, nextArea);

    // The virtualizer already corrects the scroll when a row changes size.
    area.style.setProperty("overflow-anchor", "none");
    release = onAttach?.(nextArea, list) ?? noop;

    virtualizer.setOptions(getOptions());
  }

  /**
   * Updates what is assumed about the list: its spacing and the heights of the
   * rows that are not rendered.
   */
  function readLayout(
    list: HTMLElement,
    nextArea: HTMLElement,
    elements: HTMLElement[],
  ) {
    let changed = false;

    if (watchSpacing) {
      const nextSpacing = readSpacing(list, nextArea);

      if (!isEqual(nextSpacing, spacing)) {
        changed = true;
        spacing = nextSpacing;
      }
    }

    if (isNil(sizes)) {
      sizes = readSizes(elements, rows);
      changed = changed || !isNil(sizes);
    }

    if (changed) {
      virtualizer.setOptions(getOptions());
      onChange(false);
    }
  }

  function measure() {
    const found = getElements();

    if (isNil(found)) {
      return;
    }

    if (found.area !== area) {
      attach(found.list, found.area);
    }

    const elements = [
      ...found.list.querySelectorAll<HTMLElement>(":scope > [data-index]"),
    ];

    readLayout(found.list, found.area, elements);
    virtualizer._willUpdate();

    for (const row of elements) {
      virtualizer.measureElement(row);
    }

    virtualizer.measureElement(null);

    const previousScrollTop = found.area.scrollTop;

    onMeasured?.(found.area);

    // The scroll event only comes in the next frame. Waiting for it would paint
    // the new area before its rows.
    if (found.area.scrollTop !== previousScrollTop) {
      reportScroll();
    }
  }

  return {
    destroy() {
      virtualizer._didMount()();
      detach();
    },
    sync() {
      syncing = true;

      try {
        measure();
      } finally {
        syncing = false;
      }
    },
    getItems(nextRows) {
      rows = nextRows;
      virtualizer.setOptions(getOptions());

      const positions = virtualizer.getVirtualItems();
      const [first] = positions;
      const heldOffset = first
        ? virtualizer.measurementsCache[first.index]!.start - first.start
        : 0;

      return getVirtualRowItems(
        releaseVirtualPinnedRows(
          positions,
          virtualizer.range?.startIndex ?? 0,
          heldOffset,
        ),
        rows,
        virtualizer.getTotalSize(),
        spacing,
      );
    },
  };
}
