// ** External Imports
import { isFunction, isNil } from "es-toolkit/compat";

// ** Local Imports
import { hasDocument } from "@/Runtime/env";

/**
 * A handle for the focusable elements inside a container.
 */
export type FocusableHandle = {
  elements: () => HTMLElement[];
  first: () => undefined | HTMLElement;
  focusFirst: () => void;
  focusLast: () => void;
  last: () => undefined | HTMLElement;
  next: () => undefined | HTMLElement;
  previous: () => undefined | HTMLElement;
};

/**
 * Options for the focus trap.
 *
 * `allowOutsideFocus` lets portaled overlays (Menu, Snackbar) keep focus
 * outside `container`. `shouldEnforce` returning `false` pauses the trap
 * while a nested Modal / Drawer is open.
 */
export type FocusTrapOptions = {
  allowOutsideFocus?: (target: Node) => boolean;
  container: HTMLElement;
  disableAutoFocus?: boolean;
  disableEnforceFocus?: boolean;
  disableRestoreFocus?: boolean;
  shouldEnforce?: () => boolean;
};

/**
 * A focus trap.
 */
export type FocusTrap = {
  release: () => void;
};

/**
 * Content of a card that handles its own clicks, nested cards included.
 */
const CARD_INTERACTIVE_SELECTOR = [
  "a",
  "label",
  "input",
  "button",
  "select",
  "iframe",
  "summary",
  "textarea",
  "audio[controls]",
  "video[controls]",
  "[data-bridge-control-card]",
  '[tabindex]:not([tabindex^="-"])',
  '[contenteditable]:not([contenteditable="false"])',
  ...[
    "tab",
    "link",
    "radio",
    "button",
    "option",
    "slider",
    "switch",
    "textbox",
    "checkbox",
    "combobox",
    "menuitem",
    "treeitem",
    "searchbox",
    "spinbutton",
    "menuitemradio",
    "menuitemcheckbox",
  ].map((role) => `[role="${role}"]`),
].join(", ");

/**
 * Whether text is selected in `target`, as when a drag over it ends in a click.
 * A click on text that is already selected only clears the selection.
 */
function isSelectingText(target: Element) {
  const selection = target.ownerDocument.getSelection();

  if (!selection || selection.isCollapsed) {
    return false;
  }

  return selection.getRangeAt(0).intersectsNode(target);
}

/**
 * Activates a card's native input when its non-interactive surface is clicked.
 * Selecting the text of the card with a drag does not activate it. Every click
 * of a double click does, even though the browser selects a word.
 */
export function activateControlCard(
  root: HTMLElement,
  event: Pick<MouseEvent, "detail" | "target">,
  controlId: string,
) {
  const target = event.target;

  // React events bubble through portals, so the target may be outside the card.
  if (!(target instanceof Element) || !root.contains(target)) {
    return;
  }

  const interactive = target.closest(CARD_INTERACTIVE_SELECTOR);

  if (interactive && interactive !== root && root.contains(interactive)) {
    return;
  }

  if (event.detail < 2 && isSelectingText(target)) {
    return;
  }

  const input = Array.from(root.querySelectorAll("input")).find((element) => {
    return element.id === controlId;
  });

  if (!input || input.matches(":disabled") || input.readOnly) {
    return;
  }

  input.focus();
  input.click();
}

/**
 * Checks if an element is focusable.
 */
function isFocusableElement(element: HTMLElement): boolean {
  if (element.hasAttribute("disabled")) {
    return false;
  }

  if (element.tabIndex < 0) {
    return false;
  }

  if (element.getClientRects().length === 0) {
    return false;
  }

  const tag = element.tagName;

  if (tag === "A") {
    return element.hasAttribute("href");
  }

  if (
    tag === "INPUT" ||
    tag === "SELECT" ||
    tag === "TEXTAREA" ||
    tag === "BUTTON"
  ) {
    return true;
  }

  return element.tabIndex >= 0;
}

/**
 * Focus navigation inside a container (Menu lists, Modal panels, etc.).
 */
