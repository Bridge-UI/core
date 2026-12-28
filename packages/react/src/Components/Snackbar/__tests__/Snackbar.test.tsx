// ** External Imports
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { Fragment, useState } from "react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { Modal } from "@/Components/Modal";
import { Snackbar } from "@/Components/Snackbar";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  resetLayerStackForTests();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

test("it should not render when show is false", () => {
  render(<Snackbar show={false} title="Hidden" duration={false} />);

  expect(
    document.body.querySelector('[data-snackbar-part="panel"]'),
  ).toBeNull();
});

test("it should not squeeze the avatar image into the icon width", () => {
  render(
    <Snackbar
      show
      icon="info"
      title="Avatar"
      duration={false}
      img="/avatar.png"
      transition="none"
    />,
  );

  const img = document.body.querySelector("img");

  expect(img?.className).toContain("w-10");
  expect(img?.parentElement?.className).not.toContain("w-6");
});

test("it should render in a portal when show is true", () => {
  render(
    <Snackbar show title="Toast" duration={false} transition="none">
      Body
    </Snackbar>,
  );

  expect(screen.getByRole("status")).toBeTruthy();
  expect(document.body.textContent).toContain("Body");
  expect(document.body.textContent).toContain("Toast");
  expect(document.body.querySelector("[data-snackbar-layer]")).not.toBeNull();
});

test("it should call onClose when close button is clicked", () => {
  const onClose = vi.fn();

  render(
    <Snackbar
      show
      title="Close me"
      duration={false}
      transition="none"
      onClose={onClose}
    />,
  );

  fireEvent.click(screen.getByLabelText("Close"));

  expect(onClose).toHaveBeenCalledOnce();
});

test("it should call onShowChange on escape keydown", () => {
  const onShowChange = vi.fn();

  render(
    <Snackbar
      show
      title="Dismiss"
      duration={false}
      transition="none"
      onShowChange={onShowChange}
    />,
  );

  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

  expect(onShowChange).toHaveBeenCalledWith(false);
});

test("it should apply top-center position classes on the portal layer", () => {
  render(
    <Snackbar
      show
      title="Top"
      duration={false}
      transition="none"
      position="top-center"
    />,
  );

  const layer = document.body.querySelector("[data-snackbar-layer]");

  expect(layer?.className).toContain("items-start");
  expect(layer?.className).toContain("justify-center");
});

test("it should render title and description when show is true", () => {
  render(
    <Snackbar
      show
      title="Hello"
      duration={false}
      transition="none"
      description="World"
    />,
  );

  expect(screen.getByText("Hello")).toBeTruthy();
  expect(screen.getByText("World")).toBeTruthy();
});

test("it should call onShowChange when close button is clicked", () => {
  const onShowChange = vi.fn();

  render(
    <Snackbar
      show
      title="Close me"
      duration={false}
      transition="none"
      onShowChange={onShowChange}
    />,
  );

  fireEvent.click(screen.getByLabelText("Close"));

  expect(onShowChange).toHaveBeenCalledWith(false);
});

test("it should stack with increasing z-index", () => {
  render(
    <Fragment>
      <Snackbar show title="One" duration={false} transition="none" />
      <Snackbar show title="Two" duration={false} transition="none" />
    </Fragment>,
  );

  const layers = document.body.querySelectorAll("[data-snackbar-layer]");

  expect(layers.length).toBe(2);

  const firstZ = Number((layers[0] as HTMLElement).style.zIndex);
  const secondZ = Number((layers[1] as HTMLElement).style.zIndex);

  expect(secondZ).toBeGreaterThan(firstZ);
});

test("it should apply rounded classes when rounded prop is set", () => {
  render(
    <Snackbar
      show
      rounded="xl"
      title="Rounded"
      duration={false}
      transition="none"
    />,
  );

  const panel = document.body.querySelector('[data-snackbar-part="panel"]');

  expect(panel?.classList.contains("rounded-xl")).toBe(true);
});

test("it should not lock body scroll", () => {
  render(<Snackbar show title="Toast" duration={false} transition="none" />);

  expect(document.body.style.overflow).not.toBe("hidden");
});

