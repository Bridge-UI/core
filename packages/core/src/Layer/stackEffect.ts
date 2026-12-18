// ** External Imports
import { clamp } from "es-toolkit/compat";

/**
 * Side of the screen a panel sits on: `"center"` for a `Modal`, the
 * placement for a `Drawer`. A `cascade` moves the panel away from it.
 */
export type StackEffectSide = "top" | "left" | "right" | "bottom" | "center";

/**
 * Most panels above whose depth a `cascade` still shows: deeper ones keep
 * the last offset.
 */
export const STACK_EFFECT_MAX_DEPTH = 2;

/**
 * Px a `cascade` moves a panel per panel above it.
 */
export const STACK_EFFECT_OFFSET = 16;

/**
 * Scale a `cascade` takes off a panel per panel above it.
 */
export const STACK_EFFECT_SCALE_STEP = 0.05;

/**
 * Transition of the wrapper that carries the stack effect, so it applies and
 * is undone smoothly. Without motion with `prefers-reduced-motion`.
 */
export const STACK_EFFECT_TRANSITION_CLASS =
  "transition-[opacity,scale,translate,filter] duration-300 ease-out motion-reduce:transition-none";

/**
 * Backdrop of a panel opened over one with a stack effect: only the first
 * layer darkens the page.
 */
export const STACK_EFFECT_COVER_OVERLAY_CLASS =
  "bg-transparent backdrop-blur-none";

/**
 * The `--bridge-stack-*` variables a `cascade` reads, for a panel with
 * `depth` panels above it. Empty at depth `0`.
 */
export function getStackEffectStyle(
  depth: number,
  side: StackEffectSide,
): Record<string, string> {
  const level = clamp(depth, 0, STACK_EFFECT_MAX_DEPTH);

  if (level === 0) {
    return {};
  }

  const offset = `${STACK_EFFECT_OFFSET * level}px`;
  const scale = String(1 - STACK_EFFECT_SCALE_STEP * level);

  const vertical = side === "top" || side === "bottom";
  const horizontal = side === "left" || side === "right";

  let x = "0px";
  let y = "0px";

  if (side === "left") {
    x = offset;
  } else if (side === "right") {
    x = `-${offset}`;
  } else if (side === "top") {
    y = offset;
  } else {
    y = `-${offset}`;
  }

  return {
    "--bridge-stack-x": x,
    "--bridge-stack-y": y,
    "--bridge-stack-scale-y": vertical ? "1" : scale,
    "--bridge-stack-scale-x": horizontal ? "1" : scale,
    "--bridge-stack-origin": side === "center" ? "top" : "center",
  };
}
