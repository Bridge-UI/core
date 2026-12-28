// ** External Imports
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { isString } from "es-toolkit/compat";
import { useEffect, useRef, useState } from "react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import type { BridgeSnackbarOpenOptions } from "@/Actions/Snackbar";
import {
  BridgeSnackbarHost,
  BridgeSnackbarHostMissingError,
  useSnackbarAction,
} from "@/Actions/Snackbar";
import { Menu } from "@/Components/Menu";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  resetLayerStackForTests();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

function RunOnMount({
  onMount,
}: {
  onMount: (snackbar: ReturnType<typeof useSnackbarAction>) => void;
}) {
  const snackbar = useSnackbarAction();

  useEffect(() => {
    void Promise.resolve(onMount(snackbar));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- imperative setup once on mount
  }, []);

  return null;
}

test("it should throw when BridgeSnackbarHost is missing", () => {
  function BadConsumer() {
    useSnackbarAction();

    return null;
  }

  expect(() => render(<BadConsumer />)).toThrow(BridgeSnackbarHostMissingError);
});

test("it should return an id and render snackbar content", async () => {
  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            title: "Saved",
            duration: false,
            transition: "none",
            description: "Changes stored",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Saved");
    expect(document.body.textContent).toContain("Changes stored");
  });
});

test("it should dismiss a snackbar", async () => {
  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          const id = snackbar.open({
            duration: false,
            transition: "none",
            title: "Dismiss me",
          });

          snackbar.close(id);
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).not.toContain("Dismiss me");
  });
});

test("it should dismiss every snackbar", async () => {
  let api!: ReturnType<typeof useSnackbarAction>;

  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          api = snackbar;
          snackbar.open({
            title: "One",
            duration: false,
            transition: "none",
          });
          snackbar.open({
            title: "Two",
            duration: false,
            transition: "none",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("One");
    expect(document.body.textContent).toContain("Two");
  });

  await act(async () => {
    api.closeAll();
  });

  await waitFor(() => {
    expect(document.body.textContent).not.toContain("One");
    expect(document.body.textContent).not.toContain("Two");
  });
});

test("it should use the snackbar color, not primary", async () => {
  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            title: "Saved",
            duration: false,
            color: "success",
            transition: "none",
            actions: { accept: { label: "Undo" } },
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    const action = buttonByText("Undo");

    expect(action).toBeTruthy();
    expect(action?.className).toContain("text-success-600");
    expect(action?.className).not.toContain("text-primary-600");
  });
});

function buttonByText(text: string) {
  return Array.from(document.body.querySelectorAll("button")).find(
    (button) => button.textContent?.trim() === text,
  );
}

function renderWithPlacement(options: Partial<BridgeSnackbarOpenOptions>) {
  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            title: "Saved",
            duration: false,
            color: "warning",
            transition: "none",
            actions: {
              accept: { label: "Retry" },
              reject: { label: "Cancel" },
            },
            ...options,
          });
        }}
      />
    </BridgeSnackbarHost>,
  );
}

test("it should render the reject action in the neutral dark color", async () => {
  renderWithPlacement({});

  await waitFor(() => {
    expect(buttonByText("Cancel")?.className).toContain("text-dark-600");
    expect(buttonByText("Cancel")?.className).not.toContain("secondary");
  });
});

test("it should render both actions below the content by default", async () => {
  renderWithPlacement({});

  await waitFor(() => {
    expect(buttonByText("Retry")).toBeTruthy();
    expect(buttonByText("Cancel")).toBeTruthy();
    expect(document.body.querySelector('[aria-label="Close"]')).toBeTruthy();
  });
});

test("it should render only the accept action when placement is trailing", async () => {
  renderWithPlacement({ actionsPlacement: "trailing" });

  await waitFor(() => {
    expect(buttonByText("Retry")).toBeTruthy();
    expect(buttonByText("Cancel")).toBeUndefined();
  });
});

test("it should hide the close button when placement is right", async () => {
  renderWithPlacement({ actionsPlacement: "right" });

  await waitFor(() => {
    expect(buttonByText("Retry")).toBeTruthy();
    expect(buttonByText("Cancel")).toBeTruthy();
    expect(document.body.querySelector('[aria-label="Close"]')).toBeNull();
  });
});

