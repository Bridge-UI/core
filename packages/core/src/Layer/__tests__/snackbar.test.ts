// ** External Imports
import { describe, expect, test, vi } from "vitest";

// ** Local Imports
import {
  createSnackbarShortcuts,
  getSnackbarLiveRegion,
  getSnackbarStackLayout,
  getSnackbarTransitionClass,
  groupSnackbarsByPosition,
  hasSnackbarTransition,
  reopenSnackbar,
  resolveEffectiveSnackbarTransition,
  resolveSnackbarPromiseState,
} from "@/Layer/snackbar";

describe("getSnackbarTransitionClass", () => {
  test("it should return a transition class for slide", () => {
    expect(getSnackbarTransitionClass("slide")).toBeTruthy();
  });
});

describe("hasSnackbarTransition", () => {
  test("it should return false for none", () => {
    expect(hasSnackbarTransition("none")).toBe(false);
  });

  test("it should return true for slide", () => {
    expect(hasSnackbarTransition("slide")).toBe(true);
  });
});

describe("resolveEffectiveSnackbarTransition", () => {
  test("it should return none when transition is none", () => {
    expect(resolveEffectiveSnackbarTransition("none")).toBe("none");
  });
});

describe("getSnackbarLiveRegion", () => {
  test("it should interrupt the screen reader only for errors", () => {
    expect(getSnackbarLiveRegion("error")).toEqual({
      role: "alert",
      "aria-live": "assertive",
    });
    expect(getSnackbarLiveRegion("success")).toEqual({
      role: "status",
      "aria-live": "polite",
    });
  });
});

describe("groupSnackbarsByPosition", () => {
  test("it should keep the default group even without entries", () => {
    expect(groupSnackbarsByPosition([], "bottom-center")).toEqual([
      { entries: [], position: "bottom-center" },
    ]);
  });

  test("it should split the entries by position in their order", () => {
    const a = { id: "a", props: { position: "top-end" as const } };
    const b = { id: "b", props: {} };
    const c = { id: "c", props: { position: "top-end" as const } };

    expect(
      groupSnackbarsByPosition<
        "top-end" | "bottom-center",
        typeof a | typeof b
      >([a, b, c], "bottom-center"),
    ).toEqual([
      { entries: [b], position: "bottom-center" },
      { entries: [a, c], position: "top-end" },
    ]);
  });
});

describe("getSnackbarStackLayout", () => {
  const entries = [
    { id: "a", height: 80, show: true },
    { id: "b", height: 60, show: true },
    { id: "c", height: 40, show: true },
    { id: "d", height: 50, show: true },
  ];

  test("it should show the edges of two snackbars behind the newest", () => {
    const layout = getSnackbarStackLayout(entries, {
      expanded: false,
      position: "bottom-end",
    });

    expect(layout.height).toBe(70);
    expect(layout.items.d?.front).toBe(true);
    expect(layout.items.c?.panelHeight).toBe(50);
    expect(layout.items.a?.style.opacity).toBe(0);
    expect(layout.items.d?.panelHeight).toBeUndefined();
    expect(layout.items.b?.style.transform).toBe(
      "translateY(-20px) scale(0.9)",
    );
    expect(layout.items.c?.style.transform).toBe(
      "translateY(-10px) scale(0.95)",
    );
  });

  test("it should line the snackbars up with a gap when expanded", () => {
    const layout = getSnackbarStackLayout(entries, {
      expanded: true,
      position: "top-center",
    });

    expect(layout.height).toBe(254);
    expect(layout.items.a?.style.opacity).toBe(1);
    expect(layout.items.c?.panelHeight).toBeUndefined();
    expect(layout.items.d?.style.transformOrigin).toBe("bottom center");
    expect(layout.items.a?.style.transform).toBe("translateY(174px) scale(1)");
  });

  test("it should leave a closing snackbar where the next one moves to", () => {
    const layout = getSnackbarStackLayout(
      [
        { id: "a", height: 80, show: true },
        { id: "b", height: 60, show: false },
      ],
      { expanded: true, position: "bottom-center" },
    );

    expect(layout.height).toBe(80);
    expect(layout.items.a?.front).toBe(true);
    expect(layout.items.b?.front).toBe(false);
    expect(layout.items.b?.style.zIndex).toBeGreaterThan(
      layout.items.a!.style.zIndex,
    );
  });

  test("it should have no height without visible snackbars", () => {
    expect(
      getSnackbarStackLayout([], { expanded: false, position: "top-end" })
        .height,
    ).toBe(0);
  });
});

