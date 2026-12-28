// ** External Imports
import { includes, isUndefined } from "es-toolkit/compat";

/**
 * Axis of a swipe gesture.
 */
export type SwipeAxis = "x" | "y";

/**
 * Where a swipe closes an element: the axis, and the sign of the movement
 * along it (`1` right or down, `-1` left or up). Without a sign, both ways
 * close it.
 */
export type SwipeDirection = {
  /**
   * Axis of the movement.
   */
  axis: SwipeAxis;

  /**
   * Sign of the movement that closes. Omit to close both ways.
   */
  sign?: 1 | -1;
};

/**
 * Options of {@link createSwipeGesture}.
 */
export type SwipeGestureOptions = SwipeDirection & {
  /**
   * After a swipe past the threshold, moves the element out along the swipe,
   * fading it, and leaves it there. Without it, the element goes back to its
   * own position and transitions.
   *
   * @default false
   */
  exit?: boolean;

  /**
   * Fades the element while it moves.
   *
   * @default false
   */
  fade?: boolean;

  /**
   * Called when a swipe goes past the threshold.
   */
  onSwipe: () => void;

  /**
   * Distance that closes, as a fraction of the size of the element along the
   * axis.
   *
   * @default 0.25
   */
  threshold?: number;
};

/**
 * Handle of {@link createSwipeGesture}.
 */
export type SwipeGesture = {
  /**
   * Removes the listeners and the styles of a swipe in progress.
   */
  destroy: () => void;
};

/**
 * Speed, in px per ms, of a flick that closes before the threshold.
 */
export const SWIPE_FLICK_SPEED = 0.5;

/**
 * Smallest distance, in px, of a flick that closes.
 */
export const SWIPE_FLICK_MIN_DISTANCE = 24;

/**
 * Longest time, in ms, between the last move and the release of a flick. A
 * finger that rests longer than that was not flicking.
 */
const SWIPE_FLICK_MAX_REST = 100;

const SCROLLABLE_OVERFLOW = /(auto|scroll|overlay)/;

type TouchPoint = { clientX: number; clientY: number };

type SwipeStyles = { opacity: string; transform: string; transition: string };

/**
 * Styles of the elements that left with `exit`, from before the swipe. A new
 * gesture on the same element puts them back, so an element shown again
 * before it unmounts is not left out of view.
 */
const exitedStyles = new WeakMap<HTMLElement, SwipeStyles>();

/**
 * Position of a touch along an axis.
 */
function readAxis(point: TouchPoint, axis: SwipeAxis) {
  return axis === "x" ? point.clientX : point.clientY;
}

/**
 * Whether `node` scrolls along `axis` and can still scroll toward the side
 * that a finger moving by `sign` would reveal: the start for `1`, the end for
 * `-1`. A finger moving there scrolls it instead of moving the element.
 */
function canScrollToward(node: HTMLElement, axis: SwipeAxis, sign: 1 | -1) {
  const style = getComputedStyle(node);
  const overflow = axis === "x" ? style.overflowX : style.overflowY;
  const size = axis === "x" ? node.clientWidth : node.clientHeight;
  const total = axis === "x" ? node.scrollWidth : node.scrollHeight;

  if (!SCROLLABLE_OVERFLOW.test(overflow) || total - size < 1) {
    return false;
  }

  const max = total - size;
  const offset = axis === "x" ? node.scrollLeft : node.scrollTop;
  // In right to left, `scrollLeft` goes from 0 at the right edge to `-max`.
  const rtl = axis === "x" && style.direction === "rtl";
  const firstEdge = rtl ? -max : 0;
  const lastEdge = rtl ? 0 : max;

  if (sign === 1) {
    return offset - firstEdge >= 1;
  }

  return lastEdge - offset >= 1;
}

/**
 * Whether any element from `target` up to the document can scroll the way
 * the finger moves, so the gesture belongs to it.
 */
function isScrollTarget(
  target: null | EventTarget,
  axis: SwipeAxis,
  sign: 1 | -1,
) {
  let node = target instanceof Element ? target : null;

  while (node && node !== document.documentElement) {
    if (node instanceof HTMLElement && canScrollToward(node, axis, sign)) {
      return true;
    }

    node = node.parentElement;
  }

  return false;
}

/**
 * Whether `node` handles drags along `axis` itself: it is marked with
 * `data-swipe-axis`, is a range input, or its `touch-action` keeps that axis
 * from the browser, as a slider or a resize handle does.
 */
function handlesDrag(node: HTMLElement, axis: SwipeAxis) {
  if (node.dataset.swipeAxis === axis) {
    return true;
  }

  if (node instanceof HTMLInputElement && node.type === "range") {
    return true;
  }

  const action = getComputedStyle(node).getPropertyValue("touch-action");

  if (!action || includes(["auto", "manipulation"], action)) {
    return false;
  }

  const pans = axis === "x" ? /pan-(x|left|right)/ : /pan-(y|up|down)/;

  return !pans.test(action);
}

/**
 * Whether the touch started on a control inside `element` that has its own
 * drag, so moving the control does not move the element.
 */
