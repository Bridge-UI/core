// @vitest-environment happy-dom

// ** External Imports
import { describe, expect, test, vi } from "vitest";

// ** Local Imports
import type { SelectOption } from "@/Domain/select";
import {
  DEFAULT_SELECT_ASYNC_DEBOUNCE,
  DEFAULT_SELECT_ASYNC_LIMIT,
  commitFreeSoloValue,
  createSelectAsyncSearch,
  filterListboxEntries,
  flattenListboxOptions,
  handleSelectTriggerKeyDown,
  isListboxOptionGroup,
  listboxOptionFromComposedItem,
  mapListboxEntriesToRows,
  mergeListboxOptionsByValue,
  mergeSelectAsyncOptions,
  normalizeListboxEntries,
  normalizeSelectOption,
  normalizeSelectOptions,
  resolveSelectAsyncDebounce,
  resolveSelectAsyncLimit,
  resolveSelectAsyncOptions,
  selectValuesEqual,
  upsertListboxOption,
} from "@/Domain/select";

const keys = {
  optionValue: "id",
  optionLabel: "name",
  optionDescription: "email",
} as const;

const option = (value: number, label = `User ${value}`): SelectOption => ({
  value,
  label,
});

describe("normalizeSelectOption", () => {
  test("it should normalize primitive values", () => {
    expect(normalizeSelectOption("apple", keys)).toEqual({
      label: "apple",
      value: "apple",
    });
  });

  test("it should normalize label/value objects", () => {
    expect(
      normalizeSelectOption(
        { value: 1, label: "Jane", description: "jane@example.com" },
        keys,
      ),
    ).toEqual({
      value: 1,
      label: "Jane",
      disabled: false,
      description: "jane@example.com",
      raw: { value: 1, label: "Jane", description: "jane@example.com" },
    });
  });

  test("it should normalize arbitrary objects using option keys", () => {
    expect(
      normalizeSelectOption(
        { id: 2, name: "John", email: "john@example.com" },
        keys,
      ),
    ).toEqual({
      value: 2,
      label: "John",
      disabled: false,
      description: "john@example.com",
      raw: { id: 2, name: "John", email: "john@example.com" },
    });
  });
});

describe("normalizeSelectOptions", () => {
  test("it should return an empty array for empty input", () => {
    expect(normalizeSelectOptions(undefined, keys)).toEqual([]);
  });

  test("it should flatten section groups into options", () => {
    expect(
      normalizeSelectOptions(
        [
          {
            sticky: true,
            title: "Fruits",
            options: [
              { label: "Apple", value: "apple" },
              { label: "Banana", value: "banana" },
            ],
          },
          { label: "Other", value: "other" },
        ],
        keys,
      ),
    ).toEqual([
      {
        label: "Apple",
        value: "apple",
        disabled: false,
        description: undefined,
        raw: { label: "Apple", value: "apple" },
      },
      {
        label: "Banana",
        value: "banana",
        disabled: false,
        description: undefined,
        raw: { label: "Banana", value: "banana" },
      },
      {
        label: "Other",
        value: "other",
        disabled: false,
        description: undefined,
        raw: { label: "Other", value: "other" },
      },
    ]);
  });
});

describe("isListboxOptionGroup", () => {
  test("it should detect section groups", () => {
    expect(
      isListboxOptionGroup({
        title: "Fruits",
        options: [{ label: "A", value: "a" }],
      }),
    ).toBe(true);
    expect(isListboxOptionGroup({ label: "Apple", value: "apple" })).toBe(
      false,
    );
  });
});

describe("normalizeListboxEntries", () => {
  test("it should preserve sections and standalone options", () => {
    expect(
      normalizeListboxEntries(
        [
          {
            sticky: true,
            title: "Fruits",
            options: [{ label: "Apple", value: "apple" }],
          },
          { label: "Other", value: "other" },
        ],
        keys,
      ),
    ).toEqual([
      {
        sticky: true,
        type: "section",
        title: "Fruits",
        options: [
          {
            label: "Apple",
            value: "apple",
            disabled: false,
            description: undefined,
            raw: { label: "Apple", value: "apple" },
          },
        ],
      },
      {
        type: "option",
        option: {
          label: "Other",
          value: "other",
          disabled: false,
          description: undefined,
          raw: { label: "Other", value: "other" },
        },
      },
    ]);
  });
});

