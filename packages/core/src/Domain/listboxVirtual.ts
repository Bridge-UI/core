// ** External Imports
import { defaultRangeExtractor, type Range } from "@tanstack/virtual-core";
import { isNil, mean } from "es-toolkit/compat";

// ** Local Imports
import {
  getListboxOptionId,
  scrollListboxOptionIntoView,
} from "@/Domain/listbox";
import type { ListboxRow } from "@/Domain/select";
import {
  createVirtualRows,
  measureVirtualRow,
  type VirtualRowItem,
  type VirtualRowSpacing,
  type VirtualRows,
} from "@/Domain/virtualRows";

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
 * An entry of a virtual listbox: a rendered row, or the space of the rows that
 * are not rendered.
 */
export type ListboxVirtualItem = VirtualRowItem<ListboxRow>;

/**
 * Handle returned by {@link createListboxVirtual}.
 */
export type ListboxVirtual = VirtualRows<ListboxVirtualState, ListboxRow>;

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

function getListboxRowKind(row: undefined | ListboxRow): keyof ListboxRowSizes {
  if (row?.kind === "section") {
    return "section";
  }

  return row?.option.description ? "described" : "option";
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
    const height = measureVirtualRow(element, undefined);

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

function readListboxSpacing(list: HTMLElement): VirtualRowSpacing {
  const style = window.getComputedStyle(list);

  return {
    gap: Number.parseFloat(style.rowGap) || 0,
    paddingStart: Number.parseFloat(style.paddingTop) || 0,
    paddingEnd: Number.parseFloat(style.paddingBottom) || 0,
  };
}

/**
 * Renders only the rows of a listbox near its visible area. Each rendered row
 * must have its index in `data-index`, and the parent of the element with the id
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
  let state: ListboxVirtualState = { rows: [], highlightedIndex: -1 };

  /**
   * Whether the list keeps the highlighted option in view while the rows above
   * it are measured. Any scroll the list did not make itself ends it.
   */
  let following = true;

  /**
   * Last scroll position set by the list.
   */
  let ownScrollTop = 0;

  const virtual = createVirtualRows<ListboxRow, keyof ListboxRowSizes>({
    onChange,
    getKind: getListboxRowKind,
    measureRow: measureVirtualRow,
    readSizes: readListboxRowSizes,
    readSpacing: readListboxSpacing,
    overscan: LISTBOX_VIRTUAL_OVERSCAN,
    initialSizes: LISTBOX_VIRTUAL_ROW_SIZES,
    initialHeight: LISTBOX_VIRTUAL_INITIAL_HEIGHT,
    initialSpacing: { gap: 2, paddingEnd: 4, paddingStart: 4 },
    onScrollWritten: (scrollTop) => {
      ownScrollTop = scrollTop;
    },
    getIndexes: (range, rows) => {
      return getListboxVirtualIndexes(range, rows, highlightedRowIndex);
    },
    getElements: () => {
      const list = document.getElementById(listboxId);
      const area = list?.parentElement;

      return isNil(list) || isNil(area) ? null : { area, list };
    },
    onMeasured: (area) => {
      if (following && state.highlightedIndex >= 0) {
        scrollListboxOptionIntoView(
          getListboxOptionId(listboxId, state.highlightedIndex),
        );
        ownScrollTop = area.scrollTop;
      }
    },
    onAttach: (area) => {
      function handleScroll() {
        if (Math.abs(area.scrollTop - ownScrollTop) > 0.5) {
          following = false;
        }
      }

      area.addEventListener("scroll", handleScroll, { passive: true });

      return () => {
        area.removeEventListener("scroll", handleScroll);
      };
    },
  });

  return {
    sync: virtual.sync,
    destroy: virtual.destroy,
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

      return virtual.getItems(next.rows);
    },
  };
}