test("it should keep the close button when placement is right and closeButton is set", async () => {
  renderWithPlacement({ closeButton: true, actionsPlacement: "right" });

  await waitFor(() => {
    expect(document.body.querySelector('[aria-label="Close"]')).toBeTruthy();
  });
});

test("it should grow downward with newest below oldest", async () => {
  render(
    <BridgeSnackbarHost stacked={false} position="top-center">
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            title: "Older",
            duration: false,
            transition: "none",
          });
          snackbar.open({
            title: "Newer",
            duration: false,
            transition: "none",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    const host = document.body.querySelector("[data-snackbar-host]");
    const panels = host?.querySelectorAll('[data-snackbar-part="panel"]');

    expect(panels?.length).toBe(2);
    expect(host?.className).toContain("items-start");
    expect(panels?.[0]?.textContent).toContain("Older");
    expect(panels?.[1]?.textContent).toContain("Newer");
    expect(host?.querySelector(".flex-col")).toBeTruthy();
    expect(host?.querySelector(".flex-col-reverse")).toBeFalsy();
  });
});

test("it should stack upward from the viewport edge", async () => {
  render(
    <BridgeSnackbarHost stacked={false} position="bottom-center">
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            title: "Older",
            duration: false,
            transition: "none",
          });
          snackbar.open({
            title: "Newer",
            duration: false,
            transition: "none",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    const host = document.body.querySelector("[data-snackbar-host]");
    const panels = host?.querySelectorAll('[data-snackbar-part="panel"]');

    expect(panels?.length).toBe(2);
    expect(host?.className).toContain("items-end");
    expect(panels?.[0]?.textContent).toContain("Older");
    expect(panels?.[1]?.textContent).toContain("Newer");
    expect(host?.querySelector(".flex-col")).toBeFalsy();
    expect(host?.querySelector(".flex-col-reverse")).toBeTruthy();
  });
});

test("it should stack in a single notification column", async () => {
  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            title: "One",
            duration: false,
            transition: "none",
          });
          snackbar.open({
            title: "Two",
            duration: false,
            transition: "none",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    const host = document.body.querySelector("[data-snackbar-host]");
    const panels = host?.querySelectorAll('[data-snackbar-part="panel"]');

    expect(host).toBeTruthy();
    expect(panels?.length).toBe(2);
    expect(document.body.querySelectorAll("[data-snackbar-layer]").length).toBe(
      0,
    );
  });
});

test("it should merge into open options", async () => {
  render(
    <BridgeSnackbarHost
      snackbar={{ padding: "small", classes: { root: "host-shell" } }}
    >
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            duration: false,
            transition: "none",
            title: "Dense default",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    const snackbar = document.body.querySelector(
      '[data-snackbar-part="panel"]',
    );

    expect(snackbar?.className).toContain("host-shell");
  });
});

test("it should auto-dismiss snackbars", async () => {
  render(
    <BridgeSnackbarHost timeout={50}>
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            title: "Timed out",
            transition: "none",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Timed out");
  });

  await waitFor(
    () => {
      expect(document.body.textContent).not.toContain("Timed out");
    },
    { timeout: 500 },
  );
});

test("it should remove slide snackbars when transitionend never fires", async () => {
  render(
    <BridgeSnackbarHost timeout={50}>
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            title: "Timed out",
            transition: "slide",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Timed out");
  });

  await waitFor(
    () => {
      expect(document.body.textContent).not.toContain("Timed out");
    },
    { timeout: 1000 },
  );
});

test("it should not revive dismissed snackbars when a menu opens", async () => {
  function Consumer() {
    const snackbar = useSnackbarAction();
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
      snackbar.open({
        title: "Timed out",
        transition: "slide",
      });
    }, [snackbar]);

    return (
      <Menu
        show={menuOpen}
        onShowChange={setMenuOpen}
        slots={{
          trigger: <span>Open menu</span>,
        }}
      >
        <button type="button" role="menuitem">
          Item
        </button>
      </Menu>
    );
  }

  render(
    <BridgeSnackbarHost timeout={50}>
      <Consumer />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Timed out");
  });

  await waitFor(
    () => {
      expect(document.body.textContent).not.toContain("Timed out");
    },
    { timeout: 1000 },
  );

  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));

  expect(document.body.textContent).not.toContain("Timed out");
  expect(
    document.body.querySelectorAll('[data-snackbar-part="panel"]'),
  ).toHaveLength(0);
});

