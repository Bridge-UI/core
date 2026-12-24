// ** External Imports
import { maxBy, remove } from "es-toolkit/array";
import { get, isNil } from "es-toolkit/compat";

// ** Local Imports
import { resetActionHostRegistriesForTests } from "@/Layer/actionHost";
import { resetOpenMenuLayersForTests } from "@/Layer/menu";
import { createLayerId } from "@/Layer/registry";
import type { LayerId } from "@/Layer/types";
import { prefersReducedMotion } from "@/Runtime/color";
import { hasDocument, hasWindow } from "@/Runtime/env";
import type { SwipeDirection } from "@/Runtime/swipe";
import {
  transitionProps,
  type ModalTransition,
} from "@/Tokens/Modal/Transition";

/**
 * Base `z-index` for the first layer on the global stack. Each nested layer adds 1.
 *
 * Above common app chrome (e.g. Tailwind `z-50` sticky headers) so Drawer /
 * Modal / Menu overlays cover the page shell by default.
 *
 * Previously `50`. Chrome stacked between `50` and `1000` to sit above Bridge
 * overlays will now render underneath them.
 */
export const LAYER_STACK_BASE_Z_INDEX = 1000;

/**
 * Fallback ms to finish leave when `transitionend` never fires.
 * Matches `duration-300` modal transitions with a small buffer.
 */
export const MODAL_LEAVE_FALLBACK_MS = 350;

/**
 * CSS custom property set on `:root` while body scroll is locked.
 * Use on `position: fixed` / `sticky` chrome (e.g. site headers) if needed:
 * `padding-inline-end: var(--bridge-scrollbar-compensation, 0px)`.
 */
export const SCROLLBAR_COMPENSATION_VAR = "--bridge-scrollbar-compensation";

/**
 * What a layer on the stack is: a `"panel"` (`Modal`, `Drawer`) or a
 * `"floating"` one (menus, popovers, the others).
 */
export type LayerKind = "panel" | "floating";

type LayerStackEntry = {
  closing?: boolean;
  container?: HTMLElement;
  getOrigin: () => Node | null;
  id: LayerId;
  kind: LayerKind;
  lockScroll?: boolean;
  onEscape?: () => void;
  order: number;
  scrollLockReleased?: boolean;
  stackEffect?: string;
  trapsFocus?: boolean;
};

const stack: LayerStackEntry[] = [];

const stackListeners = new Set<() => void>();

const BODY_SCROLL_LOCK_STYLE_KEYS = [
  "top",
  "left",
  "right",
  "width",
  "overflow",
  "position",
  "paddingRight",
] as const;

type BodyScrollLockStyles = Record<
  (typeof BODY_SCROLL_LOCK_STYLE_KEYS)[number],
  string
>;

let savedScrollX = 0;
let savedScrollY = 0;
let nextStackOrder = 0;
let scrollLockCount = 0;
let savedBodyScrollLockStyles: null | BodyScrollLockStyles = null;
let escapeListener: null | ((event: KeyboardEvent) => void) = null;

/**
 * Handle returned when a layer is pushed onto the global stack.
 */
export type LayerStackHandle = {
  id: LayerId;
  level: number;
  order: number;
  release: () => void;
  releaseScrollLock: () => void;
  restoreScrollLock: () => void;

  /**
   * Marks the layer as leaving, so the panels below undo their stack effect
   * when the leave starts, not when it ends.
   */
  setClosing: (closing: boolean) => void;
  setContainer: (container: null | HTMLElement) => void;
  setLockScroll: (lockScroll: boolean) => void;

  /**
   * Updates the stack effect of a panel, read by the panels above it.
   */
  setStackEffect: (stackEffect: string | undefined) => void;
  zIndex: number;
};

/**
 * Read-only snapshot of one layer on the stack.
 */
export type LayerStackSnapshotEntry = {
  id: LayerId;
  kind: LayerKind;
  order: number;
  zIndex: number;
};

/**
 * Where a panel sits among the panels of the stack, from
 * {@link getLayerPanelPosition}.
 */
export type LayerPanelPosition = {
  /**
   * Whether the nearest panel below has a stack effect other than `"dim"`,
   * so this panel keeps its backdrop transparent.
   */
  coversEffect: boolean;

  /**
   * How many open panels are above this one. `0` when a panel above is
   * rendered inside this one, whose effect would move it too.
   */
  depth: number;
};

function notifyLayerStackListeners() {
  stackListeners.forEach((listener) => listener());
}

