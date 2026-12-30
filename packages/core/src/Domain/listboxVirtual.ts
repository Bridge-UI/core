// ** External Imports
import {
  Virtualizer,
  defaultRangeExtractor,
  elementScroll,
  observeElementOffset,
  observeElementRect,
  type Range,
  type VirtualizerOptions,
} from "@tanstack/virtual-core";
import { isNil, mean, noop } from "es-toolkit/compat";

// ** Local Imports
import {
  getListboxOptionId,
  scrollListboxOptionIntoView,
} from "@/Domain/listbox";
import type { ListboxRow } from "@/Domain/select";

/**
 * Rows rendered above and below the visible area.
 */
const LISTBOX_VIRTUAL_OVERSCAN = 6;

/**
 * Height assumed for the scroll area until it is measured (first render,
 * server render and environments without layout).
 */
const LISTBOX_VIRTUAL_INITIAL_HEIGHT = 240;

/**
 * Space the description adds to an option, for lists where only one of the two
 * kinds of option was measured.
 */
const LISTBOX_DESCRIPTION_SIZE = 14;

/**
 * Space above every section title but the first one of the list.
 */
const LISTBOX_SECTION_SPACE = 4;

/**
 * An entry of a virtual listbox: a rendered row, or the space of the rows that
 * are not rendered.
 */