test("it should not revive a snackbar when a menu opens during its leave", async () => {
  function Consumer() {
    const snackbar = useSnackbarAction();
    const snackbarIdRef = useRef("");
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
      snackbarIdRef.current = snackbar.open({
        title: "Leaving",
        transition: "slide",
      });
    }, [snackbar]);

    return (
      <>
        <button
          type="button"
          onClick={() => snackbar.close(snackbarIdRef.current)}
        >
          Dismiss
        </button>

        <Menu
          show={menuOpen}
          onShowChange={setMenuOpen}
          slots={{
            trigger: <span>Open menu</span>,
          }}
        >
          <button type="button" role="menuitem">
            Item
          </button>
        </Menu>
      </>
    );
  }

  render(
    <BridgeSnackbarHost timeout={false}>
      <Consumer />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(
      document.body.querySelector(
        '[data-snackbar-part="panel"][data-state="open"]',
      ),
    ).not.toBeNull();
  });

  fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));

  await waitFor(
    () => {
      expect(
        document.body.querySelectorAll('[data-snackbar-part="panel"]'),
      ).toHaveLength(0);
    },
    { timeout: 1000 },
  );

  expect(document.body.textContent).not.toContain("Leaving");
});

test("it should override host timeout", async () => {
  render(
    <BridgeSnackbarHost timeout={50}>
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            duration: false,
            transition: "none",
            title: "Persistent",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Persistent");
  });

  await new Promise((resolve) => setTimeout(resolve, 150));

  expect(document.body.textContent).toContain("Persistent");
});

test("it should reflect mounted entries", async () => {
  let api!: ReturnType<typeof useSnackbarAction>;
  let id = "";

  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          api = snackbar;
          id = snackbar.open({
            duration: false,
            title: "Tracked",
            transition: "none",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Tracked");
  });

  expect(api.stackSize).toBe(1);
  expect(isString(id)).toBe(true);
  expect(api.isOpen(id)).toBe(true);

  act(() => {
    api.close(id);
  });

  await waitFor(() => {
    expect(document.body.textContent).not.toContain("Tracked");
  });

  expect(api.stackSize).toBe(0);
  expect(api.isOpen(id)).toBe(false);
});

test("it should close only the topmost snackbar", async () => {
  let api!: ReturnType<typeof useSnackbarAction>;
  let firstId = "";
  let secondId = "";

  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          api = snackbar;
          firstId = snackbar.open({
            title: "First",
            duration: false,
            transition: "none",
          });
          secondId = snackbar.open({
            title: "Second",
            duration: false,
            transition: "none",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("First");
    expect(document.body.textContent).toContain("Second");
  });

  act(() => {
    api.closeTop();
  });

  await waitFor(() => {
    expect(document.body.textContent).toContain("First");
    expect(document.body.textContent).not.toContain("Second");
  });

  expect(api.stackSize).toBe(1);
  expect(api.isOpen(firstId)).toBe(true);
  expect(api.isOpen(secondId)).toBe(false);
});

test("it should run before onClosed when close is called", async () => {
  const onClose = vi.fn();
  const onClosed = vi.fn();
  let api!: ReturnType<typeof useSnackbarAction>;
  let id = "";

  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          api = snackbar;
          id = snackbar.open({
            onClose,
            onClosed,
            duration: false,
            title: "Lifecycle",
            transition: "none",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Lifecycle");
  });

  act(() => {
    api.close(id);
  });

  expect(onClose).toHaveBeenCalledOnce();
  expect(onClose.mock.invocationCallOrder[0]).toBeLessThan(
    onClosed.mock.invocationCallOrder[0] ?? Number.MAX_SAFE_INTEGER,
  );

  await waitFor(() => {
    expect(onClosed).toHaveBeenCalledOnce();
  });
});

