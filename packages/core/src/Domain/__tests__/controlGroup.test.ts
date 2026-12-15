// ** External Imports
import { expect, test } from "vitest";

// ** Local Imports
import type { ControlGroupOption } from "@/Domain/controlGroup";
import {
  normalizeControlGroupSelection,
  toggleAllControlGroupValues,
  toggleControlGroupValue,
} from "@/Domain/controlGroup";

const options: ControlGroupOption[] = [
  { value: "first", label: "First" },
  { value: "second", label: "Second" },
  { value: "third", label: "Third", disabled: true },
];

test("it should normalize selection to the order of the options", () => {
  const selection = normalizeControlGroupSelection(
    ["unknown", "second", "first"],
    options,
  );

  expect(selection).toEqual(["first", "second"]);
});

test("it should remove a selected value and preserve option order", () => {
  const selection = toggleControlGroupValue(
    ["second", "first"],
    "first",
    options,
  );

  expect(selection).toEqual(["second"]);
});

test("it should respect the maximum selection count", () => {
  const selection = toggleControlGroupValue(["first"], "second", options, 1);

  expect(selection).toEqual(["first"]);
});

test("it should toggle all enabled options without changing disabled selections", () => {
  const selection = toggleAllControlGroupValues(["third"], options);

  expect(selection).toEqual(["first", "second", "third"]);
});

test("it should clear enabled options when all are selected", () => {
  const selection = toggleAllControlGroupValues(
    ["first", "second", "third"],
    options,
  );

  expect(selection).toEqual(["third"]);
});
