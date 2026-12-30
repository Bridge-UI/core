// ** External Imports
import { isNil } from "es-toolkit/compat";

// ** Local Imports
import type { ListboxOption, ListboxValue } from "@/Domain/select";
import { isScrollableOnAxis } from "@/Runtime";

/**
 * Development warning for a Listbox with `virtual` and composed children.
 */
export const LISTBOX_VIRTUAL_CHILDREN_WARNING =
  "[Bridge UI] Listbox ignores `virtual` when its options are composed children. Pass `options` instead.";

/**
 * Index of the first option that is not disabled, or `-1`.
 */
export function findFirstEnabledOptionIndex(options: ListboxOption[]) {
  return options.findIndex((option) => !option.disabled);
}

/**
 * Index of the last option that is not disabled, or `-1`.
 */
export function findLastEnabledOptionIndex(options: ListboxOption[]) {
  for (let index = options.length - 1; index >= 0; index -= 1) {
    if (!options[index]?.disabled) {
      return index;
    }
  }

  return -1;
}

/**
 * Moves the highlight by `delta`, wrapping around and skipping disabled
 * options. With no highlight, `delta > 0` starts at the first enabled option
 * and `delta < 0` at the last one. Returns `-1` when nothing is enabled.
 */
export function moveListboxHighlight(
  options: ListboxOption[],
  currentIndex: number,
  delta: number,
) {
  if (!options.length) {
    return -1;
  }

  if (currentIndex < 0) {
    return delta > 0
      ? findFirstEnabledOptionIndex(options)
      : findLastEnabledOptionIndex(options);
  }

  let index = currentIndex;

  for (let step = 0; step < options.length; step += 1) {
    index = (index + delta + options.length) % options.length;

    if (!options[index]?.disabled) {
      return index;
    }
  }

  return -1;
}

/**
 * Index of the first enabled option that `isSelected` accepts, or `-1`.
 */
export function findSelectedListboxOptionIndex(
  options: ListboxOption[],
  isSelected?: (value: ListboxValue) => boolean,
) {
  if (!isSelected) {
    return -1;
  }

  return options.findIndex(
    (option) => !option.disabled && isSelected(option.value),
  );
}

/**
 * Index of each option by its value (as a string), so a row does not search the
 * whole list for its own index. The first option wins when values repeat.
 */
export function mapListboxOptionIndexes(options: ListboxOption[]) {
  const indexes = new Map<string, number>();

  for (const [index, option] of options.entries()) {
    const key = String(option.value);

    if (!indexes.has(key)) {
      indexes.set(key, index);
    }
  }

  return indexes;
}

/**
 * DOM id of the option at `index` inside listbox `listboxId`.
 */
export function getListboxOptionId(listboxId: string, index: number) {
  return `${listboxId}-option-${index}`;
}

/**
 * `aria-activedescendant` for the highlighted option, or `undefined` when
 * nothing is highlighted.
 */
export function getListboxActiveDescendantId(
  listboxId: string,
  highlightedIndex: number,
) {
  if (highlightedIndex < 0) {
    return undefined;
  }

  return getListboxOptionId(listboxId, highlightedIndex);
}

/**
 * Closest ancestor of `option` that scrolls vertically, up to the overlay that
 * holds the listbox, so the page behind it never scrolls.
 */
function findListboxScrollArea(option: HTMLElement) {
  const overlay = option.closest('[role="menu"], [role="dialog"]');

  let current = option.parentElement;

  while (!isNil(current)) {
    if (isScrollableOnAxis(current, "y")) {
      return current;
    }

    if (current === overlay) {
      return null;
    }

    current = current.parentElement;
  }

  return null;
}

/**
 * Height of the sticky section title above `option`, or `0`. The option sits
 * inside its row, and the title is a sibling of the row.
 */
function getListboxStickyTitleHeight(option: HTMLElement) {
  let current = option.parentElement?.previousElementSibling;

  while (!isNil(current)) {
    const isOption = !isNil(current.querySelector('[role="option"]'));

    if (!isOption && window.getComputedStyle(current).position === "sticky") {
      return current.getBoundingClientRect().height;
    }

    current = current.previousElementSibling;
  }

  return 0;
}

/**
 * Scrolls the listbox just enough to show the option with the DOM id
 * `optionId`, below the sticky title of its section. Does nothing when the
 * option is already visible or the listbox does not scroll.
 */
export function scrollListboxOptionIntoView(optionId: string) {
  const option = document.getElementById(optionId);

  if (isNil(option)) {
    return;
  }

  const area = findListboxScrollArea(option);

  if (isNil(area)) {
    return;
  }

  const areaRect = area.getBoundingClientRect();
  const optionRect = option.getBoundingClientRect();

  // The rects are scaled while the overlay opens, `scrollTop` is not.
  const scale = areaRect.height / area.offsetHeight || 1;

  const areaTop = areaRect.top + area.clientTop * scale;
  const areaBottom = areaTop + area.clientHeight * scale;
  const above = optionRect.top - areaTop - getListboxStickyTitleHeight(option);
  const below = optionRect.bottom - areaBottom;

  if (above < 0) {
    area.scrollTop += above / scale;

    return;
  }

  if (below > 0) {
    area.scrollTop += Math.min(above, below) / scale;
  }
}