/**
 * Subscribes to global layer-stack changes (push / release). Use to refresh live
 * `zIndex` when a sibling layer closes and rank shifts.
 */
export function subscribeLayerStack(listener: () => void): () => void {
  stackListeners.add(listener);

  return () => {
    stackListeners.delete(listener);
  };
}

/**
 * Attaches the escape listener.
 */
function attachEscapeListener() {
  if (escapeListener || !hasWindow()) {
    return;
  }

  escapeListener = handleGlobalEscape;

  window.addEventListener("keydown", escapeListener);
}

/**
 * Detaches the escape listener.
 */
function detachEscapeListener() {
  if (!escapeListener || !hasWindow()) {
    return;
  }

  window.removeEventListener("keydown", escapeListener);

  escapeListener = null;
}

/**
 * Gets the topmost layer stack entry.
 */
function getTopStackEntry(): undefined | LayerStackEntry {
  return maxBy(stack, (entry) => entry.order);
}

/**
 * Handles the global escape key: closes the top-most layer. An Escape already
 * handled where it was pressed (default prevented, by a Select closing its
 * listbox for example) is left alone: the layer it closed may already be off
 * the stack, and the next one down would close too.
 */
function handleGlobalEscape(event: KeyboardEvent) {
  if (event.key !== "Escape" || event.defaultPrevented) {
    return;
  }

  const top = getTopStackEntry();

  if (!top?.onEscape) {
    return;
  }

  event.preventDefault();

  top.onEscape();
}

/**
 * Reads inline body styles that scroll-lock mutates.
 */
function readBodyScrollLockStyles(body: HTMLElement): BodyScrollLockStyles {
  return {
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow,
    position: body.style.position,
    paddingRight: body.style.paddingRight,
  };
}

/**
 * Writes inline body styles that scroll-lock mutates.
 */
function writeBodyScrollLockStyles(
  body: HTMLElement,
  styles: BodyScrollLockStyles,
) {
  BODY_SCROLL_LOCK_STYLE_KEYS.forEach((key) => {
    body.style[key] = styles[key];
  });
}

/**
 * Sets the scrollbar compensation CSS variable on `:root`.
 */
function setScrollbarCompensationVar(scrollbarWidth: number) {
  if (!hasDocument()) {
    return;
  }

  if (scrollbarWidth > 0) {
    document.documentElement.style.setProperty(
      SCROLLBAR_COMPENSATION_VAR,
      `${scrollbarWidth}px`,
    );
    return;
  }

  document.documentElement.style.removeProperty(SCROLLBAR_COMPENSATION_VAR);
}

/**
 * Locks the body scroll and compensates layout shift when the scrollbar is hidden.
 *
 * Pins `body` with `position: fixed`, `top: -scrollY`, and `left: -scrollX`.
 * `overflow: hidden` alone drops the viewport offset on mobile when the lock
 * is released.
 */
function lockBodyScroll() {
  if (!hasDocument()) {
    return;
  }

  scrollLockCount += 1;

  if (scrollLockCount !== 1) {
    return;
  }

  const body = document.body;

  savedBodyScrollLockStyles = readBodyScrollLockStyles(body);
  savedScrollX = hasWindow() ? window.scrollX : 0;
  savedScrollY = hasWindow() ? window.scrollY : 0;

  const scrollbarWidth = getScrollbarWidth();

  if (scrollbarWidth > 0) {
    const computedPaddingRight =
      Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;

    body.style.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
    setScrollbarCompensationVar(scrollbarWidth);
  }

  body.style.right = "0px";
  body.style.width = "100%";
  body.style.position = "fixed";
  body.style.overflow = "hidden";
  body.style.top = `-${savedScrollY}px`;
  body.style.left = `-${savedScrollX}px`;
}

/**
 * Rank of an entry among open layers sorted by `order` (used for `level` / `zIndex`).
 */
function getLayerStackOrderRank(id: LayerId): number {
  const sorted = [...stack].sort((left, right) => left.order - right.order);

  const rank = sorted.findIndex((entry) => entry.id === id);

  return rank < 0 ? 0 : rank;
}

/**
 * Width of the vertical scrollbar when the page overflows (0 when none is shown).
 */
function getScrollbarWidth(): number {
  if (!hasWindow() || !hasDocument()) {
    return 0;
  }

  return Math.max(0, window.innerWidth - document.documentElement.clientWidth);
}

/**
 * Restores body scroll for a layer without removing it from the stack.
 */