test("it should stay open when reopened before the leave transition ends", async () => {
  const onShowChange = vi.fn();

  const { rerender } = render(
    <Snackbar
      show
      title="First"
      duration={false}
      transition="slide"
      onShowChange={onShowChange}
    />,
  );

  await waitFor(() => {
    expect(screen.getByRole("status")).toBeTruthy();
  });

  rerender(
    <Snackbar
      show={false}
      title="First"
      duration={false}
      transition="slide"
      onShowChange={onShowChange}
    />,
  );

  rerender(
    <Snackbar
      show
      title="Second"
      duration={false}
      transition="slide"
      onShowChange={onShowChange}
    />,
  );

  const panel = document.body.querySelector('[data-snackbar-part="panel"]');

  act(() => {
    fireEvent.transitionEnd(panel!, {
      elapsedTime: 0.3,
      propertyName: "transform",
    });
  });

  await waitFor(() => {
    expect(document.body.textContent).toContain("Second");
  });

  expect(onShowChange).not.toHaveBeenCalledWith(false);
});

function MultiSnackbarDemo() {
  const [active, setActive] = useState<null | string>(null);

  return (
    <Fragment>
      <button type="button" onClick={() => setActive("a")}>
        Open A
      </button>

      <button type="button" onClick={() => setActive("b")}>
        Open B
      </button>

      <Snackbar
        key="a"
        title="Snack A"
        transition="slide"
        show={active === "a"}
        onShowChange={(open) => !open && setActive(null)}
      />

      <Snackbar
        key="b"
        title="Snack B"
        transition="slide"
        show={active === "b"}
        onShowChange={(open) => !open && setActive(null)}
      />
    </Fragment>
  );
}

test("it should not reset shared state when a replaced snackbar finishes leaving", async () => {
  render(<MultiSnackbarDemo />);

  fireEvent.click(screen.getByText("Open A"));

  await waitFor(() => {
    expect(document.body.textContent).toContain("Snack A");
  });

  fireEvent.click(screen.getByText("Open B"));

  await waitFor(() => {
    expect(document.body.textContent).toContain("Snack B");
  });

  const panels = document.body.querySelectorAll('[data-snackbar-part="panel"]');

  act(() => {
    fireEvent.transitionEnd(panels[0]!, {
      elapsedTime: 0.3,
      propertyName: "transform",
    });
  });

  await waitFor(() => {
    expect(document.body.textContent).toContain("Snack B");
    expect(document.body.textContent).not.toContain("Snack A");
  });
});

test("it should not steal modal focus when a snackbar action is focused", () => {
  render(
    <>
      <Modal show transition="none">
        <button type="button">Modal action</button>
      </Modal>
      <Snackbar show title="Toast" duration={false} transition="none" />
    </>,
  );

  const snackbarClose = document.body.querySelector(
    '[data-snackbar-part="panel"] button',
  ) as HTMLButtonElement;

  snackbarClose.focus();

  expect(document.activeElement).toBe(snackbarClose);
});

test("it should size the title and description with the Text default size", () => {
  render(
    <Snackbar
      show
      title="Hello"
      duration={false}
      transition="none"
      description="World"
      classes={{ description: "text-xs" }}
      customProps={{
        title: { id: "snackbar-title" },
        description: { id: "snackbar-description" },
      }}
    />,
  );

  const title = document.body.querySelector("#snackbar-title");
  const description = document.body.querySelector("#snackbar-description");

  expect(title?.classList.contains("text-sm")).toBe(true);
  expect(description?.classList.contains("text-xs")).toBe(true);
  expect(description?.classList.contains("text-sm")).toBe(false);
});

