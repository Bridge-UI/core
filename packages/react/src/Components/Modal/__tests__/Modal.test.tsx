// ** External Imports
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import {
  isInsideNestedLayer,
  LAYER_STACK_BASE_Z_INDEX,
  pushLayerStack,
  resetLayerStackForTests,
} from "@bridge-ui/core/Layer";

// ** Local Imports
import { Card } from "@/Components/Card";
import { Drawer } from "@/Components/Drawer";
import { Menu } from "@/Components/Menu";
import { Modal, useModalClose } from "@/Components/Modal";
import { Select } from "@/Components/Select";

afterEach(() => {
  cleanup();
  resetLayerStackForTests();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

function NestedModals({
  onOuterChange,
  onInnerChange,
}: {
  onInnerChange?: (show: boolean) => void;
  onOuterChange?: (show: boolean) => void;
}) {
  const [outerOpen, setOuterOpen] = useState(true);
  const [innerOpen, setInnerOpen] = useState(true);

  return (
    <Modal
      show={outerOpen}
      transition="none"
      onShowChange={(show) => {
        setOuterOpen(show);
        onOuterChange?.(show);
      }}
    >
      <Modal
        show={innerOpen}
        transition="none"
        onShowChange={(show) => {
          setInnerOpen(show);
          onInnerChange?.(show);
        }}
      >
        Inner
      </Modal>
    </Modal>
  );
}

test("it should not render when show is false", () => {
  render(<Modal show={false}>Hidden</Modal>);

  expect(screen.queryByRole("dialog")).toBeNull();
});

test("it should render in a portal when show is true", () => {
  render(<Modal show>Modal body</Modal>);

  expect(screen.getByRole("dialog")).toBeTruthy();
  expect(document.body.textContent).toContain("Modal body");
});

test("it should call onShowChange when the backdrop is clicked", () => {
  const onShowChange = vi.fn();

  render(
    <Modal show transition="none" onShowChange={onShowChange}>
      Content
    </Modal>,
  );

  const backdrop = document.body.querySelector(".flex.min-h-full.w-full");

  if (backdrop) {
    fireEvent.click(backdrop);
  }

  expect(onShowChange).toHaveBeenCalledWith(false);
});

test("it should call onClose when the backdrop is clicked", () => {
  const onClose = vi.fn();

  render(
    <Modal show transition="none" onClose={onClose}>
      Content
    </Modal>,
  );

  const backdrop = document.body.querySelector(".flex.min-h-full.w-full");

  if (backdrop) {
    fireEvent.click(backdrop);
  }

  expect(onClose).toHaveBeenCalledTimes(1);
});

test("it should not call onShowChange on overlay click when persistent", () => {
  const onShowChange = vi.fn();

  render(
    <Modal show persistent onShowChange={onShowChange}>
      Persistent
    </Modal>,
  );

  const overlay = document.body.querySelector(".bg-black\\/50");

  if (overlay) {
    fireEvent.click(overlay);
  }

  expect(onShowChange).not.toHaveBeenCalled();
});

test("it should not call onShowChange when clicking inside the panel", () => {
  const onShowChange = vi.fn();

  render(
    <Modal show onShowChange={onShowChange}>
      <button type="button">Inner</button>
    </Modal>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Inner" }));

  expect(onShowChange).not.toHaveBeenCalled();
});

test("it should apply size classes on the panel from sm breakpoint", () => {
  render(
    <Modal show size="lg">
      Sized
    </Modal>,
  );

  const panel = document.body.querySelector('[role="dialog"]');

  expect(panel?.className).toContain("sm:max-w-lg");
});

test("it should apply blur classes on the overlay", () => {
  render(
    <Modal show blur="md">
      Blur
    </Modal>,
  );

  const overlay = document.body.querySelector(".bg-black\\/50");

  expect(overlay?.className).toContain("backdrop-blur-md");
});

test("it should apply align classes on the wrapper", () => {
  render(
    <Modal show align="top-start">
      Align
    </Modal>,
  );

  const wrapper = document.body.querySelector(".flex.min-h-full.w-full");

  expect(wrapper?.className).toContain("items-start");
  expect(wrapper?.className).toContain("justify-start");
  expect(wrapper?.className).not.toContain("items-end");
});

test("it should apply middle-end align classes on the wrapper", () => {
  render(
    <Modal show align="middle-end">
      Align
    </Modal>,
  );

  const wrapper = document.body.querySelector(".flex.min-h-full.w-full");

  expect(wrapper?.className).toContain("justify-end");
  expect(wrapper?.className).toContain("items-center");
});

test("it should apply fade transition classes by default", () => {
  render(<Modal show>Animated</Modal>);

  const overlay = document.body.querySelector('[data-modal-part="overlay"]');

  expect(overlay?.className).toContain("duration-300");
  expect(overlay?.className).toContain("data-[state=open]:opacity-100");
});

test("it should not call onClose when show is set to false by the parent", () => {
  const onClose = vi.fn();
  const onShowChange = vi.fn();

  const { rerender } = render(
    <Modal show transition="none" onClose={onClose} onShowChange={onShowChange}>
      Content
    </Modal>,
  );

  rerender(
    <Modal
      show={false}
      transition="none"
      onClose={onClose}
      onShowChange={onShowChange}
    >
      Content
    </Modal>,
  );

  expect(onClose).not.toHaveBeenCalled();
  expect(onShowChange).toHaveBeenCalledWith(false);
});

test("it should render a Card as children", () => {
  render(
    <Modal show>
      <Card title="In modal">Body</Card>
    </Modal>,
  );

  expect(document.body.textContent).toContain("Body");
  expect(document.body.textContent).toContain("In modal");
});

test("it should render nested modals with separate dialog layers", () => {
  render(<NestedModals />);

  expect(screen.getAllByRole("dialog")).toHaveLength(2);
});

test("it should close only the topmost sibling modals on escape", () => {
  const onOuterChange = vi.fn();
  const onInnerChange = vi.fn();

  function SiblingModals() {
    const [outerOpen, setOuterOpen] = useState(true);
    const [innerOpen, setInnerOpen] = useState(true);

    return (
      <>
        <Modal
          show={outerOpen}
          transition="none"
          onShowChange={(show) => {
            setOuterOpen(show);
            onOuterChange(show);
          }}
        >
          Outer
        </Modal>
        <Modal
          show={innerOpen}
          transition="none"
          onShowChange={(show) => {
            setInnerOpen(show);
            onInnerChange(show);
          }}
        >
          Inner
        </Modal>
      </>
    );
  }

  render(<SiblingModals />);

  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  });

  expect(onOuterChange).not.toHaveBeenCalled();
  expect(onInnerChange).toHaveBeenCalledWith(false);
});

test("it should close only the topmost nested modal on escape", () => {
  const onOuterChange = vi.fn();
  const onInnerChange = vi.fn();

  render(
    <NestedModals
      onOuterChange={onOuterChange}
      onInnerChange={onInnerChange}
    />,
  );

  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  });

  expect(onOuterChange).not.toHaveBeenCalled();
  expect(onInnerChange).toHaveBeenCalledWith(false);
});