function releaseLayerScrollLock(id: LayerId) {
  const entry = stack.find((item) => item.id === id);

  if (!entry || entry.scrollLockReleased || entry.lockScroll === false) {
    return;
  }

  entry.scrollLockReleased = true;
  unlockBodyScroll();
}

/**
 * Locks body scroll again for a layer whose lock was released while leaving.
 */
function restoreLayerScrollLock(id: LayerId) {
  const entry = stack.find((item) => item.id === id);

  if (!entry || !entry.scrollLockReleased || entry.lockScroll === false) {
    return;
  }

  entry.scrollLockReleased = false;
  lockBodyScroll();
}

/**
 * Turns the body scroll lock of a layer on or off without removing it from
 * the stack. A layer whose lock was already released (leaving) only records
 * the new setting.
 */
function setLayerLockScroll(id: LayerId, lockScroll: boolean) {
  const entry = stack.find((item) => item.id === id);

  if (!entry || entry.lockScroll === lockScroll) {
    return;
  }

  entry.lockScroll = lockScroll;

  if (entry.scrollLockReleased) {
    return;
  }

  if (lockScroll) {
    lockBodyScroll();
  } else {
    unlockBodyScroll();
  }
}

/**
 * Maps a stack entry to a public snapshot shape.
 */
function toStackSnapshotEntry(entry: LayerStackEntry): LayerStackSnapshotEntry {
  const rank = getLayerStackOrderRank(entry.id);

  return {
    id: entry.id,
    kind: entry.kind,
    order: entry.order,
    zIndex: LAYER_STACK_BASE_Z_INDEX + rank,
  };
}

/**
 * Whether `inner` is rendered inside the root of `outer`.
 */
function isRenderedInside(inner: LayerStackEntry, outer: LayerStackEntry) {
  return Boolean(
    inner.container &&
    outer.container &&
    outer.container !== inner.container &&
    outer.container.contains(inner.container),
  );
}

/**
 * Position of a `Modal` or `Drawer` among the panels of the stack: how many
 * open panels are above it, and whether it covers a panel with a stack
 * effect. Menus, popovers and layers that are leaving do not count.
 */
export function getLayerPanelPosition(id: LayerId): LayerPanelPosition {
  const entry = stack.find((item) => item.id === id);

  if (!entry) {
    return { depth: 0, coversEffect: false };
  }

  const panels = stack.filter((item) => {
    return item.kind === "panel" && !item.closing && item.id !== id;
  });

  const above = panels.filter((item) => item.order > entry.order);

  const below = maxBy(
    panels.filter((item) => item.order < entry.order),
    (item) => item.order,
  );

  const nestedAbove = above.some((item) => isRenderedInside(item, entry));

  return {
    depth: nestedAbove ? 0 : above.length,
    coversEffect: Boolean(
      below &&
      !isNil(below.stackEffect) &&
      below.stackEffect !== "dim" &&
      !isRenderedInside(entry, below),
    ),
  };
}

/**
 * Unlocks the body scroll.
 */
function unlockBodyScroll() {
  if (!hasDocument()) {
    return;
  }

  scrollLockCount = Math.max(0, scrollLockCount - 1);

  if (scrollLockCount !== 0 || !savedBodyScrollLockStyles) {
    return;
  }

  writeBodyScrollLockStyles(document.body, savedBodyScrollLockStyles);
  savedBodyScrollLockStyles = null;
  setScrollbarCompensationVar(0);

  // `instant` overrides a host `scroll-behavior: smooth`, which would otherwise
  // animate the restore from the top of the page.
  if (hasWindow()) {
    window.scrollTo({
      top: savedScrollY,
      left: savedScrollX,
      behavior: "instant",
    });
  }

  savedScrollX = 0;
  savedScrollY = 0;
}

/**
 * Assigns a monotonic open order (parent render runs before child).
 */
export function acquireLayerStackOrder(): number {
  nextStackOrder += 1;

  return nextStackOrder;
}

/** How many layers fire `transitionend` on leave (overlay + panel when animated). */
export function countModalTransitionLayers(
  transition: keyof ModalTransition,
  options: { hideBackdrop?: boolean } = {},
): number {
  if (!hasModalTransition(transition)) {
    return 0;
  }

  return options.hideBackdrop ? 1 : 2;
}

/**
 * Tailwind transition class for the modal overlay.
 */
export function getModalOverlayTransitionClass(
  transition: keyof ModalTransition,
): string {
  return get(transitionProps, [transition, "overlay"], "");
}

