// ** External Imports
import { describe, expect, test } from "vitest";

// ** Local Imports
import {
  getSnackbarLiveRegion,
  getSnackbarStackLayout,
  getSnackbarTransitionClass,
  groupSnackbarsByPosition,
  hasSnackbarTransition,
  resolveEffectiveSnackbarTransition,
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