test("it should keep body scroll locked when an inner modal closes", () => {
  const onInnerChange = vi.fn();

  render(<NestedModals onInnerChange={onInnerChange} />);

  expect(document.body.style.overflow).toBe("hidden");

  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  });

  expect(onInnerChange).toHaveBeenCalledWith(false);
  expect(document.body.style.overflow).toBe("hidden");
});

test("it should assign incremental z-index to nested modals", async () => {
  render(<NestedModals />);

  await waitFor(() => {
    const zIndexes = [
      ...document.body.querySelectorAll<HTMLElement>(
        ".fixed.inset-0.overflow-y-auto",
      ),
    ]
      .map((root) => Number(root.style.zIndex))
      .sort((left, right) => left - right);

    expect(zIndexes).toEqual([
      LAYER_STACK_BASE_Z_INDEX,
      LAYER_STACK_BASE_Z_INDEX + 1,
    ]);
  });
});

test("it should refresh z-index when a sibling modal unmounts", async () => {
  const onInnerChange = vi.fn();

  function ThreeModals() {
    const [outerOpen] = useState(true);
    const [middleOpen] = useState(true);
    const [innerOpen, setInnerOpen] = useState(true);

    return (
      <>
        <Modal show={outerOpen} transition="none">
          Outer
        </Modal>
        <Modal show={middleOpen} transition="none">
          Middle
        </Modal>
        <Modal
          show={innerOpen}
          transition="none"
          onShowChange={(show) => {
            setInnerOpen(show);
            onInnerChange(show);
          }}
        >
          Inner
        </Modal>
      </>
    );
  }

  render(<ThreeModals />);

  await waitFor(() => {
    expect(document.body.querySelectorAll('[role="dialog"]')).toHaveLength(3);
  });

  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  });

  await waitFor(() => {
    expect(onInnerChange).toHaveBeenCalledWith(false);
  });

  await waitFor(() => {
    const zIndexes = [
      ...document.body.querySelectorAll<HTMLElement>(
        ".fixed.inset-0.overflow-y-auto",
      ),
    ]
      .map((root) => Number(root.style.zIndex))
      .sort((left, right) => left - right);

    expect(zIndexes).toEqual([
      LAYER_STACK_BASE_Z_INDEX,
      LAYER_STACK_BASE_Z_INDEX + 1,
    ]);
  });
});