export function createFocusable(container: HTMLElement): FocusableHandle {
  function elements() {
    return getFocusableElements(container);
  }

  function first() {
    return elements()[0];
  }

  function last() {
    const list = elements();

    return list[list.length - 1];
  }

  function next() {
    const list = elements();

    if (list.length === 0) {
      return undefined;
    }

    const active = hasDocument() ? document.activeElement : null;

    if (active instanceof HTMLElement && container.contains(active)) {
      const index = list.indexOf(active);

      if (index >= 0) {
        return list[(index + 1) % list.length];
      }
    }

    return first();
  }

  function previous() {
    const list = elements();

    if (list.length === 0) {
      return undefined;
    }

    const active = hasDocument() ? document.activeElement : null;

    if (active instanceof HTMLElement && container.contains(active)) {
      const index = list.indexOf(active);

      if (index >= 0) {
        return list[(index - 1 + list.length) % list.length];
      }
    }

    return last();
  }

  return {
    last,
    next,
    first,
    elements,
    previous,
    focusLast() {
      last()?.focus({ preventScroll: true });
    },
    focusFirst() {
      first()?.focus({ preventScroll: true });
    },
  };
}

/**
 * Traps focus inside a container (auto-focus, enforce, restore).
 */
export function createFocusTrap(options: FocusTrapOptions): FocusTrap {
  const previouslyFocused =
    hasDocument() && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

  const {
    container,
    shouldEnforce,
    disableAutoFocus,
    allowOutsideFocus,
    disableEnforceFocus,
    disableRestoreFocus,
  } = options;

  const focusable = createFocusable(container);

  if (!disableAutoFocus) {
    if (focusable.first()) {
      focusable.focusFirst();
    } else if (!container.hasAttribute("tabindex")) {
      container.tabIndex = -1;
      container.focus({ preventScroll: true });
    }
  }

  let isEnforcingFocus = false;

  function handleFocusIn(event: FocusEvent) {
    if (disableEnforceFocus || !hasDocument() || isEnforcingFocus) {
      return;
    }

    if (shouldEnforce && !shouldEnforce()) {
      return;
    }

    const target = event.target;

    if (!(target instanceof Node) || container.contains(target)) {
      return;
    }

    if (allowOutsideFocus?.(target)) {
      return;
    }

    isEnforcingFocus = true;

    try {
      if (focusable.first()) {
        focusable.focusFirst();

        return;
      }

      if (document.activeElement !== container) {
        container.focus({ preventScroll: true });
      }
    } finally {
      isEnforcingFocus = false;
    }
  }

  if (!disableEnforceFocus && hasDocument()) {
    document.addEventListener("focusin", handleFocusIn);
  }

  return {
    release() {
      if (!disableEnforceFocus && hasDocument()) {
        document.removeEventListener("focusin", handleFocusIn);
      }

      if (
        disableRestoreFocus ||
        !previouslyFocused ||
        !isFunction(previouslyFocused.focus)
      ) {
        return;
      }

      previouslyFocused.focus({ preventScroll: true });
    },
  };
}

/**
 * Returns focusable descendants inside `container` in document order.
 */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  if (!hasDocument()) {
    return [];
  }

  const result: HTMLElement[] = [];

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      if (!(node instanceof HTMLElement)) {
        return NodeFilter.FILTER_SKIP;
      }

      return isFocusableElement(node)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_SKIP;
    },
  });

  while (walker.nextNode()) {
    result.push(walker.currentNode as HTMLElement);
  }

  return result;
}

/**
 * Focuses `element` again when the page lost the focus, as when a focused
 * button gets disabled. A focus that moved somewhere else is kept.
 */
export function restoreLostFocus(element: null | Element): void {
  const active = document.activeElement;
  const lost = isNil(active) || active === document.body;

  if (lost && element instanceof HTMLElement) {
    element.focus();
  }
}

/**
 * Whether `target` takes typed text, so its keys are not shortcuts.
 */
export function isEditableTarget(target: null | EventTarget): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (target.isContentEditable) {
    return true;
  }

  return ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName);
}