describe("filterListboxEntries", () => {
  test("it should drop empty sections after filtering", () => {
    const entries = normalizeListboxEntries(
      [
        {
          title: "Fruits",
          options: [
            { label: "Apple", value: "apple" },
            { label: "Carrot", value: "carrot" },
          ],
        },
        { label: "Other", value: "other" },
      ],
      keys,
    );

    expect(
      filterListboxEntries(entries, (option) =>
        option.label.toLowerCase().includes("app"),
      ),
    ).toEqual([
      {
        sticky: false,
        type: "section",
        title: "Fruits",
        options: [
          {
            label: "Apple",
            value: "apple",
            disabled: false,
            description: undefined,
            raw: { label: "Apple", value: "apple" },
          },
        ],
      },
    ]);
  });
});

describe("flattenListboxOptions", () => {
  test("it should flatten section options in order", () => {
    const entries = normalizeListboxEntries(
      [
        {
          title: "Fruits",
          options: [{ label: "Apple", value: "apple" }],
        },
        { label: "Other", value: "other" },
      ],
      keys,
    );

    expect(
      flattenListboxOptions(entries).map((option) => option.value),
    ).toEqual(["apple", "other"]);
  });
});

describe("mapListboxEntriesToRows", () => {
  test("it should give every row its own key when values repeat", () => {
    const entries = normalizeListboxEntries(
      [
        { title: "Recent", options: [{ label: "Apple", value: "apple" }] },
        { title: "All", options: [{ label: "Apple", value: "apple" }] },
        { label: "Apple", value: "apple" },
        { label: "Other", value: "apple-repeated-1" },
      ],
      keys,
    );

    const rowKeys = mapListboxEntriesToRows(entries, () => false).map((row) => {
      return row.key;
    });

    expect(rowKeys).toContain("apple");
    expect(new Set(rowKeys).size).toBe(rowKeys.length);
  });

  test("it should keep the keys short when many values repeat", () => {
    const options = Array.from({ length: 1000 }, (_, index) => {
      return { value: "same", label: `Option ${index}` };
    });
    const rows = mapListboxEntriesToRows(
      normalizeListboxEntries(options, keys),
    );

    expect(new Set(rows.map((row) => row.key)).size).toBe(1000);
    expect(rows.at(-1)!.key).toBe("same-repeated-999");
  });

  test("it should map sections and options with flat indices", () => {
    const entries = normalizeListboxEntries(
      [
        {
          sticky: true,
          title: "Fruits",
          options: [
            { label: "Apple", value: "apple" },
            { label: "Banana", value: "banana" },
          ],
        },
        { label: "Other", value: "other" },
      ],
      keys,
    );

    expect(
      mapListboxEntriesToRows(entries, (value) => value === "banana"),
    ).toEqual([
      {
        sticky: true,
        kind: "section",
        title: "Fruits",
        key: "section-0-Fruits",
      },
      {
        index: 0,
        key: "apple",
        kind: "option",
        selected: false,
        option: expect.objectContaining({ value: "apple" }),
      },
      {
        index: 1,
        key: "banana",
        kind: "option",
        selected: true,
        option: expect.objectContaining({ value: "banana" }),
      },
      {
        index: 2,
        key: "other",
        kind: "option",
        selected: false,
        option: expect.objectContaining({ value: "other" }),
      },
    ]);
  });
});

describe("selectValuesEqual", () => {
  test("it should compare values as strings", () => {
    expect(selectValuesEqual(1, 2)).toBe(false);
    expect(selectValuesEqual(1, "1")).toBe(true);
  });
});

describe("resolveSelectAsyncLimit", () => {
  test("it should default to the shared async results limit", () => {
    expect(
      resolveSelectAsyncLimit({
        search: async () => [],
      }),
    ).toBe(DEFAULT_SELECT_ASYNC_LIMIT);
  });

  test("it should use asyncData.limit when provided", () => {
    expect(
      resolveSelectAsyncLimit({
        limit: 5,
        search: async () => [],
      }),
    ).toBe(5);
  });
});

describe("resolveSelectAsyncDebounce", () => {
  test("it should default to the shared async debounce delay", () => {
    expect(
      resolveSelectAsyncDebounce({
        search: async () => [],
      }),
    ).toBe(DEFAULT_SELECT_ASYNC_DEBOUNCE);
  });

  test("it should use asyncData.debounce when provided", () => {
    expect(
      resolveSelectAsyncDebounce({
        debounce: 300,
        search: async () => [],
      }),
    ).toBe(300);
  });
});

