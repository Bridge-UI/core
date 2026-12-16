// @vitest-environment happy-dom

// ** External Imports
import { afterEach, expect, test } from "vitest";

// ** Local Imports
import {
  getControlGroupName,
  inheritControlGroupProps,
  isControlGroupLimitReached,
  orderControlGroupSelection,
  resolveControlGroupValue,
  syncControlGroupRadios,
  toggleControlGroupValue,
} from "@/Domain/controlGroup";

afterEach(() => {
  document.body.innerHTML = "";
});

function renderGroup(type = "checkbox") {
  document.body.innerHTML = `
    <fieldset data-bridge-control-group="group">
      <input type="${type}" name="other" value="third" />
      <input type="${type}" name="group" value="first" />
      <input type="${type}" name="group" value="second" />
      <input type="${type}" name="group" value="3" />
    </fieldset>
  `;

  return Array.from(
    document.querySelectorAll<HTMLInputElement>('[name="group"]'),
  );
}

test("it should order the selection by the inputs and keep unknown values last", () => {
  const [first] = renderGroup();

  expect(
    orderControlGroupSelection(
      ["third", "unknown", 3, "second", "first"],
      first!,
    ),
  ).toEqual(["first", "second", 3, "third", "unknown"]);
});

test("it should skip the groups of other controls around an input", () => {
  const [, second] = renderGroup();
  const nested = document.createElement("fieldset");

  nested.setAttribute("data-bridge-control-group", "nested");
  second!.replaceWith(nested);
  nested.append(second!);

  expect(orderControlGroupSelection([3, "second", "first"], second!)).toEqual([
    "first",
    "second",
    3,
  ]);
});

test("it should keep the current order when the input is outside a group", () => {
  const input = document.createElement("input");

  expect(orderControlGroupSelection(["second", "first"], input)).toEqual([
    "second",
    "first",
  ]);
});

test("it should add and remove a value in the rendered order", () => {
  const [first] = renderGroup();

  first!.checked = true;
  expect(
    toggleControlGroupValue(["unknown", "second"], "first", first!),
  ).toEqual(["first", "second", "unknown"]);

  first!.checked = false;
  expect(
    toggleControlGroupValue(["unknown", "second", "first"], "first", first!),
  ).toEqual(["second", "unknown"]);
});

test("it should return the same selection when nothing changes", () => {
  const selection = ["unknown"];
  const [first] = renderGroup();

  expect(toggleControlGroupValue(selection, "first", first!)).toBe(selection);

  first!.checked = true;
  expect(toggleControlGroupValue(selection, "first", first!, 1)).toBe(
    selection,
  );
});

test("it should round the maximum down when checking the limit", () => {
  expect(isControlGroupLimitReached([], -1)).toBe(true);
  expect(isControlGroupLimitReached(["first"])).toBe(false);
  expect(isControlGroupLimitReached(["first"], 2)).toBe(false);
  expect(isControlGroupLimitReached(["first"], 1.5)).toBe(true);
});

test("it should restore the checked state of the radios in a group", () => {
  const [first, second, third] = renderGroup("radio");

  first!.checked = true;
  syncControlGroupRadios(first!, 3);
  expect(third!.checked).toBe(true);
  expect(first!.checked).toBe(false);
  expect(second!.checked).toBe(false);

  syncControlGroupRadios(first!, null);
  expect(third!.checked).toBe(false);
});

test("it should generate a valid group name only when none is set", () => {
  expect(getControlGroupName("billing", ":r1:")).toBe("billing");
  expect(getControlGroupName(undefined, ":r1:")).toBe(
    "bridge-control-group-r1",
  );
});

test("it should resolve only strings and numbers as option values", () => {
  expect(resolveControlGroupValue(1)).toBe(1);
  expect(resolveControlGroupValue("first")).toBe("first");
  expect(resolveControlGroupValue(["first"])).toBeUndefined();
  expect(resolveControlGroupValue(undefined)).toBeUndefined();
});

test("it should inherit the group state unless the control overrides it", () => {
  const props = inheritControlGroupProps(
    { size: "sm", readonly: true, color: undefined },
    { size: "lg", disabled: true, readonly: false, color: "success" },
  );

  expect(props.size).toBe("sm");
  expect(props.disabled).toBe(true);
  expect(props.readonly).toBe(true);
  expect(props.color).toBe("success");
});

test("it should join the group and control descriptions without duplicates", () => {
  const props = inheritControlGroupProps(
    {
      customProps: {
        input: { title: "Email", "aria-describedby": "shared child" },
      },
    },
    { disabled: false, readonly: false, ariaDescribedBy: "group shared" },
  );

  expect(props.customProps.input.title).toBe("Email");
  expect(props.customProps.input["aria-describedby"]).toBe(
    "group shared child",
  );
});
