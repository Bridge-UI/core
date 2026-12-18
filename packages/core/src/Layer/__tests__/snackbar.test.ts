// ** External Imports
import { describe, expect, test } from "vitest";

// ** Local Imports
import {
  getSnackbarLiveRegion,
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