/**
 * Tailwind transition class for the modal panel.
 */
export function getModalPanelTransitionClass(
  transition: keyof ModalTransition,
): string {
  return get(transitionProps, [transition, "panel"], "");
}

/**
 * Looks up a stack entry by id (live `zIndex` rank).
 */
export function getLayerStackEntry(
  id: LayerId,
): undefined | LayerStackSnapshotEntry {
  const entry = stack.find((item) => item.id === id);

  if (!entry) {
    return undefined;
  }

  return toStackSnapshotEntry(entry);
}

/**
 * Returns a read-only snapshot of open layers (for imperative APIs / debugging).
 */
export function getLayerStackSnapshot(): readonly LayerStackSnapshotEntry[] {
  return stack.map(toStackSnapshotEntry);
}

/**
 * Whether the modal uses enter/leave transition classes.
 */
export function hasModalTransition(
  transition: undefined | keyof ModalTransition,
): boolean {
  return !isNil(transition) && transition !== "none";
}

/**
 * Whether the given handle is the topmost layer on the stack.
 */
export function isLayerStackTop(id: LayerId): boolean {
  const top = getTopStackEntry();

  return top?.id === id;
}

/**
 * Whether `target` is inside a layer stacked above `layerId`.
 */
export function isFocusInHigherLayer(target: Node, layerId: LayerId): boolean {
  const current = stack.find((item) => item.id === layerId);

  if (!current) {
    return false;
  }

  return stack.some((entry) => {
    if (entry.order <= current.order) {
      return false;
    }

    return Boolean(entry.container?.contains(target));
  });
}

/**
 * Layer `entry` was opened from: the highest layer below it whose container
 * holds its origin. `null` when it was opened from outside every layer, or
 * when its origin is unknown.
 */
function findParentEntry(entry: LayerStackEntry): null | LayerStackEntry {
  const origin = entry.getOrigin();

  if (!origin) {
    return null;
  }

  const candidates = stack.filter((item) => {
    return (
      item.order < entry.order && Boolean(item.container?.contains(origin))
    );
  });

  return maxBy(candidates, (item) => item.order) ?? null;
}

/**
 * Whether `entry` was opened (directly or through other layers) from the
 * `ancestor` layer. A layer whose origin is unknown (opened from code while
 * nothing had focus, for example) is not nested in anything.
 */
function isDescendantEntry(
  entry: LayerStackEntry,
  ancestor: LayerStackEntry,
): boolean {
  let current = findParentEntry(entry);

  while (current && current.order >= ancestor.order) {
    if (current.id === ancestor.id) {
      return true;
    }

    current = findParentEntry(current);
  }

  return false;
}

/**
 * Whether `target` is inside a layer opened from `layerId` (directly or
 * through other layers). Unlike {@link isFocusInHigherLayer}, a layer opened
 * from elsewhere (an unrelated Modal, for example) does not count.
 */
export function isInsideNestedLayer(target: Node, layerId: LayerId): boolean {
  const current = stack.find((item) => item.id === layerId);

  if (!current) {
    return false;
  }

  return stack.some((entry) => {
    if (entry.order <= current.order) {
      return false;
    }

    if (!entry.container?.contains(target)) {
      return false;
    }

    return isDescendantEntry(entry, current);
  });
}

/**
 * Element focused when a layer opens: the usual origin of a Modal or Drawer.
 * `null` when nothing in particular has focus.
 */
export function getFocusedOrigin(): Node | null {
  if (!hasDocument()) {
    return null;
  }

  const active = document.activeElement;

  return active && active !== document.body ? active : null;
}

/**
 * Whether a focus-trapping layer is stacked above `layerId`.
 */
export function hasHigherFocusTrap(layerId: LayerId): boolean {
  const current = stack.find((item) => item.id === layerId);

  if (!current) {
    return false;
  }

  return stack.some((entry) => {
    return entry.trapsFocus === true && entry.order > current.order;
  });
}

/**
 * Focus-trap callbacks so nested overlays (Menu / Modal / Drawer / Snackbar)
 * can hold focus without the parent layer stealing it.
 */
export function getLayerFocusTrapGuards(getLayerId: () => LayerId): {
  allowOutsideFocus: (target: Node) => boolean;
  shouldEnforce: () => boolean;
} {
  return {
    shouldEnforce() {
      const id = getLayerId();

      return !id || !hasHigherFocusTrap(id);
    },
    allowOutsideFocus(target) {
      const id = getLayerId();

      return Boolean(id) && isFocusInHigherLayer(target, id);
    },
  };
}

