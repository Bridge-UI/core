// ** External Imports
import { expect, test, vi } from "vitest";

// ** Local Imports
import {
  closeAllLayers,
  closeLayer,
  closeTopLayer,
  createOpenLayerEntry,
  dismissLayers,
  getLayerCount,
  getLayerIdsOverMax,
  getVisibleLayerIds,
  hideLayer,
  isLayerMounted,
  removeLayer,
  syncLayerShow,
  trimLayersToMax,
  updateLayer,
  updateLayerMerged,
} from "@/Layer/registry";
import type { LayerEntriesStore, LayerRegistryEntry } from "@/Layer/types";

type TestEntry = LayerRegistryEntry & { label: string };

function createEntry(id: string, label: string, show = true): TestEntry {
  return { id, show, label };
}

test("it should create a visible entry", () => {
  const entry = createOpenLayerEntry<TestEntry>("a", { label: "A" });

  expect(entry).toEqual({ id: "a", show: true, label: "A" });
});

test("it should invoke onClose before hiding", () => {
  const onClose = vi.fn();
  const entries: TestEntry[] = [{ id: "a", onClose, show: true, label: "A" }];

  const next = closeLayer(entries, "a");

  expect(next[0]?.show).toBe(false);
  expect(onClose).toHaveBeenCalledOnce();
});

test("it should close only the topmost visible entry", () => {
  const outerClose = vi.fn();
  const innerClose = vi.fn();

  const entries: TestEntry[] = [
    { show: true, id: "outer", label: "outer", onClose: outerClose },
    { show: true, id: "inner", label: "inner", onClose: innerClose },
  ];

  const next = closeTopLayer(entries);

  expect(innerClose).toHaveBeenCalledOnce();
  expect(outerClose).not.toHaveBeenCalled();
  expect(next.find((entry) => entry.id === "outer")?.show).toBe(true);
  expect(next.find((entry) => entry.id === "inner")?.show).toBe(false);
});

test("it should stay true while animating out", () => {
  const entries: TestEntry[] = [createEntry("a", "A", false)];

  expect(getLayerCount(entries)).toBe(1);
  expect(isLayerMounted(entries, "a")).toBe(true);
});

test("it should patch an existing entry", () => {
  const entries: TestEntry[] = [createEntry("a", "before")];

  const next = updateLayer(entries, "a", {
    label: "after",
  });

  expect(next[0]?.label).toBe("after");
});

test("it should be idempotent", () => {
  const entries: TestEntry[] = [createEntry("a", "A", false)];

  expect(hideLayer(entries, "a")).toBe(entries);
});

test("it should drop the entry", () => {
  const entries: TestEntry[] = [createEntry("a", "A")];

  expect(removeLayer(entries, "a")).toEqual([]);
});

test("it should toggle show without redundant updates", () => {
  const entries: TestEntry[] = [createEntry("a", "A", true)];

  expect(syncLayerShow(entries, "a", true)).toBe(entries);
  expect(syncLayerShow(entries, "a", true)[0]?.show).toBe(true);
  expect(syncLayerShow(entries, "a", false)[0]?.show).toBe(false);
});

test("it should dismiss every visible entry", () => {
  const firstClose = vi.fn();
  const secondClose = vi.fn();

  const entries: TestEntry[] = [
    { id: "a", show: true, label: "A", onClose: firstClose },
    { id: "b", show: true, label: "B", onClose: secondClose },
    { id: "c", label: "C", show: false },
  ];

  const next = closeAllLayers(entries);

  expect(firstClose).toHaveBeenCalledOnce();
  expect(secondClose).toHaveBeenCalledOnce();
  expect(next.every((entry) => !entry.show)).toBe(true);
});

test("it should close oldest visible entries first", () => {
  const firstClose = vi.fn();
  const secondClose = vi.fn();

  const entries: TestEntry[] = [
    { id: "a", show: true, label: "A", onClose: firstClose },
    { id: "b", show: true, label: "B", onClose: secondClose },
    { id: "c", label: "C", show: false },
  ];

  const next = trimLayersToMax(entries, 2);

  expect(firstClose).toHaveBeenCalledOnce();
  expect(secondClose).not.toHaveBeenCalled();
  expect(next.find((entry) => entry.id === "b")?.show).toBe(true);
  expect(next.find((entry) => entry.id === "a")?.show).toBe(false);
});

test("it should shallow-merge configured keys", () => {
  type NestedEntry = LayerRegistryEntry & {
    modal?: { size?: string; title?: string };
    props: { description?: string; title: string };
  };

  const entries: NestedEntry[] = [
    {
      id: "a",
      show: true,
      modal: { size: "md", title: "Modal" },
      props: { title: "Before", description: "Keep" },
    },
  ];

  const next = updateLayerMerged(
    entries,
    "a",
    {
      modal: { size: "lg" },
      props: { title: "After" },
    },
    ["props", "modal"],
  );

  expect(next[0]?.props).toEqual({
    title: "After",
    description: "Keep",
  });
  expect(next[0]?.modal).toEqual({
    size: "lg",
    title: "Modal",
  });
});

function createStore(entries: TestEntry[]): LayerEntriesStore<TestEntry> {
  let current = entries;

  return {
    get: () => current,
    set: (next) => {
      current = next;
    },
  };
}

test("it should dismiss only the visible entries among the ids", () => {
  const onClose = vi.fn();
  const onCloseHidden = vi.fn();
  const store = createStore([
    { id: "a", onClose, show: true, label: "A" },
    { id: "b", label: "B", show: false, onClose: onCloseHidden },
    { id: "c", show: true, label: "C" },
  ]);

  dismissLayers(store, ["a", "b", "missing"]);

  expect(onClose).toHaveBeenCalledOnce();
  expect(onCloseHidden).not.toHaveBeenCalled();
  expect(getVisibleLayerIds(store.get())).toEqual(["c"]);
});

test("it should keep the changes made by onClose while dismissing", () => {
  const store = createStore([
    {
      id: "a",
      show: true,
      label: "A",
      onClose: () => {
        dismissLayers(store, ["a", "b"]);
        store.set([...store.get(), createEntry("c", "C")]);
      },
    },
    createEntry("b", "B"),
  ]);

  dismissLayers(store, ["a"]);

  expect(getVisibleLayerIds(store.get())).toEqual(["c"]);
});

test("it should return the oldest visible ids that exceed the limit", () => {
  const entries = [
    createEntry("a", "A"),
    createEntry("b", "B", false),
    createEntry("c", "C"),
    createEntry("d", "D"),
  ];

  expect(getLayerIdsOverMax(entries)).toEqual([]);
  expect(getLayerIdsOverMax(entries, 0)).toEqual([]);
  expect(getLayerIdsOverMax(entries, 4)).toEqual([]);
  expect(getLayerIdsOverMax(entries, 2)).toEqual(["a", "c"]);
});
