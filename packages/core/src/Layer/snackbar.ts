// ** External Imports
import { isNil } from "es-toolkit/compat";

// ** Local Imports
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
 * is left: the pointer or the focus inside it, or a hidden browser tab.
 */
export type SnackbarPauseReason = "focus" | "hover" | "hidden";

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
