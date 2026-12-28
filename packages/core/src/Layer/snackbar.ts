// ** External Imports
import { isFunction, isNil, isString, pick } from "es-toolkit/compat";

// ** Local Imports
import { reportLayerError } from "@/Layer/dialog";
import type { LayerId } from "@/Layer/types";
import { prefersReducedMotion } from "@/Runtime/color";
import type { SnackbarColor } from "@/Tokens/Snackbar/Color";
import {
  transitionProps,
  type SnackbarTransition,
} from "@/Tokens/Snackbar/Transition";

/**
 * Fallback ms to finish leave when `transitionend` never fires.
 * Matches `duration-300` snackbar transitions with a small buffer.
 */
export const SNACKBAR_LEAVE_FALLBACK_MS = 350;

/**
 * Space in px between the snackbars of an expanded stack.
 */
export const SNACKBAR_STACK_GAP = 8;

/**
 * How many px of each snackbar behind the front one show in a collapsed stack.
 */
export const SNACKBAR_STACK_PEEK = 10;

/**
 * Snackbars a collapsed stack shows: the front one and the edges behind it.
 */
export const SNACKBAR_STACK_VISIBLE = 3;

/**
 * How much narrower each snackbar behind the front one is in a collapsed stack.
 */
const SNACKBAR_STACK_SCALE_STEP = 0.05;

/**
 * Live region attributes for a snackbar. Errors interrupt the screen reader,
 * any other color waits for its turn.
 */
export function getSnackbarLiveRegion(color: undefined | keyof SnackbarColor): {
  "aria-live": "polite" | "assertive";
  role: "alert" | "status";
} {
  if (color === "error") {
    return { role: "alert", "aria-live": "assertive" };
  }

  return { role: "status", "aria-live": "polite" };
}

/**
 * Why the dismiss timer of a snackbar is paused. It only resumes when no reason
 * is left: the pointer or the focus inside it, a hidden browser tab, or an
 * expanded stack.
 */
export type SnackbarPauseReason = "focus" | "hover" | "stack" | "hidden";

/**
 * State of the stack a host snackbar is in. Standalone snackbars have none.
 */
export type SnackbarStackState = "expanded" | "collapsed";

/**
 * A host entry as the stack layout needs it.
 */
export type SnackbarStackEntry = {
  /**
   * Natural height of the snackbar, in px.
   */
  height: number;

  /**
   * Id of the entry.
   */
  id: LayerId;

  /**
   * Whether the entry is visible. Entries leaving take no room in the stack.
   */
  show: boolean;
};

/**
 * Where one snackbar of a stack goes.
 */
export type SnackbarStackItem = {
  /**
   * Whether it is the newest visible snackbar, the only one shown in full
   * while the stack is collapsed.
   */
  front: boolean;

  /**
   * Height to clamp the panel to, so the edge behind the front one lines up.
   * Only set while collapsed.
   */
  panelHeight?: number;

  /**
   * Inline style of the element that wraps the snackbar.
   */
  style: {
    opacity: number;
    transform: string;
    transformOrigin: string;
    zIndex: number;
  };
};

/**
 * Layout of a stack: its height and where each snackbar goes.
 */
export type SnackbarStackLayout = {
  /**
   * Height of the stack, in px.
   */
  height: number;

  /**
   * Layout of each entry, by id.
   */
  items: Record<LayerId, SnackbarStackItem>;
};

/**
 * Lays out the snackbars of one position, given oldest first. The newest is in
 * front, at the edge of the screen. Collapsed, up to two others show their edge
 * behind it, each one narrower. Expanded, they line up with a gap, growing up
 * from the bottom or down from the top. A leaving entry stays where the next
 * one moves to, so it fades out in place.
 */
export function getSnackbarStackLayout(
  entries: SnackbarStackEntry[],
  options: { expanded: boolean; position: string },
): SnackbarStackLayout {
  const { expanded, position } = options;

  const top = position.startsWith("top");
  const ordered = [...entries].reverse();
  const visible = ordered.filter((entry) => entry.show);
  const frontHeight = visible[0]?.height ?? 0;
  const items: Record<LayerId, SnackbarStackItem> = {};

  let depth = 0;
  let offset = 0;

  ordered.forEach((entry, index) => {
    const collapsedDepth = Math.min(depth, SNACKBAR_STACK_VISIBLE - 1);
    const scale = expanded ? 1 : 1 - collapsedDepth * SNACKBAR_STACK_SCALE_STEP;
    const distance = expanded ? offset : collapsedDepth * SNACKBAR_STACK_PEEK;
    const hidden = !expanded && depth >= SNACKBAR_STACK_VISIBLE;

    items[entry.id] = {
      front: entry.show && depth === 0,
      panelHeight:
        !expanded && entry.show && depth > 0 ? frontHeight : undefined,
      style: {
        opacity: hidden ? 0 : 1,
        zIndex: ordered.length - index,
        transformOrigin: top ? "bottom center" : "top center",
        transform: `translateY(${top ? distance : -distance}px) scale(${scale})`,
      },
    };

    if (entry.show) {
      depth += 1;
      offset += entry.height + SNACKBAR_STACK_GAP;
    }
  });

  if (visible.length === 0) {
    return { items, height: 0 };
  }

  if (expanded) {
    return { items, height: offset - SNACKBAR_STACK_GAP };
  }

  const peeks = Math.min(visible.length - 1, SNACKBAR_STACK_VISIBLE - 1);

  return { items, height: frontHeight + peeks * SNACKBAR_STACK_PEEK };
}

/**
 * Snackbars that share a viewport position.
 */
export type SnackbarPositionGroup<T, P extends string> = {
  entries: T[];
  position: P;
};