/**
 * Registers a layer on the global stack (scroll lock + escape routing).
 * Pass `order` from {@link acquireLayerStackOrder} during render so parent/child
 * stacking matches visual order. Call `release()` when the layer closes.
 */
export function pushLayerStack(
  options: {
    container?: HTMLElement;
    id?: LayerId;

    /**
     * What the layer is. Only `"panel"` layers count for stack effects.
     *
     * @default "floating"
     */
    kind?: LayerKind;
    lockScroll?: boolean;
    onEscape?: () => void;
    order?: number;

    /**
     * Element the layer was opened from (an anchor or trigger), read when
     * checking nesting. Defaults to the element focused when it is pushed,
     * so a layer that stays open should update its handle (`setContainer`,
     * `setLockScroll`) rather than push again once focus is inside it.
     */
    origin?: () => Node | null;

    /**
     * Stack effect of a panel, read by the panels above it.
     */
    stackEffect?: string;
    trapsFocus?: boolean;
  } = {},
): LayerStackHandle {
  const id = createLayerId(options.id);
  const lockScroll = options.lockScroll !== false;
  const order = options.order ?? acquireLayerStackOrder();

  const focusedOrigin = options.origin ? null : getFocusedOrigin();

  stack.push({
    id,
    order,
    lockScroll,
    onEscape: options.onEscape,
    container: options.container,
    trapsFocus: options.trapsFocus,
    kind: options.kind ?? "floating",
    stackEffect: options.stackEffect,
    getOrigin: options.origin ?? (() => focusedOrigin),
  });

  const level = getLayerStackOrderRank(id);

  if (lockScroll) {
    lockBodyScroll();
  }

  attachEscapeListener();
  notifyLayerStackListeners();

  return {
    id,
    order,
    level,
    zIndex: LAYER_STACK_BASE_Z_INDEX + level,
    releaseScrollLock: () => {
      releaseLayerScrollLock(id);
    },
    restoreScrollLock: () => {
      restoreLayerScrollLock(id);
    },
    setLockScroll: (nextLockScroll) => {
      setLayerLockScroll(id, nextLockScroll);
    },
    setContainer: (container) => {
      const entry = stack.find((item) => item.id === id);

      if (entry) {
        entry.container = container ?? undefined;
      }
    },
    setClosing: (closing) => {
      const entry = stack.find((item) => item.id === id);

      if (entry && entry.closing !== closing) {
        entry.closing = closing;
        notifyLayerStackListeners();
      }
    },
    setStackEffect: (stackEffect) => {
      const entry = stack.find((item) => item.id === id);

      if (entry && entry.stackEffect !== stackEffect) {
        entry.stackEffect = stackEffect;
        notifyLayerStackListeners();
      }
    },
    release: () => {
      const entry = stack.find((item) => item.id === id);

      remove(stack, (item) => item.id === id);

      if (entry?.lockScroll !== false && !entry?.scrollLockReleased) {
        unlockBodyScroll();
      }

      if (stack.length === 0) {
        detachEscapeListener();
      }

      notifyLayerStackListeners();
    },
  };
}

/**
 * Resets stack state. For tests only.
 */
export function resetLayerStackForTests() {
  stack.length = 0;
  savedScrollX = 0;
  savedScrollY = 0;
  nextStackOrder = 0;
  scrollLockCount = 0;
  savedBodyScrollLockStyles = null;

  resetOpenMenuLayersForTests();
  resetActionHostRegistriesForTests();

  if (hasDocument()) {
    writeBodyScrollLockStyles(document.body, {
      top: "",
      left: "",
      right: "",
      width: "",
      overflow: "",
      position: "",
      paddingRight: "",
    });
    setScrollbarCompensationVar(0);
  }

  detachEscapeListener();
  notifyLayerStackListeners();
}

/**
 * Respects `prefers-reduced-motion` in the browser; returns `none` when reduced motion is preferred.
 */
export function resolveEffectiveModalTransition(
  transition: keyof ModalTransition,
): keyof ModalTransition {
  return prefersReducedMotion() ? "none" : transition;
}

/**
 * Where a swipe closes a modal: down when it is aligned to the bottom,
 * `null` in any other position.
 */
export function getModalSwipeDirection(
  align: string | undefined,
): null | SwipeDirection {
  if (!align?.startsWith("bottom-")) {
    return null;
  }

  return { sign: 1, axis: "y" };
}
