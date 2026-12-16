/**
 * Calls `callback` with the selected radio when another one with the same name
 * and form is selected. The browser fires no event on the radio that loses the
 * selection. Returns a function that stops observing.
 *
 * Use the `click` event when the checked state is restored while the click is
 * handled, as React does: the browser then fires no `change`. It is observed
 * before the handlers of the selected radio, which can still reject the change:
 * check its state again after the event.
 */
export function observeRadioDeselect(
  input: HTMLInputElement,
  callback: (selected: HTMLInputElement) => void,
  eventName: "click" | "change" = "change",
) {
  const root = input.getRootNode();
  const capture = eventName === "click";

  function onSelect(event: Event) {
    const target = event.target;

    if (!(target instanceof HTMLInputElement) || target === input) {
      return;
    }

    if (target.type !== "radio" || target.readOnly || !input.name) {
      return;
    }

    if (
      target.checked &&
      target.name === input.name &&
      target.form === input.form
    ) {
      callback(target);
    }
  }

  root.addEventListener(eventName, onSelect, { capture });

  return () => {
    root.removeEventListener(eventName, onSelect, { capture });
  };
}
