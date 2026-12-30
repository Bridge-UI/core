// @vitest-environment happy-dom

// ** External Imports
import { afterEach, expect, test, vi } from "vitest";

// ** Local Imports
import {
  activateControlCard,
  createFocusable,
  createFocusTrap,
  getFocusableElements,
  isEditableTarget,
  restoreLostFocus,
} from "@/Runtime/focus";

afterEach(() => {
  document.body.innerHTML = "";
});

test("it should collect focusable elements in order", () => {
  document.body.innerHTML = `
    <div id="container">
      <button type="button" id="first">First</button>
      <a href="#" id="second">Second</a>
      <button type="button" disabled id="disabled">Disabled</button>
    </div>
  `;

  const container = document.getElementById("container") as HTMLElement;

  expect(getFocusableElements(container).map((element) => element.id)).toEqual([
    "first",
    "second",
  ]);
});

test("it should auto-focus the first focusable element", () => {
  document.body.innerHTML = `
    <div id="container">
      <button type="button" id="first">First</button>
    </div>
  `;

  const container = document.getElementById("container") as HTMLElement;
  const trap = createFocusTrap({ container });

  expect(document.activeElement?.id).toBe("first");

  trap.release();
});

test("it should restore focus on release", () => {
  document.body.innerHTML = `
    <button type="button" id="trigger">Trigger</button>
    <div id="container">
      <button type="button" id="first">First</button>
    </div>
  `;

  const trigger = document.getElementById("trigger") as HTMLButtonElement;
  const container = document.getElementById("container") as HTMLElement;

  trigger.focus();

  const trap = createFocusTrap({ container });

  expect(document.activeElement?.id).toBe("first");

  const focus = vi.spyOn(trigger, "focus");

  trap.release();

  expect(document.activeElement?.id).toBe("trigger");
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
});

test("it should skip auto-focus and restore when disabled", () => {
  document.body.innerHTML = `
    <button type="button" id="trigger">Trigger</button>
    <div id="container">
      <button type="button" id="first">First</button>
    </div>
  `;

  const trigger = document.getElementById("trigger") as HTMLButtonElement;
  const container = document.getElementById("container") as HTMLElement;

  trigger.focus();

  const trap = createFocusTrap({
    container,
    disableAutoFocus: true,
    disableRestoreFocus: true,
  });

  expect(document.activeElement?.id).toBe("trigger");

  trap.release();

  expect(document.activeElement?.id).toBe("trigger");
});

test("it should pull focus back when it leaves the container", () => {
  document.body.innerHTML = `
    <button type="button" id="outside">Outside</button>
    <div id="container">
      <button type="button" id="first">First</button>
    </div>
  `;

  const container = document.getElementById("container") as HTMLElement;
  const trap = createFocusTrap({ container });
  const outside = document.getElementById("outside") as HTMLButtonElement;

  outside.focus();

  expect(document.activeElement?.id).toBe("first");

  trap.release();
});

test("it should allow focus outside when allowOutsideFocus matches", () => {
  document.body.innerHTML = `
    <button type="button" id="outside">Outside</button>
    <div id="container">
      <button type="button" id="first">First</button>
    </div>
  `;

  const outside = document.getElementById("outside") as HTMLButtonElement;
  const container = document.getElementById("container") as HTMLElement;
  const trap = createFocusTrap({
    container,
    allowOutsideFocus: (target) => target === outside,
  });

  outside.focus();

  expect(document.activeElement?.id).toBe("outside");

  trap.release();
});

test("it should skip enforce when shouldEnforce returns false", () => {
  document.body.innerHTML = `
    <button type="button" id="outside">Outside</button>
    <div id="container">
      <button type="button" id="first">First</button>
    </div>
  `;

  const container = document.getElementById("container") as HTMLElement;
  const trap = createFocusTrap({
    container,
    shouldEnforce: () => false,
  });
  const outside = document.getElementById("outside") as HTMLButtonElement;

  outside.focus();

  expect(document.activeElement?.id).toBe("outside");

  trap.release();
});

test("it should navigate focusable elements with Focusable", () => {
  document.body.innerHTML = `
    <div id="container">
      <button type="button" id="first">First</button>
      <button type="button" id="second">Second</button>
      <button type="button" id="third">Third</button>
    </div>
  `;

  const container = document.getElementById("container") as HTMLElement;
  const focusable = createFocusable(container);

  focusable.focusFirst();
  expect(document.activeElement?.id).toBe("first");

  focusable.next()?.focus();
  expect(document.activeElement?.id).toBe("second");

  focusable.previous()?.focus();
  expect(document.activeElement?.id).toBe("first");

  focusable.focusLast();
  expect(document.activeElement?.id).toBe("third");
});