function setDocumentHidden(hidden: boolean) {
  vi.spyOn(document, "hidden", "get").mockReturnValue(hidden);

  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

test("it should announce errors as alerts unless the role is set", () => {
  const { rerender } = render(
    <Snackbar
      show
      color="error"
      title="Failed"
      duration={false}
      transition="none"
    />,
  );

  expect(screen.getByRole("alert").getAttribute("aria-live")).toBe("assertive");

  rerender(
    <Snackbar
      show
      role="status"
      color="error"
      title="Failed"
      duration={false}
      transition="none"
      aria-live="polite"
    />,
  );

  expect(screen.getByRole("status").getAttribute("aria-live")).toBe("polite");
});

test("it should not dismiss while the focus is inside", () => {
  vi.useFakeTimers();

  const onBlur = vi.fn();
  const onFocus = vi.fn();
  const onClose = vi.fn();

  render(
    <Snackbar
      show
      title="Focus"
      onBlur={onBlur}
      duration={1000}
      onFocus={onFocus}
      transition="none"
      onClose={onClose}
      slots={{ actions: <button type="button">Undo</button> }}
    />,
  );

  advance(400);
  act(() => screen.getByText("Undo").focus());
  advance(5000);
  act(() => screen.getByLabelText("Close").focus());
  advance(5000);

  expect(onClose).not.toHaveBeenCalled();

  act(() => screen.getByLabelText("Close").blur());
  advance(500);

  expect(onClose).not.toHaveBeenCalled();

  advance(100);

  expect(onBlur).toHaveBeenCalled();
  expect(onFocus).toHaveBeenCalled();
  expect(onClose).toHaveBeenCalledOnce();
});

test("it should wait for both the pointer and the focus to leave", () => {
  vi.useFakeTimers();

  const onClose = vi.fn();

  render(
    <Snackbar
      show
      title="Both"
      duration={1000}
      transition="none"
      onClose={onClose}
    />,
  );

  const panel = screen.getByRole("status");

  fireEvent.pointerEnter(panel);
  act(() => screen.getByLabelText("Close").focus());
  fireEvent.pointerLeave(panel);
  advance(5000);

  expect(onClose).not.toHaveBeenCalled();

  act(() => screen.getByLabelText("Close").blur());
  advance(1000);

  expect(onClose).toHaveBeenCalledOnce();
});

test("it should not dismiss while the browser tab is hidden", () => {
  vi.useFakeTimers();

  const onClose = vi.fn();

  render(
    <Snackbar
      show
      duration={1000}
      transition="none"
      onClose={onClose}
      title="Hidden tab"
    />,
  );

  advance(400);
  setDocumentHidden(true);
  advance(5000);

  expect(onClose).not.toHaveBeenCalled();

  setDocumentHidden(false);
  advance(500);

  expect(onClose).not.toHaveBeenCalled();

  advance(100);

  expect(onClose).toHaveBeenCalledOnce();
});

test("it should start the timer when a tab opened in the background is shown", () => {
  vi.useFakeTimers();
  setDocumentHidden(true);

  const onClose = vi.fn();

  render(
    <Snackbar
      show
      duration={1000}
      transition="none"
      onClose={onClose}
      title="Background"
    />,
  );

  advance(5000);

  expect(onClose).not.toHaveBeenCalled();

  setDocumentHidden(false);
  advance(1000);

  expect(onClose).toHaveBeenCalledOnce();
});

test("it should use a neutral title and the new panel look", () => {
  render(<Snackbar show color="error" title="Failed" duration={false} />);

  const panel = screen.getByRole("alert");

  expect(panel.className).toContain("rounded-xl");
  expect(panel.className).not.toContain("ring-1");
  expect(panel.className).toContain("border-dark-200");
  expect(screen.getByText("Failed").className).toContain("text-dark-900");
});

test("it should show the progress bar unless it is turned off", () => {
  const progress = () => document.body.querySelector(".h-0\\.5");

  const { rerender } = render(
    <Snackbar show title="Saved" duration={1000} stackState="collapsed" />,
  );

  expect(progress()).not.toBeNull();

  rerender(<Snackbar show title="Saved" duration={1000} progressbar={false} />);

  expect(progress()).toBeNull();
});

test("it should not dismiss while its stack is expanded", () => {
  vi.useFakeTimers();

  const onClose = vi.fn();

  const { rerender } = render(
    <Snackbar
      show
      title="Stack"
      duration={1000}
      transition="none"
      onClose={onClose}
      stackState="collapsed"
    />,
  );

  advance(400);
  rerender(
    <Snackbar
      show
      title="Stack"
      duration={1000}
      transition="none"
      onClose={onClose}
      stackState="expanded"
    />,
  );
  advance(5000);

  expect(onClose).not.toHaveBeenCalled();

  rerender(
    <Snackbar
      show
      title="Stack"
      duration={1000}
      transition="none"
      onClose={onClose}
      stackState="collapsed"
    />,
  );
  advance(500);

  expect(onClose).not.toHaveBeenCalled();

  advance(100);

  expect(onClose).toHaveBeenCalledOnce();
});

test("it should show a spinner in place of the icon while loading", () => {
  render(<Snackbar show loading icon="info" title="Saving" duration={false} />);

  const panel = screen.getByRole("status");

  expect(panel.getAttribute("aria-busy")).toBe("true");
  expect(panel.querySelector('[role="progressbar"]')).not.toBeNull();
});

test("it should resume when an update removes the focused button", () => {
  vi.useFakeTimers();

  const onClose = vi.fn();

  const { rerender } = render(
    <Snackbar
      show
      title="Focus"
      duration={1000}
      transition="none"
      onClose={onClose}
      closeButton={false}
      slots={{ actions: <button type="button">Undo</button> }}
    />,
  );

  act(() => screen.getByText("Undo").focus());
  advance(5000);

  expect(onClose).not.toHaveBeenCalled();

  rerender(
    <Snackbar
      show
      title="Focus"
      duration={1000}
      transition="none"
      onClose={onClose}
      closeButton={false}
    />,
  );
  advance(1000);

  expect(onClose).toHaveBeenCalledOnce();
});

function swipePanel(panel: Element, points: { x?: number; y?: number }[]) {
  fireEvent.touchStart(panel, { touches: [{ clientX: 0, clientY: 0 }] });

  points.forEach((point) => {
    fireEvent.touchMove(panel, {
      touches: [{ clientX: point.x ?? 0, clientY: point.y ?? 0 }],
    });
  });

  fireEvent.touchEnd(panel, { touches: [] });
}

test("it should close when swiped sideways", () => {
  const onShowChange = vi.fn();

  render(
    <Snackbar
      show
      title="Saved"
      duration={false}
      onShowChange={onShowChange}
    />,
  );

  const panel = document.querySelector('[data-snackbar-part="panel"]')!;

  swipePanel(panel, [{ x: -40 }, { x: -120 }]);

  expect(onShowChange).toHaveBeenCalledWith(false);
  expect(panel.className).toContain("touch-pan-y");
});

test("it should not close on a swipe when swipeToClose is false", () => {
  const onShowChange = vi.fn();

  render(
    <Snackbar
      show
      title="Saved"
      duration={false}
      swipeToClose={false}
      onShowChange={onShowChange}
    />,
  );

  const panel = document.querySelector('[data-snackbar-part="panel"]')!;

  swipePanel(panel, [{ x: 40 }, { x: 120 }]);

  expect(onShowChange).not.toHaveBeenCalled();
  expect(panel.className).not.toContain("touch-pan-y");
});

test("it should call the latest onClose when swiped", () => {
  const first = vi.fn();
  const latest = vi.fn();

  const { rerender } = render(
    <Snackbar show title="Saved" onClose={first} duration={false} />,
  );

  rerender(<Snackbar show title="Saved" onClose={latest} duration={false} />);

  const panel = document.querySelector('[data-snackbar-part="panel"]')!;

  swipePanel(panel, [{ x: -40 }, { x: -120 }]);

  expect(first).not.toHaveBeenCalled();
  expect(latest).toHaveBeenCalledTimes(1);
});

test("it should call the latest onClose when the timer ends", () => {
  vi.useFakeTimers();

  const first = vi.fn();
  const latest = vi.fn();

  const { rerender } = render(
    <Snackbar show title="Saved" onClose={first} duration={1000} />,
  );

  rerender(<Snackbar show title="Saved" duration={1000} onClose={latest} />);

  act(() => {
    vi.advanceTimersByTime(1000);
  });

  expect(first).not.toHaveBeenCalled();
  expect(latest).toHaveBeenCalledTimes(1);
});

test("it should call the latest onClose on Escape", () => {
  const first = vi.fn();
  const latest = vi.fn();

  const { rerender } = render(
    <Snackbar show title="Saved" onClose={first} duration={false} />,
  );

  rerender(<Snackbar show title="Saved" onClose={latest} duration={false} />);

  fireEvent.keyDown(window, { key: "Escape" });

  expect(first).not.toHaveBeenCalled();
  expect(latest).toHaveBeenCalledTimes(1);
});

test("it should come back into view when the parent ignores a swipe", () => {
  const onShowChange = vi.fn();

  render(
    <Snackbar
      show
      title="Saved"
      duration={false}
      onShowChange={onShowChange}
    />,
  );

  const panel = document.querySelector<HTMLElement>(
    '[data-snackbar-part="panel"]',
  )!;

  swipePanel(panel, [{ x: -40 }, { x: -120 }]);

  expect(panel.style.opacity).toBe("");
  expect(panel.style.transform).toBe("");
  expect(onShowChange).toHaveBeenCalledWith(false);
});

test("it should not pause the timer on a tap", () => {
  vi.useFakeTimers();

  const onClose = vi.fn();

  render(
    <Snackbar
      show
      title="Tap"
      duration={1000}
      transition="none"
      onClose={onClose}
    />,
  );

  fireEvent.pointerEnter(screen.getByRole("status"), { pointerType: "touch" });
  advance(1000);

  expect(onClose).toHaveBeenCalledTimes(1);
});