function isDragTarget(
  target: null | EventTarget,
  element: HTMLElement,
  axis: SwipeAxis,
) {
  let node = target instanceof Element ? target : null;

  while (node && node !== element) {
    if (node instanceof HTMLElement && handlesDrag(node, axis)) {
      return true;
    }

    node = node.parentElement;
  }

  return false;
}

/**
 * Lets a touch drag `element` along an axis and calls `onSwipe` when it is
 * released past the threshold, or flicked. The element follows the finger
 * through an inline `transform` and goes back if released before. Touch only:
 * a mouse or a pen never starts it.
 *
 * The gesture starts only when the content under the finger cannot scroll
 * the same way, so scrolling a long panel never closes it, and is not on a
 * control with its own drag, as a slider. Give the element a
 * `touch-action` that leaves the axis of the swipe to it (`pan-y` for `x`).
 */
export function createSwipeGesture(
  element: HTMLElement,
  options: SwipeGestureOptions,
): SwipeGesture {
  const { axis, sign, onSwipe, exit = false, fade = false } = options;
  const threshold = options.threshold ?? 0.25;

  let start: null | TouchPoint = null;
  let state: "idle" | "active" | "pending" = "idle";
  let offset = 0;
  let lastPosition = 0;
  let lastTime = 0;
  let speed = 0;

  /**
   * Inline styles before the gesture, put back when it ends.
   */
  let saved: SwipeStyles = { opacity: "", transform: "", transition: "" };

  function translate(value: number) {
    return axis === "x" ? `translateX(${value}px)` : `translateY(${value}px)`;
  }

  function getSize() {
    const rect = element.getBoundingClientRect();

    return axis === "x" ? rect.width : rect.height;
  }

  function restore() {
    element.style.opacity = saved.opacity;
    element.style.transform = saved.transform;
    element.style.transition = saved.transition;
  }

  /**
   * Stops the gesture without closing, putting the element back where it was.
   */
  function cancel() {
    if (state === "active") {
      restore();
    }

    state = "idle";
  }

  function onTouchStart(event: TouchEvent) {
    if (event.touches.length !== 1) {
      cancel();

      return;
    }

    start = event.touches[0];
    state = "pending";
    offset = 0;
    speed = 0;
    lastPosition = readAxis(start, axis);
    lastTime = event.timeStamp;
  }

  function onTouchMove(event: TouchEvent) {
    const touch = event.touches[0];

    if (state === "idle" || !start || !touch) {
      return;
    }

    const delta = readAxis(touch, axis) - readAxis(start, axis);
    const cross =
      readAxis(touch, axis === "x" ? "y" : "x") -
      readAxis(start, axis === "x" ? "y" : "x");

    if (state === "pending") {
      if (delta === 0 && cross === 0) {
        return;
      }

      const moveSign = delta > 0 ? 1 : -1;
      const allowed = isUndefined(sign) || sign === moveSign;

      if (
        !allowed ||
        Math.abs(cross) > Math.abs(delta) ||
        isDragTarget(event.target, element, axis) ||
        isScrollTarget(event.target, axis, moveSign)
      ) {
        state = "idle";

        return;
      }

      state = "active";
      saved = {
        opacity: element.style.opacity,
        transform: element.style.transform,
        transition: element.style.transition,
      };
      element.style.transition = "none";
    }

    if (event.cancelable) {
      event.preventDefault();
    }

    offset = isUndefined(sign) ? delta : sign * Math.max(sign * delta, 0);

    const position = readAxis(touch, axis);
    const elapsed = event.timeStamp - lastTime;

    if (elapsed > 0) {
      speed = (position - lastPosition) / elapsed;
    }

    lastPosition = position;
    lastTime = event.timeStamp;

    element.style.transform = translate(offset);

    if (fade) {
      element.style.opacity = String(
        Math.max(1 - Math.abs(offset) / getSize(), 0),
      );
    }
  }

  function onTouchEnd(event: TouchEvent) {
    if (state !== "active") {
      state = "idle";

      return;
    }

    state = "idle";

    const distance = Math.abs(offset);
    const flicked =
      distance >= SWIPE_FLICK_MIN_DISTANCE &&
      Math.abs(speed) >= SWIPE_FLICK_SPEED &&
      Math.sign(speed) === Math.sign(offset) &&
      event.timeStamp - lastTime <= SWIPE_FLICK_MAX_REST;
    const closes = distance >= getSize() * threshold || flicked;

    if (closes && exit) {
      exitedStyles.set(element, saved);
      element.style.transition = saved.transition;
      element.style.opacity = "0";
      element.style.transform = translate(Math.sign(offset) * getSize());
      onSwipe();

      return;
    }

    restore();

    if (closes) {
      onSwipe();
    }
  }

  const exited = exitedStyles.get(element);

  if (exited) {
    saved = exited;
    exitedStyles.delete(element);
    restore();
  }

  element.addEventListener("touchstart", onTouchStart, { passive: true });
  element.addEventListener("touchmove", onTouchMove, { passive: false });
  element.addEventListener("touchend", onTouchEnd);
  element.addEventListener("touchcancel", cancel);

  return {
    destroy: () => {
      element.removeEventListener("touchstart", onTouchStart);
      element.removeEventListener("touchmove", onTouchMove);
      element.removeEventListener("touchend", onTouchEnd);
      element.removeEventListener("touchcancel", cancel);

      cancel();
    },
  };
}