test("it should not render backdrop when hideBackdrop is true", () => {
  render(
    <Modal show hideBackdrop>
      Hidden backdrop
    </Modal>,
  );

  expect(document.body.querySelector(".bg-black\\/50")).toBeNull();
});

test("it should skip scroll lock when disableScrollLock is true", () => {
  render(
    <Modal show disableScrollLock>
      Scrollable page
    </Modal>,
  );

  expect(document.body.style.overflow).not.toBe("hidden");
});

test("it should keep dialog mounted when keepMounted is true", async () => {
  const { rerender } = render(
    <Modal show keepMounted transition="none">
      Kept
    </Modal>,
  );

  rerender(
    <Modal keepMounted show={false} transition="none">
      Kept
    </Modal>,
  );

  await waitFor(() => {
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
  });
});

test("it should scroll inside panel when scroll is paper", () => {
  render(
    <Modal show scroll="paper">
      Paper scroll
    </Modal>,
  );

  const panel = document.body.querySelector('[role="dialog"]');

  expect(panel?.className).toContain("overflow-y-auto");
  expect(panel?.className).toContain("bridge-scroll-fade-y");
  expect(panel?.className).toContain("bridge-hide-scrollbar");
  expect(panel?.className).toContain("max-h-[calc(100dvh-2rem)]");
});

test("it should keep focus inside the inner nested modal", () => {
  render(
    <Modal show transition="none">
      <button type="button" aria-label="Outer close">
        X
      </button>
      <Modal show transition="none">
        <button type="button">Inner action</button>
      </Modal>
    </Modal>,
  );

  const inner = screen.getByRole("button", { name: "Inner action" });

  inner.focus();

  expect(document.activeElement).toBe(inner);
});

test("it should keep focus inside a nested menu overlay", () => {
  render(
    <Modal show transition="none">
      <button type="button" aria-label="Close">
        X
      </button>
      <Menu show>
        <button type="button">Pick</button>
      </Menu>
    </Modal>,
  );

  const item = screen.getByRole("button", { name: "Pick" });

  item.focus();

  expect(document.activeElement).toBe(item);
});

test("it should keep focus inside a nested drawer overlay", () => {
  render(
    <Modal show transition="none">
      <button type="button" aria-label="Close">
        X
      </button>
      <Drawer show transition="none">
        <button type="button">Drawer action</button>
      </Drawer>
    </Modal>,
  );

  const inner = screen.getByRole("button", { name: "Drawer action" });

  inner.focus();

  expect(document.activeElement).toBe(inner);
});

test("it should keep its opener when props change while open", () => {
  const outerPanel = document.createElement("div");
  const opener = document.createElement("button");

  outerPanel.append(opener);
  document.body.append(outerPanel);

  const outer = pushLayerStack({ lockScroll: false, container: outerPanel });

  opener.focus();

  const { rerender } = render(
    <Modal show transition="none">
      <input aria-label="Field" />
    </Modal>,
  );

  const field = screen.getByLabelText("Field");

  expect(isInsideNestedLayer(field, outer.id)).toBe(true);
  expect(document.body.style.overflow).toBe("hidden");

  rerender(
    <Modal show persistent disableScrollLock transition="none">
      <input aria-label="Field" />
    </Modal>,
  );

  expect(isInsideNestedLayer(field, outer.id)).toBe(true);
  expect(document.body.style.overflow).not.toBe("hidden");

  outer.release();
});

