// ** External Imports
import { isNil } from "es-toolkit/compat";

/**
 * Axis a wheel gesture scrolls along.
 */
export type ScrollAxis = "x" | "y";

/**
 * Dominant axis of a wheel gesture: `x` when the horizontal delta is larger,
 * otherwise `y`.
 */
export function getWheelAxis({
  deltaX,
  deltaY,
}: Pick<WheelEvent, "deltaX" | "deltaY">): ScrollAxis {
  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    return "x";
  }

  return "y";
}

/**
 * Whether `element` scrolls along `axis`: its overflow on that axis is `auto`
 * or `scroll` and its content is larger than its box.
 */
export function isScrollableOnAxis(element: Element, axis: ScrollAxis) {
  const style = window.getComputedStyle(element);
  const overflow = axis === "y" ? style.overflowY : style.overflowX;

  if (overflow !== "auto" && overflow !== "scroll") {
    return false;
  }

  if (axis === "y") {
    return element.scrollHeight > element.clientHeight;
  }

  return element.scrollWidth > element.clientWidth;
}

/**
 * Whether `target` sits inside an element that scrolls along `axis`, looking
 * from `target` up to `boundary`. `boundary` itself is not checked. Used to
 * leave the wheel to the native scroll of a list nested in a wheel-driven
 * area (the time columns inside a calendar).
 */
export function isInsideScrollableArea(
  target: null | EventTarget,
  boundary: Element,
  axis: ScrollAxis,
) {
  if (!(target instanceof Element)) {
    return false;
  }

  let current: null | Element = target;

  while (!isNil(current) && current !== boundary) {
    if (isScrollableOnAxis(current, axis)) {
      return true;
    }

    current = current.parentElement;
  }

  return false;
}