describe("createSelectAsyncSearch", () => {
  test("it should debounce search calls while typing", () => {
    vi.useFakeTimers();

    const fetch = vi.fn();
    const search = createSelectAsyncSearch(fetch, 500);

    search.searchDebounced("a");
    search.searchDebounced("ab");
    search.searchDebounced("abc");

    expect(fetch).not.toHaveBeenCalled();

    vi.advanceTimersByTime(500);

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith("abc");

    vi.useRealTimers();
  });

  test("it should fetch immediately with searchImmediate", () => {
    const fetch = vi.fn();
    const search = createSelectAsyncSearch(fetch, 500);

    search.searchImmediate("");

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith("");
  });

  test("it should cancel a pending debounced search", () => {
    vi.useFakeTimers();

    const fetch = vi.fn();
    const search = createSelectAsyncSearch(fetch, 500);

    search.searchDebounced("abc");
    search.cancel();

    vi.advanceTimersByTime(500);

    expect(fetch).not.toHaveBeenCalled();

    vi.useRealTimers();
  });
});

describe("resolveSelectAsyncOptions", () => {
  test("it should respect asyncData.limit", async () => {
    const search = Array.from({ length: 10 }, (_, index) => option(index + 10));

    const result = await resolveSelectAsyncOptions(
      {
        limit: 3,
        search: async () => search,
      },
      "",
      [],
      (items) => normalizeSelectOptions(items, keys),
    );

    expect(result.options).toHaveLength(3);
    expect(result.options.map((item) => item.value)).toEqual([10, 11, 12]);
  });
});

describe("mergeSelectAsyncOptions", () => {
  test("it should place selected options before search results", () => {
    const merged = mergeSelectAsyncOptions(
      [option(1), option(2)],
      [option(3), option(4)],
    );

    expect(merged.map((item) => item.value)).toEqual([1, 2, 3, 4]);
  });

  test("it should dedupe options by value", () => {
    const merged = mergeSelectAsyncOptions(
      [option(1, "Selected A")],
      [option(1, "Search A"), option(2)],
    );

    expect(merged).toHaveLength(2);
    expect(merged[1]?.value).toBe(2);
    expect(merged[0]?.label).toBe("Selected A");
  });

  test("it should respect the results limit", () => {
    const search = Array.from({ length: 25 }, (_, index) => option(index + 10));

    const merged = mergeSelectAsyncOptions([option(1), option(2)], search, 5);

    expect(merged).toHaveLength(5);
    expect(merged.map((item) => item.value)).toEqual([1, 2, 10, 11, 12]);
  });

  test("it should default to the shared async results limit", () => {
    const search = Array.from(
      { length: DEFAULT_SELECT_ASYNC_LIMIT + 5 },
      (_, index) => option(index + 10),
    );

    const merged = mergeSelectAsyncOptions([], search);

    expect(merged).toHaveLength(DEFAULT_SELECT_ASYNC_LIMIT);
  });
});

describe("commitFreeSoloValue", () => {
  test("it should return null for an empty query", () => {
    expect(commitFreeSoloValue("   ", [], false)).toBeNull();
    expect(commitFreeSoloValue("", ["a"], true)).toBeNull();
  });

  test("it should commit a single free-solo value", () => {
    expect(commitFreeSoloValue("apple", [], false)).toBe("apple");
  });

  test("it should return null when the single value is unchanged", () => {
    expect(commitFreeSoloValue("apple", ["apple"], false)).toBeNull();
  });

  test("it should append a free-solo value in multiple mode", () => {
    expect(commitFreeSoloValue("banana", ["apple"], true)).toEqual([
      "apple",
      "banana",
    ]);
  });

  test("it should skip duplicates in multiple mode", () => {
    expect(commitFreeSoloValue("apple", ["apple"], true)).toBeNull();
  });
});

describe("listboxOptionFromComposedItem", () => {
  test("it should use primary as the label when it is a string", () => {
    expect(
      listboxOptionFromComposedItem({
        value: "low",
        primary: "Low",
      }),
    ).toEqual({
      value: "low",
      label: "Low",
      disabled: false,
      description: undefined,
    });
  });

  test("it should fall back to the value when primary is not a string", () => {
    expect(listboxOptionFromComposedItem({ value: "low" })).toEqual({
      value: "low",
      label: "low",
      disabled: false,
      description: undefined,
    });
  });

  test("it should return null when value is missing", () => {
    expect(listboxOptionFromComposedItem({ primary: "Low" })).toBeNull();
  });
});

describe("mergeListboxOptionsByValue", () => {
  test("it should let later lists overwrite labels for the same value", () => {
    expect(
      mergeListboxOptionsByValue(
        [{ value: "low", label: "low" }],
        [{ value: "low", label: "Low" }],
      ),
    ).toEqual([{ value: "low", label: "Low" }]);
  });
});