test("it should lock scroll again when reopened while leaving", () => {
  const { rerender } = render(<Modal show>Open</Modal>);

  expect(document.body.style.overflow).toBe("hidden");

  rerender(<Modal show={false}>Open</Modal>);

  expect(document.body.style.overflow).not.toBe("hidden");

  rerender(<Modal show>Open</Modal>);

  expect(document.body.style.overflow).toBe("hidden");
});

test("it should close on Escape while focus is on a closed Select", () => {
  const onShowChange = vi.fn();

  render(
    <Modal show transition="none" onShowChange={onShowChange}>
      <Select
        aria-label="Fruit"
        options={[{ label: "Apple", value: "apple" }]}
      />
    </Modal>,
  );

  const select = screen.getByRole("combobox");

  select.focus();
  fireEvent.keyDown(select, { key: "Escape" });

  expect(onShowChange).toHaveBeenCalledWith(false);
});

test("it should name and describe the dialog", () => {
  render(
    <Modal
      show
      ariaLabel="Settings"
      ariaLabelledBy="settings-title"
      ariaDescribedBy="settings-description"
    >
      Content
    </Modal>,
  );

  const dialog = screen.getByRole("dialog");

  expect(dialog.getAttribute("aria-label")).toBe("Settings");
  expect(dialog.getAttribute("aria-labelledby")).toBe("settings-title");
  expect(dialog.getAttribute("aria-describedby")).toBe("settings-description");
});

function CancelButton() {
  const { requestClose } = useModalClose();

  return <button onClick={requestClose}>Cancel</button>;
}

function pressEscape() {
  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  });
}

test("it should keep the modal open when beforeClose returns false", () => {
  const onShowChange = vi.fn();
  const beforeClose = vi.fn(() => false);

  render(
    <Modal
      show
      transition="none"
      beforeClose={beforeClose}
      onShowChange={onShowChange}
    >
      Content
    </Modal>,
  );

  pressEscape();

  expect(onShowChange).not.toHaveBeenCalled();
  expect(beforeClose).toHaveBeenCalledWith({ reason: "escape" });
});

test("it should close after an async beforeClose allows it", async () => {
  const onShowChange = vi.fn();
  const answer = Promise.withResolvers<boolean>();
  const beforeClose = vi.fn(() => answer.promise);

  render(
    <Modal
      show
      transition="none"
      beforeClose={beforeClose}
      onShowChange={onShowChange}
    >
      Content
    </Modal>,
  );

  fireEvent.click(document.body.querySelector('[data-modal-part="overlay"]')!);
  pressEscape();

  expect(beforeClose).toHaveBeenCalledTimes(1);
  expect(beforeClose).toHaveBeenCalledWith({ reason: "overlay" });

  await act(async () => {
    answer.resolve(true);
    await answer.promise;
  });

  expect(onShowChange).toHaveBeenCalledWith(false);
});

test("it should not call beforeClose when persistent blocks Escape", () => {
  const beforeClose = vi.fn(() => true);

  render(
    <Modal show persistent transition="none" beforeClose={beforeClose}>
      Content
    </Modal>,
  );

  pressEscape();

  expect(beforeClose).not.toHaveBeenCalled();
});

test("it should request the close from the content through beforeClose", () => {
  const onShowChange = vi.fn();
  const beforeClose = vi.fn(() => true);

  render(
    <Modal
      show
      persistent
      transition="none"
      beforeClose={beforeClose}
      onShowChange={onShowChange}
    >
      <CancelButton />
    </Modal>,
  );

  fireEvent.click(screen.getByText("Cancel"));

  expect(onShowChange).toHaveBeenCalledWith(false);
  expect(beforeClose).toHaveBeenCalledWith({ reason: "request" });
});

test("it should do nothing when useModalClose is used outside a modal", () => {
  render(<CancelButton />);

  expect(() => fireEvent.click(screen.getByText("Cancel"))).not.toThrow();
});

function StackedModals({
  stackEffect,
  innerOpen = true,
}: {
  innerOpen?: boolean;
  stackEffect?: "dim" | "blur" | "hide" | "cascade";
}) {
  return (
    <>
      <Modal show transition="none" stackEffect={stackEffect}>
        Below
      </Modal>

      <Modal show={innerOpen} transition="none">
        Above
      </Modal>
    </>
  );
}

