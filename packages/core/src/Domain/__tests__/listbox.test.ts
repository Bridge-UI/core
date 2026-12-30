// @vitest-environment happy-dom

// ** External Imports
import { afterEach, describe, expect, test } from "vitest";

// ** Local Imports
import {
  findFirstEnabledOptionIndex,
  findLastEnabledOptionIndex,
  findSelectedListboxOptionIndex,
  getListboxActiveDescendantId,
  getListboxOptionId,
  mapListboxOptionIndexes,
  moveListboxHighlight,
  scrollListboxOptionIntoView,
} from "@/Domain/listbox";
import type { ListboxOption } from "@/Domain/select";

const options: ListboxOption[] = [
  { value: "a", label: "A", disabled: true },
  { value: "b", label: "B" },
  { value: "c", label: "C" },
  { value: "d", label: "D", disabled: true },
];

describe("findFirstEnabledOptionIndex / findLastEnabledOptionIndex", () => {
  test("it should skip disabled options", () => {
    expect(findFirstEnabledOptionIndex(options)).toBe(1);
    expect(findLastEnabledOptionIndex(options)).toBe(2);
  });

  test("it should return -1 when nothing is enabled", () => {
    const disabled = [{ value: "a", label: "A", disabled: true }];

    expect(findFirstEnabledOptionIndex(disabled)).toBe(-1);
    expect(findLastEnabledOptionIndex(disabled)).toBe(-1);
  });
});

describe("moveListboxHighlight", () => {
  test("it should start at the edges without a highlight", () => {
    expect(moveListboxHighlight(options, -1, 1)).toBe(1);
    expect(moveListboxHighlight(options, -1, -1)).toBe(2);
  });

  test("it should wrap and skip disabled options", () => {
    expect(moveListboxHighlight(options, 2, 1)).toBe(1);
    expect(moveListboxHighlight(options, 1, -1)).toBe(2);
  });

  test("it should return -1 for empty options", () => {
    expect(moveListboxHighlight([], 0, 1)).toBe(-1);
  });
});

describe("findSelectedListboxOptionIndex", () => {
  test("it should find the first enabled selected option", () => {
    expect(
      findSelectedListboxOptionIndex(options, (value) =>
        ["a", "c"].includes(String(value)),
      ),
    ).toBe(2);
  });

  test("it should return -1 without a predicate", () => {
    expect(findSelectedListboxOptionIndex(options)).toBe(-1);
  });
});

describe("mapListboxOptionIndexes", () => {
  test("it should index the options by value", () => {
    const indexes = mapListboxOptionIndexes([
      { value: 1, label: "One" },
      { value: "b", label: "B" },
    ]);

    expect(indexes.get("1")).toBe(0);
    expect(indexes.get("b")).toBe(1);
    expect(indexes.get("c")).toBeUndefined();
  });

  test("it should keep the first index when values repeat", () => {
    const indexes = mapListboxOptionIndexes([
      { value: "a", label: "A" },
      { value: "a", label: "A again" },
    ]);

    expect(indexes.get("a")).toBe(0);
  });
});

describe("getListboxOptionId / getListboxActiveDescendantId", () => {
  test("it should build option ids", () => {
    expect(getListboxOptionId("list", 2)).toBe("list-option-2");
    expect(getListboxActiveDescendantId("list", 2)).toBe("list-option-2");
  });

  test("it should return undefined without a highlight", () => {
    expect(getListboxActiveDescendantId("list", -1)).toBeUndefined();
  });
});

/**
 * Mounts a 100px listbox with 20px rows and fakes the layout, which happy-dom
 * does not compute. `scale` shrinks the rects like an opening Modal.
 */
function mountListbox({ scale = 1, scrollTop = 0, sticky = false } = {}) {
  const page = document.createElement("div");
  const area = document.createElement("div");
  const overlay = document.createElement("div");

  page.style.overflowY = "auto";
  area.style.overflowY = "auto";
  overlay.setAttribute("role", "menu");

  for (const [element, scrollHeight] of [
    [area, 220],
    [page, 1000],
  ] as const) {
    Object.defineProperty(element, "clientHeight", { value: 100 });
    Object.defineProperty(element, "offsetHeight", { value: 100 });
    Object.defineProperty(element, "scrollHeight", { value: scrollHeight });
  }

  area.getBoundingClientRect = () => new DOMRect(0, 0, 100, 100 * scale);

  for (let index = 0; index < 11; index += 1) {
    const row = document.createElement("div");

    if (index === 0) {
      row.style.position = sticky ? "sticky" : "static";
    } else {
      row.innerHTML = `<div role="option" id="list-option-${index - 1}"></div>`;
    }

    const target = row.firstElementChild ?? row;

    target.getBoundingClientRect = () => {
      return new DOMRect(
        0,
        (index * 20 - area.scrollTop) * scale,
        100,
        20 * scale,
      );
    };

    area.append(row);
  }

  overlay.append(area);
  page.append(overlay);
  document.body.append(page);

  area.scrollTop = scrollTop;

  return { area, page };
}

describe("scrollListboxOptionIntoView", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  test("it should scroll down just enough to show the option", () => {
    const { area } = mountListbox();

    scrollListboxOptionIntoView("list-option-6");

    expect(area.scrollTop).toBe(60);
  });

  test("it should scroll up just enough to show the option", () => {
    const { area } = mountListbox({ scrollTop: 100 });

    scrollListboxOptionIntoView("list-option-1");

    expect(area.scrollTop).toBe(40);
  });

  test("it should keep the scroll when the option is visible", () => {
    const { area } = mountListbox({ scrollTop: 40 });

    scrollListboxOptionIntoView("list-option-3");

    expect(area.scrollTop).toBe(40);
  });

  test("it should show the option below the sticky title of the section", () => {
    const { area } = mountListbox({ sticky: true, scrollTop: 100 });

    scrollListboxOptionIntoView("list-option-1");

    expect(area.scrollTop).toBe(20);
  });

  test("it should scroll the same distance while the overlay is scaled", () => {
    const { area } = mountListbox({ scale: 0.5 });

    scrollListboxOptionIntoView("list-option-6");

    expect(area.scrollTop).toBe(60);
  });

  test("it should not scroll the page behind the overlay", () => {
    const { area, page } = mountListbox();

    area.style.overflowY = "visible";
    scrollListboxOptionIntoView("list-option-9");

    expect(area.scrollTop).toBe(0);
    expect(page.scrollTop).toBe(0);
  });

  test("it should do nothing when the option does not exist", () => {
    expect(() => scrollListboxOptionIntoView("missing")).not.toThrow();
  });
});