describe("upsertListboxOption", () => {
  test("it should append a new option", () => {
    expect(
      upsertListboxOption([{ value: "low", label: "Low" }], {
        value: "high",
        label: "High",
      }),
    ).toEqual([
      { value: "low", label: "Low" },
      { value: "high", label: "High" },
    ]);
  });

  test("it should replace the label for an existing value", () => {
    expect(
      upsertListboxOption([{ value: "low", label: "low" }], {
        value: "low",
        label: "Low",
      }),
    ).toEqual([{ value: "low", label: "Low" }]);
  });
});

describe("handleSelectTriggerKeyDown", () => {
  const createHandlers = () => ({
    open: vi.fn(),
    tabOut: vi.fn(),
    dismiss: vi.fn(),
    highlightLast: vi.fn(),
    moveHighlight: vi.fn(),
    highlightFirst: vi.fn(),
    commitHighlighted: vi.fn(),
    removeLastSelected: vi.fn(),
  });

  const createEvent = (key: string) => ({ key, preventDefault: vi.fn() });

  const closed = {
    open: false,
    multiple: false,
    searchQuery: "",
    selectedCount: 0,
  };
  const opened = { ...closed, open: true };

  test("it should open a closed menu with arrows and Enter", () => {
    for (const key of ["ArrowDown", "ArrowUp", "Enter"]) {
      const handlers = createHandlers();
      const event = createEvent(key);

      expect(handleSelectTriggerKeyDown(event, closed, handlers)).toBe(true);
      expect(handlers.open).toHaveBeenCalledOnce();
      expect(event.preventDefault).toHaveBeenCalledOnce();
    }
  });

  test("it should move and commit the highlight on an open menu", () => {
    const handlers = createHandlers();

    handleSelectTriggerKeyDown(createEvent("ArrowDown"), opened, handlers);
    handleSelectTriggerKeyDown(createEvent("ArrowUp"), opened, handlers);
    handleSelectTriggerKeyDown(createEvent("Enter"), opened, handlers);

    expect(handlers.moveHighlight).toHaveBeenNthCalledWith(1, 1);
    expect(handlers.moveHighlight).toHaveBeenNthCalledWith(2, -1);
    expect(handlers.commitHighlighted).toHaveBeenCalledOnce();
    expect(handlers.open).not.toHaveBeenCalled();
  });

  test("it should only handle Home / End on an open menu", () => {
    const handlers = createHandlers();
    const event = createEvent("Home");

    expect(handleSelectTriggerKeyDown(event, closed, handlers)).toBe(false);
    expect(event.preventDefault).not.toHaveBeenCalled();

    handleSelectTriggerKeyDown(createEvent("Home"), opened, handlers);
    handleSelectTriggerKeyDown(createEvent("End"), opened, handlers);

    expect(handlers.highlightFirst).toHaveBeenCalledOnce();
    expect(handlers.highlightLast).toHaveBeenCalledOnce();
  });

  test("it should remove the last chip on Backspace with an empty query", () => {
    const handlers = createHandlers();
    const state = { ...closed, multiple: true, selectedCount: 2 };

    expect(
      handleSelectTriggerKeyDown(createEvent("Backspace"), state, handlers),
    ).toBe(true);
    expect(
      handleSelectTriggerKeyDown(
        createEvent("Backspace"),
        { ...state, searchQuery: "ab" },
        handlers,
      ),
    ).toBe(false);
    expect(handlers.removeLastSelected).toHaveBeenCalledOnce();
  });

  test("it should dismiss on Escape and tab out without preventing default", () => {
    const handlers = createHandlers();
    const tab = createEvent("Tab");

    handleSelectTriggerKeyDown(createEvent("Escape"), opened, handlers);
    handleSelectTriggerKeyDown(tab, opened, handlers);

    expect(handlers.dismiss).toHaveBeenCalledOnce();
    expect(handlers.tabOut).toHaveBeenCalledOnce();
    expect(tab.preventDefault).not.toHaveBeenCalled();
  });

  test("it should dismiss but leave Escape unhandled on a closed menu", () => {
    const handlers = createHandlers();
    const event = createEvent("Escape");

    expect(handleSelectTriggerKeyDown(event, closed, handlers)).toBe(false);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(handlers.dismiss).toHaveBeenCalledOnce();
  });

  test("it should ignore other keys", () => {
    expect(
      handleSelectTriggerKeyDown(createEvent("a"), opened, createHandlers()),
    ).toBe(false);
  });
});