function renderCard(inputAttributes = "") {
  document.body.innerHTML = `
    <div id="card">
      <p id="text">Text</p>
      <button type="button" id="action">Action</button>
      <input id="control" type="checkbox" ${inputAttributes} />
    </div>
    <p id="outside">Outside</p>
  `;

  return {
    card: document.getElementById("card") as HTMLElement,
    input: document.getElementById("control") as HTMLInputElement,
  };
}

function createClick(targetId: string, detail = 1) {
  return { detail, target: document.getElementById(targetId) };
}

test("it should activate the card input from a non-interactive surface", () => {
  const { card, input } = renderCard();

  activateControlCard(card, createClick("text"), "control");

  expect(input.checked).toBe(true);
  expect(document.activeElement).toBe(input);
});

test("it should not activate the card input from an interactive element", () => {
  const { card, input } = renderCard();

  activateControlCard(card, createClick("action"), "control");

  expect(input.checked).toBe(false);
});

test.each([
  "<summary>More</summary>",
  '<span tabindex="0">More</span>',
  '<span role="switch">More</span>',
])("it should not activate the card input from %s", (html) => {
  const { card, input } = renderCard();

  document.getElementById("text")!.innerHTML = html;

  activateControlCard(
    card,
    { detail: 1, target: document.getElementById("text")!.firstElementChild },
    "control",
  );

  expect(input.checked).toBe(false);
});

test("it should activate the card input when the card itself is focusable", () => {
  const { card, input } = renderCard();

  card.tabIndex = 0;
  activateControlCard(card, createClick("text"), "control");

  expect(input.checked).toBe(true);
});

test("it should not activate the card input from a target outside the card", () => {
  const { card, input } = renderCard();

  activateControlCard(card, createClick("outside"), "control");

  expect(input.checked).toBe(false);
});

test("it should not activate a disabled card input", () => {
  const { card, input } = renderCard("disabled");

  activateControlCard(card, createClick("text"), "control");

  expect(input.checked).toBe(false);
});

test("it should not activate the card input from a nested card", () => {
  const { card, input } = renderCard();
  const text = document.getElementById("text")!;

  text.innerHTML = "<div data-bridge-control-card><span>Nested</span></div>";
  card.setAttribute("data-bridge-control-card", "true");

  activateControlCard(
    card,
    { detail: 1, target: text.querySelector("span") },
    "control",
  );
  expect(input.checked).toBe(false);

  activateControlCard(card, createClick("text"), "control");
  expect(input.checked).toBe(true);
});

test("it should not activate the card input while its text is selected", () => {
  const { card, input } = renderCard();
  const text = document.getElementById("text")!;

  document.getSelection()!.selectAllChildren(text);
  activateControlCard(card, createClick("text"), "control");
  expect(input.checked).toBe(false);

  document.getSelection()!.removeAllRanges();
  activateControlCard(card, createClick("text"), "control");
  expect(input.checked).toBe(true);
});

test("it should activate the card input on the second click of a double click", () => {
  const { card, input } = renderCard();

  activateControlCard(card, createClick("text"), "control");
  expect(input.checked).toBe(true);

  // The browser selects a word before the second click.
  document.getSelection()!.selectAllChildren(document.getElementById("text")!);
  activateControlCard(card, createClick("text", 2), "control");
  expect(input.checked).toBe(false);
});

test("it should focus an element again only when the focus was lost", () => {
  document.body.innerHTML = "<button>One</button><button>Two</button>";

  const [first, second] = Array.from(document.querySelectorAll("button"));

  second!.focus();
  restoreLostFocus(first!);

  expect(document.activeElement).toBe(second);

  second!.blur();
  restoreLostFocus(first!);

  expect(document.activeElement).toBe(first);

  document.body.innerHTML = "";
});

test("it should detect the targets that take typed text", () => {
  expect(isEditableTarget(null)).toBe(false);
  expect(isEditableTarget(document.createElement("div"))).toBe(false);
  expect(isEditableTarget(document.createElement("input"))).toBe(true);
  expect(isEditableTarget(document.createElement("select"))).toBe(true);
  expect(isEditableTarget(document.createElement("textarea"))).toBe(true);
});
