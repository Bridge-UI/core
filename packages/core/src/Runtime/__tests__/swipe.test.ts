// @vitest-environment happy-dom

// ** External Imports
import { afterEach, expect, test, vi } from "vitest";

// ** Local Imports
import { createSwipeGesture, type SwipeGestureOptions } from "@/Runtime/swipe";

afterEach(() => {
  document.body.innerHTML = "";
});

function renderPanel(width = 200, height = 400) {
  const panel = document.createElement("div");

  panel.innerHTML = "<p>Content</p>";
  panel.getBoundingClientRect = () => {
    return { width, height } as DOMRect;
  };
  document.body.append(panel);

  return panel;
}

function touch(
  target: Element,
  type: string,
  point?: { time?: number; x?: number; y?: number },
) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  const touches = point
    ? [{ clientX: point.x ?? 0, clientY: point.y ?? 0 }]
    : [];

  Object.defineProperty(event, "touches", { value: touches });
  Object.defineProperty(event, "timeStamp", { value: point?.time ?? 0 });
  target.dispatchEvent(event);

  return event;
}

/**
 * Touches `target` at 0, moves to each point 100ms apart and lifts.
 */
function swipe(target: Element, points: { x?: number; y?: number }[]) {
  touch(target, "touchstart", { x: 0, y: 0 });

  points.forEach((point, index) => {
    touch(target, "touchmove", { ...point, time: (index + 1) * 100 });
  });

  touch(target, "touchend");
}

function create(
  panel: HTMLElement,
  options: Partial<SwipeGestureOptions> = {},
) {
  const onSwipe = vi.fn();
  const gesture = createSwipeGesture(panel, { onSwipe, axis: "x", ...options });

  return { onSwipe, gesture };
}

test("it should follow the finger while it moves", () => {
  const panel = renderPanel();

  create(panel);

  touch(panel, "touchstart", { x: 0 });
  const move = touch(panel, "touchmove", { x: 30, time: 100 });

  expect(move.defaultPrevented).toBe(true);
  expect(panel.style.transition).toBe("none");
  expect(panel.style.transform).toBe("translateX(30px)");
});

test("it should call onSwipe past the threshold and give the styles back", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel);

  swipe(panel, [{ x: 20 }, { x: 60 }]);

  expect(panel.style.transform).toBe("");
  expect(panel.style.transition).toBe("");
  expect(onSwipe).toHaveBeenCalledTimes(1);
});

test("it should go back when released before the threshold", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel);

  swipe(panel, [{ x: 10 }, { x: 20 }]);

  expect(onSwipe).not.toHaveBeenCalled();
  expect(panel.style.transform).toBe("");
});

test("it should close on a flick shorter than the threshold", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel);

  touch(panel, "touchstart", { x: 0 });
  touch(panel, "touchmove", { x: 5, time: 100 });
  touch(panel, "touchmove", { x: 40, time: 140 });
  touch(panel, "touchend");

  expect(onSwipe).toHaveBeenCalledTimes(1);
});

test("it should go back when the finger rests before the release", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel);
  const end = new Event("touchend", { bubbles: true });

  Object.defineProperty(end, "timeStamp", { value: 1140 });
  touch(panel, "touchstart", { x: 0 });
  touch(panel, "touchmove", { x: 5, time: 100 });
  touch(panel, "touchmove", { x: 40, time: 140 });
  panel.dispatchEvent(end);

  expect(onSwipe).not.toHaveBeenCalled();
  expect(panel.style.transform).toBe("");
});

test("it should move the element out and fade it with exit", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel, { fade: true, exit: true });

  touch(panel, "touchstart", { x: 0 });
  touch(panel, "touchmove", { x: -100, time: 100 });

  expect(panel.style.opacity).toBe("0.5");

  touch(panel, "touchend");

  expect(panel.style.opacity).toBe("0");
  expect(onSwipe).toHaveBeenCalledTimes(1);
  expect(panel.style.transform).toBe("translateX(-200px)");
});

test("it should ignore a swipe the other way when the sign is set", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel, { sign: 1, axis: "y" });

  swipe(panel, [{ y: -100 }, { y: -200 }]);

  expect(onSwipe).not.toHaveBeenCalled();
  expect(panel.style.transform).toBe("");
});

test("it should ignore a movement mostly along the other axis", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel);

  swipe(panel, [
    { x: 5, y: 40 },
    { x: 100, y: 200 },
  ]);

  expect(onSwipe).not.toHaveBeenCalled();
});