/**
 * Splits host entries by position, keeping their order. Entries without a
 * position use the default one, whose group always comes first, even empty.
 */
export function groupSnackbarsByPosition<
  P extends string,
  T extends { props: { position?: P } },
>(entries: T[], defaultPosition: P): SnackbarPositionGroup<T, P>[] {
  const groups = new Map<P, T[]>([[defaultPosition, []]]);

  for (const entry of entries) {
    const position = entry.props.position ?? defaultPosition;

    groups.set(position, [...(groups.get(position) ?? []), entry]);
  }

  return Array.from(groups, ([position, positionEntries]) => {
    return { position, entries: positionEntries };
  });
}

/**
 * Gets the transition class for a snackbar.
 */
export function getSnackbarTransitionClass(
  transition: keyof SnackbarTransition,
): string {
  return transitionProps[transition] ?? "";
}

/**
 * Checks if a snackbar has a transition.
 */
export function hasSnackbarTransition(
  transition: undefined | keyof SnackbarTransition,
): boolean {
  return !isNil(transition) && transition !== "none";
}

/**
 * Respects `prefers-reduced-motion`; returns `none` when reduced motion is preferred.
 */
export function resolveEffectiveSnackbarTransition(
  transition: keyof SnackbarTransition,
): keyof SnackbarTransition {
  return prefersReducedMotion() ? "none" : transition;
}

/**
 * One state of `promise()`: a title, the options of the snackbar, or a function
 * that gets the result (or the reason) and returns one of them.
 */
export type SnackbarPromiseState<V, O extends object> =
  O | string | ((value: V) => O | string);

/**
 * Resolves a `promise()` state into snackbar options. A string becomes the
 * title. Without a state, there is nothing to show.
 */
export function resolveSnackbarPromiseState<V, O extends object>(
  state: undefined | SnackbarPromiseState<V, O>,
  value: V,
): O | undefined | { title: string } {
  if (isNil(state)) {
    return undefined;
  }

  const resolved = isFunction(state) ? state(value) : state;

  if (isString(resolved)) {
    return { title: resolved };
  }

  return resolved;
}

/**
 * Puts `entry` in place of the entry with the same id, visible again and with
 * its `revision` bumped, so the snackbar restarts its timer. Without such an
 * entry, `entry` is added at the end.
 */
export function reopenSnackbar<T extends { id: LayerId; revision?: number }>(
  entries: T[],
  entry: T,
): T[] {
  const current = entries.find((item) => item.id === entry.id);

  if (!current) {
    return [...entries, entry];
  }

  return entries.map((item) => {
    if (item.id !== entry.id) {
      return item;
    }

    return { ...entry, revision: (current.revision ?? 0) + 1 };
  });
}

/**
 * Options of `open()` that the shortcuts and `promise()` set themselves.
 */
export type SnackbarShortcutBaseOptions = {
  color?: string;
  duration?: false | number;
  id?: LayerId;
  loading?: boolean;
  position?: string;
  title?: string;
};

/**
 * States of `promise()`, as `createSnackbarShortcuts` takes them.
 */
export type SnackbarPromiseStates<T, O extends object> = {
  error?: SnackbarPromiseState<unknown, O>;
  loading: SnackbarPromiseState<void, O>;
  success?: SnackbarPromiseState<T, O>;
};

/**
 * Color shortcuts and `promise()` of a snackbar host.
 */
export type SnackbarShortcuts<O extends SnackbarShortcutBaseOptions> = {
  error: (title: string, options?: Omit<O, "color" | "title">) => LayerId;
  info: (title: string, options?: Omit<O, "color" | "title">) => LayerId;
  promise: <T>(
    promise: Promise<T>,
    states: SnackbarPromiseStates<T, Omit<O, "id">>,
  ) => Promise<T>;
  success: (title: string, options?: Omit<O, "color" | "title">) => LayerId;
  warning: (title: string, options?: Omit<O, "color" | "title">) => LayerId;
};

/**
 * Builds the color shortcuts and `promise()` on top of the `open` and `close`
 * of a host. `promise()` shows one snackbar through the three states, with no
 * timer while loading, and returns the original promise. If the snackbar was
 * closed while loading, the result opens it again. The result keeps the
 * `position` of the loading state unless it sets its own. A `success` or `error`
 * function that throws closes the snackbar, and its error is reported.
 */
export function createSnackbarShortcuts<O extends SnackbarShortcutBaseOptions>(
  open: (options: O) => LayerId,
  close: (id: LayerId) => void,
): SnackbarShortcuts<O> {
  function openColor(color: string) {
    return (title: string, options?: Omit<O, "color" | "title">) => {
      return open({ ...options, title, color } as O);
    };
  }

  function promise<T>(
    task: Promise<T>,
    states: SnackbarPromiseStates<T, Omit<O, "id">>,
  ): Promise<T> {
    const loading = resolveSnackbarPromiseState(states.loading, undefined);

    const id = open({
      ...loading,
      loading: true,
      duration: false,
    } as O);

    function settle<V>(
      color: string,
      state: undefined | SnackbarPromiseState<V, Omit<O, "id">>,
      value: V,
    ) {
      let options: object | undefined;

      try {
        options = resolveSnackbarPromiseState(state, value);
      } catch (error) {
        reportLayerError(error);
      }

      if (isNil(options)) {
        close(id);

        return;
      }

      open({
        ...pick(loading, ["position"]),
        color,
        ...options,
        id,
        loading: false,
      } as O);
    }

    task.then(
      (value) => {
        settle("success", states.success, value);
      },
      (reason: unknown) => {
        settle("error", states.error, reason);
      },
    );

    return task;
  }

  return {
    promise,
    info: openColor("info"),
    error: openColor("error"),
    success: openColor("success"),
    warning: openColor("warning"),
  };
}