export type ListboxVirtualItem =
  | {
      index: number;
      key: string;
      kind: "row";
      row: ListboxRow;
    }
  | {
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
export interface ListboxVirtualPosition {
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
export interface ListboxVirtualSpacing {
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
 * Height assumed for the rows that were not measured, by kind, in px.
 */
interface ListboxRowSizes {
  /**
   * Option with a description.
   */
  described: number;

  /**
   * Option without a description.
   */
  option: number;

  /**
   * Title of a section.
   */
  section: number;
}

/**
 * Heights assumed until the first rows are measured.
 */
const LISTBOX_VIRTUAL_ROW_SIZES: ListboxRowSizes = {
  option: 32,
  section: 32,
  described: 46,
};

/**
 * State a virtual listbox reads on every render.
 */
export interface ListboxVirtualState {
  /**
   * Index of the keyboard-highlighted option, or `-1`.
   */
  highlightedIndex: number;

  /**
   * Every row of the list, rendered or not.
   */
  rows: ListboxRow[];
}

/**
 * Handle returned by {@link createListboxVirtual}.
 */
export interface ListboxVirtual {
  /**
   * Stops observing the list. `sync` starts it again.
   */
  destroy: () => void;

  /**
   * Entries to render for `state`. Safe to call while rendering.
   */
  getItems: (state: ListboxVirtualState) => ListboxVirtualItem[];

  /**
   * Reads the rendered rows back. Call it after every render.
   */
  sync: () => void;
}

/**
 * Row index of the option at `optionIndex`, or `-1`. They differ because the
 * section titles are rows too.
 */
export function getListboxOptionRowIndex(
  rows: ListboxRow[],
  optionIndex: number,
) {
  if (optionIndex < 0) {
    return -1;
  }

  return rows.findIndex((row) => {
    return row.kind === "option" && row.index === optionIndex;
  });
}

/**
 * Indexes of the rows to render: the ones around the visible area, the
 * highlighted one (`aria-activedescendant` must point to a rendered option) and
 * the titles that may be stuck to the top of the area. The title of the current
 * section is always one of them, because `sticky` can also come from the props
 * of the section, which the rows do not know.
 */
export function getListboxVirtualIndexes(
  range: Range,
  rows: ListboxRow[],
  highlightedRowIndex: number,
) {
  const indexes = new Set(defaultRangeExtractor(range));

  if (highlightedRowIndex >= 0 && highlightedRowIndex < rows.length) {
    indexes.add(highlightedRowIndex);
  }

  let hasCurrentTitle = false;

  for (let index = range.startIndex; index >= 0; index -= 1) {
    const row = rows[index];

    if (row?.kind !== "section") {
      continue;
    }

    if (row.sticky || !hasCurrentTitle) {
      indexes.add(index);
      hasCurrentTitle = true;
    }

    if (row.sticky) {
      break;
    }
  }

  return [...indexes].sort((a, b) => a - b);
}

/**
 * Gives the rows pinned above the visible area their real position back. While
 * a gesture runs on iOS and Safari the virtualizer cannot write the scroll, so
 * it draws every row `heldOffset` px higher instead. The space above the visible
 * rows has to take that shift, and it only does when the pinned rows above it
 * stay in place.
 */
export function releaseListboxPinnedRows(
  positions: ListboxVirtualPosition[],
  startIndex: number,
  heldOffset: number,
): ListboxVirtualPosition[] {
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
export function getListboxVirtualItems(
  positions: ListboxVirtualPosition[],
  rows: ListboxRow[],
  totalSize: number,
  { gap, paddingEnd, paddingStart }: ListboxVirtualSpacing,
) {
  const items: ListboxVirtualItem[] = [];

  let nextIndex = 0;
  let offset = paddingStart;

  function addSpacer(index: number, start: number) {
    if (index === nextIndex && Math.abs(start - offset) < 0.5) {
      return;
    }

    items.push({
      kind: "spacer",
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
export function getListboxSpacerStyle(size: number) {
  return {
    height: `${Math.max(0, size)}px`,
    marginBottom: `${Math.min(0, size)}px`,
  };
}

function getListboxRowKind(row: undefined | ListboxRow): keyof ListboxRowSizes {
  if (row?.kind === "section") {
    return "section";
  }

  return row?.option.description ? "described" : "option";
}

/**
 * Height a row takes in the list, with its margins.
 */
function measureListboxRow(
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
 * Heights to assume for the rows that are not rendered, from the ones that are.
 * They depend on the `size` of the list and on its classes. Returns `null` when
 * no option has a height yet.
 */
function readListboxRowSizes(
  elements: HTMLElement[],
  rows: ListboxRow[],
): null | ListboxRowSizes {
  const heights: Record<keyof ListboxRowSizes, number[]> = {
    option: [],
    section: [],
    described: [],
  };

  for (const element of elements) {
    const height = measureListboxRow(element, undefined);

    if (height === 0) {
      continue;
    }

    const index = Number(element.dataset.index);
    const kind = getListboxRowKind(rows[index]);
    const isFirstTitle = kind === "section" && index === 0;

    heights[kind].push(isFirstTitle ? height + LISTBOX_SECTION_SPACE : height);
  }

  function average(kind: keyof ListboxRowSizes) {
    return heights[kind].length > 0
      ? Math.round(mean(heights[kind]))
      : undefined;
  }

  const described = average("described");
  const option =
    average("option") ??
    (isNil(described) ? undefined : described - LISTBOX_DESCRIPTION_SIZE);

  if (isNil(option)) {
    return null;
  }

  return {
    option,
    section: average("section") ?? option,
    described: described ?? option + LISTBOX_DESCRIPTION_SIZE,
  };
}

function readListboxSpacing(list: HTMLElement): ListboxVirtualSpacing {
  const style = window.getComputedStyle(list);

  return {
    gap: Number.parseFloat(style.rowGap) || 0,
    paddingStart: Number.parseFloat(style.paddingTop) || 0,
    paddingEnd: Number.parseFloat(style.paddingBottom) || 0,
  };
}

/**
 * Renders only the rows of a listbox near its visible area. The rows stay in
 * the flow of the list, so sticky titles keep working. Each rendered row must
 * have its index in `data-index`, and the parent of the element with the id
 * `listboxId` must be the one that scrolls.
 *
 * `onChange` asks for a new render. With `sync`, the scroll was just corrected
 * and the render has to happen before the next paint, or the rows jump.
 */
export function createListboxVirtual({
  onChange,
  listboxId,
}: {
  listboxId: string;
  onChange: (sync: boolean) => void;
}): ListboxVirtual {
  let highlightedRowIndex = -1;
  let area: null | HTMLElement = null;
  let rowSizes: null | ListboxRowSizes = null;
  let state: ListboxVirtualState = { rows: [], highlightedIndex: -1 };
  let spacing: ListboxVirtualSpacing = {
    gap: 2,
    paddingEnd: 4,
    paddingStart: 4,
  };

  /**
   * Whether the list keeps the highlighted option in view while the rows above
   * it are measured. Any scroll the list did not make itself ends it.
   */
  let following = true;

  /**
   * Last scroll position set by the list.
   */
  let ownScrollTop = 0;

  /**
   * Whether `sync` is running. A render it asks for already happens before the
   * paint, and a framework may refuse a synchronous one at that point.
   */
  let syncing = false;

  /**
   * Tells the virtualizer the current scroll position right away.
   */
  let reportScroll: () => void = noop;

  function getOptions(): VirtualizerOptions<HTMLElement, HTMLElement, string> {
    const { rows } = state;

    return {
      ...spacing,
      count: rows.length,
      getScrollElement: () => area,
      overscan: LISTBOX_VIRTUAL_OVERSCAN,
      getItemKey: (index) => rows[index]?.key ?? String(index),
      initialRect: { width: 0, height: LISTBOX_VIRTUAL_INITIAL_HEIGHT },
      onChange: (_, sync) => {
        onChange(sync && !syncing);
      },
      rangeExtractor: (range) => {
        return getListboxVirtualIndexes(range, rows, highlightedRowIndex);
      },
      estimateSize: (index) => {
        return (rowSizes ?? LISTBOX_VIRTUAL_ROW_SIZES)[
          getListboxRowKind(rows[index])
        ];
      },
      scrollToFn: (offset, options, instance) => {
        elementScroll(offset, options, instance);
        ownScrollTop = area?.scrollTop ?? 0;
      },
      observeElementRect: (instance, callback) => {
        return observeElementRect(instance, ({ width, height }) => {
          callback({
            width,
            height: height || LISTBOX_VIRTUAL_INITIAL_HEIGHT,
          });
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
          (measureListboxRow(element, entry) ||
            instance.options.estimateSize(index))
        );
      },
    };
  }

  const virtualizer = new Virtualizer(getOptions());

  function handleScroll() {
    if (area && Math.abs(area.scrollTop - ownScrollTop) > 0.5) {
      following = false;
    }
  }

  function detach() {
    if (isNil(area)) {
      return;
    }

    area.style.removeProperty("overflow-anchor");
    area.removeEventListener("scroll", handleScroll);
    area = null;
  }

  function attach(list: HTMLElement, nextArea: HTMLElement) {
    detach();

    area = nextArea;
    rowSizes = null;
    spacing = readListboxSpacing(list);

    // The virtualizer already corrects the scroll when a row changes size.
    area.style.setProperty("overflow-anchor", "none");
    area.addEventListener("scroll", handleScroll, { passive: true });

    virtualizer.setOptions(getOptions());
  }

  /**
   * Reads the rendered rows and keeps the highlighted option in view.
   */
  function measure() {
    const list = document.getElementById(listboxId);
    const nextArea = list?.parentElement;

    if (isNil(list) || isNil(nextArea)) {
      return;
    }

    if (nextArea !== area) {
      attach(list, nextArea);
    }

    const elements = [
      ...list.querySelectorAll<HTMLElement>(":scope > [data-index]"),
    ];

    if (isNil(rowSizes)) {
      rowSizes = readListboxRowSizes(elements, state.rows);

      if (rowSizes) {
        virtualizer.setOptions(getOptions());
        onChange(false);
      }
    }

    virtualizer._willUpdate();

    for (const row of elements) {
      virtualizer.measureElement(row);
    }

    virtualizer.measureElement(null);

    if (following && state.highlightedIndex >= 0) {
      const previousScrollTop = nextArea.scrollTop;

      scrollListboxOptionIntoView(
        getListboxOptionId(listboxId, state.highlightedIndex),
      );
      ownScrollTop = nextArea.scrollTop;

      // The scroll event only comes in the next frame. Waiting for it would
      // paint the new area before its rows.
      if (ownScrollTop !== previousScrollTop) {
        reportScroll();
      }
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
    getItems(next) {
      const { rows, highlightedIndex } = state;

      if (
        next.highlightedIndex !== highlightedIndex ||
        next.rows.length < rows.length ||
        next.rows[0]?.key !== rows[0]?.key
      ) {
        following = true;
      }

      state = next;
      highlightedRowIndex = getListboxOptionRowIndex(
        next.rows,
        next.highlightedIndex,
      );
      virtualizer.setOptions(getOptions());

      const positions = virtualizer.getVirtualItems();
      const [first] = positions;
      const heldOffset = first
        ? virtualizer.measurementsCache[first.index]!.start - first.start
        : 0;

      return getListboxVirtualItems(
        releaseListboxPinnedRows(
          positions,
          virtualizer.range?.startIndex ?? 0,
          heldOffset,
        ),
        next.rows,
        virtualizer.getTotalSize(),
        spacing,
      );
    },
  };
}