test("it should leave the gesture to content that can still scroll", () => {
  const panel = renderPanel();
  const list = document.createElement("div");

  list.style.overflowY = "auto";
  panel.append(list);
  Object.defineProperties(list, {
    scrollTop: { value: 50 },
    clientHeight: { value: 100 },
    scrollHeight: { value: 300 },
  });

  const { onSwipe } = create(panel, { sign: 1, axis: "y" });

  swipe(list, [{ y: 100 }, { y: 300 }]);

  expect(onSwipe).not.toHaveBeenCalled();
});

test("it should swipe when the scrolled content is at its start", () => {
  const panel = renderPanel();
  const list = document.createElement("div");

  list.style.overflowY = "auto";
  panel.append(list);
  Object.defineProperties(list, {
    scrollTop: { value: 0 },
    clientHeight: { value: 100 },
    scrollHeight: { value: 300 },
  });

  const { onSwipe } = create(panel, { sign: 1, axis: "y" });

  swipe(list, [{ y: 100 }, { y: 300 }]);

  expect(onSwipe).toHaveBeenCalledTimes(1);
});

test("it should ignore a touch with more than one finger", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel);
  const start = new Event("touchstart", { bubbles: true });

  Object.defineProperty(start, "touches", {
    value: [
      { clientX: 0, clientY: 0 },
      { clientY: 0, clientX: 10 },
    ],
  });
  panel.dispatchEvent(start);
  touch(panel, "touchmove", { x: 150, time: 100 });
  touch(panel, "touchend");

  expect(onSwipe).not.toHaveBeenCalled();
});

test("it should give the styles back when a second finger joins the gesture", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel);
  const second = new Event("touchstart", { bubbles: true });

  Object.defineProperty(second, "touches", {
    value: [
      { clientY: 0, clientX: 80 },
      { clientY: 0, clientX: 10 },
    ],
  });
  touch(panel, "touchstart", { x: 0 });
  touch(panel, "touchmove", { x: 80, time: 100 });
  panel.dispatchEvent(second);
  touch(panel, "touchend");

  expect(panel.style.opacity).toBe("");
  expect(onSwipe).not.toHaveBeenCalled();
  expect(panel.style.transform).toBe("");
  expect(panel.style.transition).toBe("");
});

test("it should not close when the touch is cancelled past the threshold", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel, { exit: true });

  touch(panel, "touchstart", { x: 0 });
  touch(panel, "touchmove", { x: 150, time: 100 });
  touch(panel, "touchcancel");

  expect(panel.style.opacity).toBe("");
  expect(onSwipe).not.toHaveBeenCalled();
  expect(panel.style.transform).toBe("");
  expect(panel.style.transition).toBe("");
});

test("it should remove the listeners and the styles on destroy", () => {
  const panel = renderPanel();
  const { onSwipe, gesture } = create(panel);

  touch(panel, "touchstart", { x: 0 });
  touch(panel, "touchmove", { x: 30, time: 100 });
  gesture.destroy();

  expect(panel.style.transform).toBe("");

  swipe(panel, [{ x: 100 }, { x: 150 }]);

  expect(onSwipe).not.toHaveBeenCalled();
});

test("it should give an exited element its styles back on a new gesture", () => {
  const panel = renderPanel();
  const { gesture } = create(panel, { exit: true });

  swipe(panel, [{ x: 100 }, { x: 150 }]);
  gesture.destroy();

  expect(panel.style.opacity).toBe("0");

  create(panel, { exit: true });

  expect(panel.style.opacity).toBe("");
  expect(panel.style.transform).toBe("");
});

test.each([
  ["touch-action", '<div data-target style="touch-action: none"></div>'],
  ["pan-y", '<div data-target style="touch-action: pan-y"></div>'],
  ["data-swipe-axis", '<div data-target data-swipe-axis="x"></div>'],
  ["a range input", '<input data-target type="range" />'],
])("it should leave a control with its own drag alone: %s", (_name, html) => {
  const panel = renderPanel();
  const { onSwipe } = create(panel);

  panel.innerHTML = html;
  swipe(panel.querySelector("[data-target]")!, [{ x: 60 }, { x: 150 }]);

  expect(onSwipe).not.toHaveBeenCalled();
  expect(panel.style.transform).toBe("");
});

test("it should swipe over a control that drags along the other axis", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel);

  panel.innerHTML = '<div data-swipe-axis="y"></div>';
  swipe(panel.firstElementChild!, [{ x: 60 }, { x: 150 }]);

  expect(onSwipe).toHaveBeenCalledTimes(1);
});

test("it should not read the touch-action of the element itself", () => {
  const panel = renderPanel();
  const { onSwipe } = create(panel);

  panel.style.touchAction = "pan-y";
  swipe(panel.firstElementChild!, [{ x: 60 }, { x: 150 }]);

  expect(onSwipe).toHaveBeenCalledTimes(1);
});