test("it should patch props on an open snackbar", async () => {
  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          const openedId = snackbar.open({
            title: "Before",
            duration: false,
            transition: "none",
          });

          snackbar.update(openedId, { props: { title: "After" } });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("After");
    expect(document.body.textContent).not.toContain("Before");
  });
});

test("it should warn in development", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

  render(
    <BridgeSnackbarHost>
      <BridgeSnackbarHost>
        <span>nested</span>
      </BridgeSnackbarHost>
    </BridgeSnackbarHost>,
  );

  expect(warn).toHaveBeenCalledWith(
    "[Bridge UI] Nested <BridgeSnackbarHost /> detected. useSnackbarAction() will target the nearest host only. Remove the extra host.",
  );

  warn.mockRestore();
});

test("it should close the oldest snackbar when the limit is exceeded", async () => {
  render(
    <BridgeSnackbarHost max={2}>
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            title: "One",
            duration: false,
            transition: "none",
          });
          snackbar.open({
            title: "Two",
            duration: false,
            transition: "none",
          });
          snackbar.open({
            title: "Three",
            duration: false,
            transition: "none",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Two");
    expect(document.body.textContent).toContain("Three");
    expect(document.body.textContent).not.toContain("One");
  });
});

test("it should keep the limit when a snackbar that is leaving opens again", async () => {
  render(
    <BridgeSnackbarHost max={2}>
      <RunOnMount
        onMount={(snackbar) => {
          const options = { duration: false, transition: "none" } as const;

          snackbar.open({ ...options, id: "one", title: "One" });
          snackbar.open({ ...options, title: "Two" });
          snackbar.open({ ...options, title: "Three" });
          snackbar.open({ ...options, id: "one", title: "One again" });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Three");
    expect(document.body.textContent).not.toContain("Two");
    expect(document.body.textContent).toContain("One again");
  });
});

test("it should render each snackbar at its own position", async () => {
  render(
    <BridgeSnackbarHost position="bottom-end">
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            duration: false,
            title: "Default",
            transition: "none",
          });
          snackbar.open({
            title: "Custom",
            duration: false,
            transition: "none",
            position: "top-start",
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    const hosts = document.body.querySelectorAll("[data-snackbar-host]");

    expect(hosts).toHaveLength(2);
    expect(hosts[1]?.textContent).toBe("Custom");
    expect(hosts[0]?.textContent).toBe("Default");
    expect(hosts[1]?.querySelector(".top-0")).toBeTruthy();
    expect(hosts[0]?.querySelector(".bottom-0")).toBeTruthy();
    expect(hosts[0]?.className).toContain("items-end justify-end");
    expect(hosts[1]?.className).toContain("items-start justify-start");
  });
});

test("it should call the callbacks once in strict mode", async () => {
  const onClose = vi.fn();
  const onClosed = vi.fn();
  const { result } = renderHook(useSnackbarAction, {
    reactStrictMode: true,
    wrapper: BridgeSnackbarHost,
  });

  let id = "";

  act(() => {
    id = result.current.open({
      onClose,
      onClosed,
      title: "Once",
      duration: false,
      transition: "none",
    });
  });
  act(() => {
    result.current.close(id);
  });

  await waitFor(() => {
    expect(document.body.textContent).not.toContain("Once");
  });

  expect(onClose).toHaveBeenCalledOnce();
  expect(onClosed).toHaveBeenCalledOnce();
});