function getModalParts(label: string) {
  const panel = screen.getByText(label).closest('[role="dialog"]')!;

  const root = panel.parentElement!.parentElement!;

  return {
    wrapper: panel.parentElement!,
    overlay: root.querySelector('[data-modal-part="overlay"]')!,
  };
}

test("it should cascade the modal below while another one is open", () => {
  const { rerender } = render(<StackedModals stackEffect="cascade" />);

  const below = getModalParts("Below");

  expect(below.wrapper.className).toContain("scale-x-(--bridge-stack-scale-x)");
  expect(below.wrapper.style.getPropertyValue("--bridge-stack-y")).toBe(
    "-16px",
  );
  expect(getModalParts("Above").overlay.className).toContain("bg-transparent");

  rerender(<StackedModals innerOpen={false} stackEffect="cascade" />);

  expect(below.wrapper.className).not.toContain("scale-x-");
  expect(below.wrapper.className).toContain("transition-[opacity,scale");
  expect(below.wrapper.style.getPropertyValue("--bridge-stack-y")).toBe("");
});

test("it should hide and blur the modal below", () => {
  const { rerender } = render(<StackedModals stackEffect="hide" />);

  expect(getModalParts("Below").wrapper.className).toContain("opacity-0");

  rerender(<StackedModals stackEffect="blur" />);

  expect(getModalParts("Below").wrapper.className).toContain("blur-xs");
});

test("it should keep the modal below in place with dim by default", () => {
  render(<StackedModals />);

  const below = getModalParts("Below");

  expect(below.wrapper.className).not.toContain("transition-[opacity");
  expect(getModalParts("Above").overlay.className).toContain("bg-black/50");
  expect(getModalParts("Above").overlay.className).not.toContain(
    "bg-transparent",
  );
});

test("it should cascade a modal below a drawer", () => {
  render(
    <>
      <Modal show transition="none" stackEffect="cascade">
        Below
      </Modal>

      <Drawer show transition="none">
        Above
      </Drawer>
    </>,
  );

  const { wrapper } = getModalParts("Below");

  expect(wrapper.style.getPropertyValue("--bridge-stack-y")).toBe("-16px");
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

test("it should close a bottom modal swiped down with the swipe reason", () => {
  const onShowChange = vi.fn();
  const beforeClose = vi.fn(() => true);

  render(
    <Modal
      show
      swipeToClose
      transition="none"
      align="bottom-center"
      beforeClose={beforeClose}
      onShowChange={onShowChange}
    >
      Sheet
    </Modal>,
  );

  swipePanel(screen.getByRole("dialog"), [{ y: 40 }, { y: 200 }]);

  expect(onShowChange).toHaveBeenCalledWith(false);
  expect(beforeClose).toHaveBeenCalledWith({ reason: "swipe" });
});

test("it should ignore a swipe on a modal that is not at the bottom", () => {
  const onShowChange = vi.fn();

  render(
    <Modal show swipeToClose transition="none" onShowChange={onShowChange}>
      Dialog
    </Modal>,
  );

  swipePanel(screen.getByRole("dialog"), [{ y: 40 }, { y: 200 }]);

  expect(onShowChange).not.toHaveBeenCalled();
});

test("it should ignore a swipe on a persistent modal", () => {
  const onShowChange = vi.fn();

  render(
    <Modal
      show
      persistent
      swipeToClose
      transition="none"
      align="bottom-center"
      onShowChange={onShowChange}
    >
      Sheet
    </Modal>,
  );

  swipePanel(screen.getByRole("dialog"), [{ y: 40 }, { y: 200 }]);

  expect(onShowChange).not.toHaveBeenCalled();
});

test.each([
  ["overlay", ".bg-black\\/50"],
  ["wrapper", ".flex.min-h-full.w-full"],
] as const)(
  "it should run the %s onClick from customProps and close",
  (part, selector) => {
    const onClick = vi.fn();
    const onShowChange = vi.fn();

    render(
      <Modal
        show
        transition="none"
        onShowChange={onShowChange}
        customProps={{ [part]: { onClick } }}
      >
        Closable
      </Modal>,
    );

    fireEvent.click(document.body.querySelector(selector)!);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onShowChange).toHaveBeenCalledWith(false);
  },
);