describe("resolveSnackbarPromiseState", () => {
  test("it should turn a title, options or a function into options", () => {
    const fromFunction = resolveSnackbarPromiseState(
      (value: number) => `Order ${value}`,
      7,
    );

    expect(fromFunction).toEqual({ title: "Order 7" });
    expect(resolveSnackbarPromiseState(undefined, 1)).toBeUndefined();
    expect(resolveSnackbarPromiseState("Saved", 1)).toEqual({ title: "Saved" });
    expect(resolveSnackbarPromiseState({ title: "Saved" }, 1)).toEqual({
      title: "Saved",
    });
  });
});

describe("reopenSnackbar", () => {
  test("it should replace the entry in place and bump its revision", () => {
    const entries = [
      { id: "a", show: false, title: "Old" },
      { id: "b", show: true, title: "Other" },
    ];

    expect(
      reopenSnackbar(entries, { id: "a", show: true, title: "New" }),
    ).toEqual([
      { id: "a", show: true, revision: 1, title: "New" },
      { id: "b", show: true, title: "Other" },
    ]);
  });

  test("it should add the entry when no entry has its id", () => {
    expect(reopenSnackbar([], { id: "a" })).toEqual([{ id: "a" }]);
  });
});

describe("createSnackbarShortcuts", () => {
  function setup() {
    const open = vi.fn((options: { id?: string }) => options.id ?? "new");
    const close = vi.fn();

    return { open, close, shortcuts: createSnackbarShortcuts(open, close) };
  }

  test("it should set the color and the title", () => {
    const { open, shortcuts } = setup();

    shortcuts.error("Failed", { duration: false });

    expect(open).toHaveBeenCalledWith({
      color: "error",
      title: "Failed",
      duration: false,
    });
  });

  test("it should follow a promise that resolves", async () => {
    const { open, shortcuts } = setup();

    const result = await shortcuts.promise(Promise.resolve(3), {
      loading: "Saving",
      success: (value) => `Saved ${value}`,
    });

    expect(result).toBe(3);
    expect(open).toHaveBeenNthCalledWith(1, {
      loading: true,
      title: "Saving",
      duration: false,
    });
    expect(open).toHaveBeenNthCalledWith(2, {
      id: "new",
      loading: false,
      title: "Saved 3",
      color: "success",
    });
  });

  test("it should keep the position of the loading state in the result", async () => {
    const { open, shortcuts } = setup();

    await shortcuts.promise(Promise.resolve(), {
      success: "Saved",
      loading: { title: "Saving", position: "top-center" },
    });

    expect(open).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "Saved", position: "top-center" }),
    );
  });

  test("it should let the result set its own position", async () => {
    const { open, shortcuts } = setup();

    await shortcuts.promise(Promise.resolve(), {
      loading: { title: "Saving", position: "top-center" },
      success: { title: "Saved", position: "bottom-center" },
    });

    expect(open).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "Saved", position: "bottom-center" }),
    );
  });

  test("it should follow a promise that rejects and keep the rejection", async () => {
    const { open, shortcuts } = setup();

    const task = Promise.reject(new Error("Offline"));

    await expect(
      shortcuts.promise(task, {
        loading: "Saving",
        error: (reason) => ({ title: (reason as Error).message }),
      }),
    ).rejects.toThrow("Offline");
    await Promise.resolve();

    expect(open).toHaveBeenLastCalledWith({
      id: "new",
      color: "error",
      loading: false,
      title: "Offline",
    });
  });

  test("it should close the snackbar when the state is missing", async () => {
    const { close, shortcuts } = setup();

    await shortcuts.promise(Promise.resolve(1), { loading: "Saving" });

    expect(close).toHaveBeenCalledWith("new");
  });

  test("it should close the snackbar and report a state that throws", async () => {
    const report = vi.fn();
    const error = new Error("no user");
    const { open, close, shortcuts } = setup();

    vi.stubGlobal("reportError", report);

    await shortcuts.promise(Promise.resolve(1), {
      loading: "Saving",
      success: () => {
        throw error;
      },
    });

    expect(open).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledWith("new");
    expect(report).toHaveBeenCalledWith(error);

    vi.unstubAllGlobals();
  });
});