test("it should close another snackbar from onClose", async () => {
  let api!: ReturnType<typeof useSnackbarAction>;
  let first = "";
  let second = "";

  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          api = snackbar;
          first = snackbar.open({
            title: "First",
            duration: false,
            transition: "none",
          });
          second = snackbar.open({
            title: "Second",
            duration: false,
            transition: "none",
            onClose: () => snackbar.close(first),
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  act(() => {
    api.close(second);
  });

  await waitFor(() => {
    expect(document.body.textContent).not.toContain("First");
    expect(document.body.textContent).not.toContain("Second");
  });
});

function openThree(snackbar: ReturnType<typeof useSnackbarAction>) {
  ["First", "Second", "Third"].forEach((title) => {
    snackbar.open({ title, duration: 1000, transition: "none" });
  });
}

function getStack() {
  return document.body.querySelector<HTMLElement>("[data-snackbar-stack]")!;
}

function getItems() {
  return Array.from(
    document.body.querySelectorAll<HTMLElement>("[data-snackbar-item]"),
  );
}

test("it should stack the snackbars behind the newest one", async () => {
  render(
    <BridgeSnackbarHost>
      <RunOnMount onMount={openThree} />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(getItems()).toHaveLength(3);
  });

  const [front, second, third] = getItems();

  expect(third?.inert).toBe(true);
  expect(front?.inert).toBe(false);
  expect(second?.inert).toBe(true);
  expect(front?.dataset.front).toBe("true");
  expect(second?.dataset.front).toBe("false");
  expect(front?.textContent).toContain("Third");
  expect(getStack().dataset.expanded).toBe("false");
  expect(third?.style.transform).toBe("translateY(-20px) scale(0.9)");
  expect(second?.style.transform).toBe("translateY(-10px) scale(0.95)");
});

test("it should expand the stack and pause every timer on hover", async () => {
  vi.useFakeTimers();

  render(
    <BridgeSnackbarHost>
      <RunOnMount onMount={openThree} />
    </BridgeSnackbarHost>,
  );

  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });

  fireEvent.pointerEnter(getStack());

  await act(async () => {
    await vi.advanceTimersByTimeAsync(5000);
  });

  expect(getItems()).toHaveLength(3);
  expect(getItems()[1]?.inert).toBe(false);
  expect(getStack().dataset.expanded).toBe("true");

  fireEvent.pointerLeave(getStack());

  await act(async () => {
    await vi.advanceTimersByTimeAsync(2000);
  });

  expect(document.body.textContent).not.toContain("First");
  expect(document.body.textContent).not.toContain("Third");
});

test("it should expand the stack while the focus is inside", async () => {
  render(
    <BridgeSnackbarHost>
      <RunOnMount onMount={openThree} />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(getItems()).toHaveLength(3);
  });

  const close = getItems()[0]!.querySelector("button")!;

  act(() => close.focus());

  expect(getStack().dataset.expanded).toBe("true");

  act(() => close.blur());

  expect(getStack().dataset.expanded).toBe("false");
});

test("it should expand the stack on a tap until a tap outside", async () => {
  render(
    <BridgeSnackbarHost>
      <RunOnMount onMount={openThree} />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(getItems()).toHaveLength(3);
  });

  fireEvent.pointerDown(getStack(), { pointerType: "mouse" });

  expect(getStack().dataset.expanded).toBe("false");

  fireEvent.pointerDown(getStack(), { pointerType: "touch" });

  expect(getStack().dataset.expanded).toBe("true");

  fireEvent.pointerDown(document.body, { pointerType: "touch" });

  expect(getStack().dataset.expanded).toBe("false");
});

test("it should open another snackbar for an equal one", async () => {
  const ids: string[] = [];

  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          ids.push(snackbar.open({ title: "Saved", transition: "none" }));
          ids.push(snackbar.open({ title: "Saved", transition: "none" }));
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(getItems()).toHaveLength(2);
  });

  expect(ids[1]).not.toBe(ids[0]);
});

test("it should open a snackbar in the color of each shortcut", async () => {
  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.error("Failed", { duration: false, transition: "none" });
          snackbar.success("Saved", { duration: false, transition: "none" });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(getItems()).toHaveLength(2);
  });

  expect(screen.getByRole("alert").textContent).toContain("Failed");
  expect(screen.getByRole("status").textContent).toContain("Saved");
});

