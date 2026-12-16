// @vitest-environment happy-dom

// ** External Imports
import { afterEach, expect, test, vi } from "vitest";

// ** Local Imports
import { observeRadioDeselect } from "@/Runtime/radio";

afterEach(() => {
  document.body.innerHTML = "";
});

function renderRadios() {
  document.body.innerHTML = `
    <input type="radio" name="plan" id="own" />
    <input type="radio" name="plan" id="sibling" />
    <input type="radio" name="other" id="other" />
    <input type="text" name="plan" id="text" />
    <input type="radio" name="plan" id="readonly" readonly />
    <form><input type="radio" name="plan" id="form" /></form>
  `;

  return document.getElementById("own") as HTMLInputElement;
}

function change(id: string) {
  const input = document.getElementById(id) as HTMLInputElement;

  input.checked = true;
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

test("it should run the callback when a sibling radio is selected", () => {
  const callback = vi.fn();

  observeRadioDeselect(renderRadios(), callback);
  change("sibling");

  expect(callback).toHaveBeenCalledTimes(1);
  expect(callback).toHaveBeenCalledWith(document.getElementById("sibling"));
});

test("it should ignore inputs that do not deselect the radio", () => {
  const callback = vi.fn();

  observeRadioDeselect(renderRadios(), callback);
  ["own", "other", "text", "readonly", "form"].forEach(change);

  expect(callback).not.toHaveBeenCalled();
});

test("it should run before the click handlers of the selected radio", () => {
  const calls: string[] = [];

  observeRadioDeselect(renderRadios(), () => calls.push("deselect"), "click");

  const sibling = document.getElementById("sibling")!;

  sibling.addEventListener("click", () => calls.push("click"));
  sibling.click();

  expect(calls).toEqual(["deselect", "click"]);
});

test("it should stop observing", () => {
  const callback = vi.fn();
  const own = renderRadios();

  observeRadioDeselect(own, callback)();
  observeRadioDeselect(own, callback, "click")();
  document.getElementById("sibling")!.click();

  expect(callback).not.toHaveBeenCalled();
});