test("it should follow a promise in one snackbar", async () => {
  vi.useFakeTimers();

  let resolve!: (value: number) => void;
  let result: undefined | Promise<number>;

  const task = new Promise<number>((done) => {
    resolve = done;
  });

  render(
    <BridgeSnackbarHost timeout={1000}>
      <RunOnMount
        onMount={(snackbar) => {
          result = snackbar.promise(task, {
            loading: { title: "Saving", transition: "none" },
            success: (value) => ({
              transition: "none",
              title: `Order ${value} saved`,
            }),
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await act(async () => {
    await vi.advanceTimersByTimeAsync(5000);
  });

  expect(result).toBe(task);
  expect(screen.getByRole("status").textContent).toContain("Saving");
  expect(screen.getByRole("status").getAttribute("aria-busy")).toBe("true");

  await act(async () => {
    resolve(7);
    await vi.advanceTimersByTimeAsync(0);
  });

  expect(getItems()).toHaveLength(1);
  expect(screen.getByRole("status").getAttribute("aria-busy")).toBeNull();
  expect(screen.getByRole("status").textContent).toContain("Order 7 saved");

  await act(async () => {
    await vi.advanceTimersByTimeAsync(1100);
  });

  expect(document.body.textContent).not.toContain("Order 7 saved");
});

test("it should open the result of a promise closed while loading", async () => {
  let api!: ReturnType<typeof useSnackbarAction>;
  let reject!: (reason: Error) => void;

  const task = new Promise<number>((_done, fail) => {
    reject = fail;
  });

  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          api = snackbar;
          snackbar
            .promise(task, {
              loading: { title: "Saving", transition: "none" },
              error: (reason) => ({
                transition: "none",
                title: (reason as Error).message,
              }),
            })
            .catch(() => {});
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(getItems()).toHaveLength(1);
  });

  act(() => {
    api.closeAll();
  });

  await waitFor(() => {
    expect(getItems()).toHaveLength(0);
  });

  await act(async () => {
    reject(new Error("Offline"));
    await Promise.resolve();
  });

  await waitFor(() => {
    expect(screen.getByRole("alert").textContent).toContain("Offline");
  });
});

test("it should reuse the snackbar of a stable id and restart its timer", async () => {
  vi.useFakeTimers();

  let api!: ReturnType<typeof useSnackbarAction>;
  const ids: string[] = [];

  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          api = snackbar;
          ids.push(
            snackbar.open({
              id: "offline",
              duration: 1000,
              transition: "none",
              title: "You are offline",
            }),
          );
        }}
      />
    </BridgeSnackbarHost>,
  );

  await act(async () => {
    await vi.advanceTimersByTimeAsync(800);
  });

  act(() => {
    ids.push(
      api.open({
        id: "offline",
        duration: 1000,
        transition: "none",
        title: "Still offline",
      }),
    );
  });

  await act(async () => {
    await vi.advanceTimersByTimeAsync(800);
  });

  expect(getItems()).toHaveLength(1);
  expect(ids).toEqual(["offline", "offline"]);
  expect(document.body.textContent).toContain("Still offline");

  await act(async () => {
    await vi.advanceTimersByTimeAsync(300);
  });

  expect(document.body.textContent).not.toContain("Still offline");
});

test("it should not stay expanded after a tap enters the stack", async () => {
  render(
    <BridgeSnackbarHost>
      <RunOnMount onMount={openThree} />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(getItems()).toHaveLength(3);
  });

  fireEvent.pointerEnter(getStack(), { pointerType: "touch" });
  fireEvent.pointerDown(getStack(), { pointerType: "touch" });
  fireEvent.mouseEnter(getStack());

  expect(getStack().dataset.expanded).toBe("true");

  fireEvent.pointerDown(document.body, { pointerType: "touch" });

  expect(getStack().dataset.expanded).toBe("false");
});

test("it should show a snackbar swiped away and opened again by its onClose", async () => {
  render(
    <BridgeSnackbarHost>
      <RunOnMount
        onMount={(snackbar) => {
          snackbar.open({
            id: "sync",
            duration: false,
            title: "Syncing",
            onClose: () => {
              snackbar.open({
                id: "sync",
                duration: false,
                title: "Still syncing",
              });
            },
          });
        }}
      />
    </BridgeSnackbarHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Syncing");
  });

  const panel = document.querySelector<HTMLElement>(
    '[data-snackbar-part="panel"]',
  )!;

  fireEvent.touchStart(panel, { touches: [{ clientX: 0, clientY: 0 }] });
  fireEvent.touchMove(panel, { touches: [{ clientY: 0, clientX: -120 }] });
  fireEvent.touchEnd(panel, { touches: [] });

  await waitFor(() => {
    expect(document.body.textContent).toContain("Still syncing");
  });

  expect(panel.isConnected).toBe(true);
  expect(panel.style.opacity).toBe("");
  expect(panel.style.transform).toBe("");
});
