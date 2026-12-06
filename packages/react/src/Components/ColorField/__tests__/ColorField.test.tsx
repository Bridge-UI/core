// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { ColorField } from "@/Components/ColorField";
import { Modal } from "@/Components/Modal";

afterEach(() => {
  cleanup();
  resetLayerStackForTests();
});

test("it should keep the input read-only by default", () => {
  render(<ColorField />);

  expect((screen.getByRole("textbox") as HTMLInputElement).readOnly).toBe(true);
});

test("it should unlock the input when editable is set", () => {
  render(<ColorField editable />);

  expect((screen.getByRole("textbox") as HTMLInputElement).readOnly).toBe(
    false,
  );
});

test("it should show the formatted value", () => {
  render(<ColorField defaultValue="#ea1212" />);

  expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe(
    "#ea1212",
  );
});

test("it should format rgba in the field", () => {
  render(<ColorField format="rgba" defaultValue="#ea1212" />);

  expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe(
    "rgba(234, 18, 18, 1)",
  );
});

test("it should render the start swatch", () => {
  const { container } = render(<ColorField defaultValue="#ea1212" />);

  expect(container.querySelector("[aria-hidden]")).toBeTruthy();
});

test("it should render the palette end icon by default", () => {
  const { container } = render(<ColorField />);

  expect(container.querySelector("svg")).not.toBeNull();
});

test("it should open the picker on focus", () => {
  render(<ColorField defaultValue="#ea1212" />);

  fireEvent.focus(screen.getByRole("textbox"));

  expect(
    screen.getByRole("slider", { name: "Saturation and brightness" }),
  ).toBeTruthy();
});

test("it should not open the picker on focus when readonly", () => {
  render(<ColorField readonly defaultValue="#ea1212" />);

  fireEvent.focus(screen.getByRole("textbox"));

  expect(screen.queryByRole("menu")).toBeNull();
});

test("it should forward field rounded to picker internals", () => {
  render(<ColorField rounded="full" defaultValue="#ea1212" />);

  fireEvent.focus(screen.getByRole("textbox"));

  expect(
    screen.getByRole("slider", { name: "Saturation and brightness" }).className,
  ).toContain("rounded-panel-full");
});

test("it should keep picker chrome inside an unstyled menu overlay", () => {
  render(<ColorField rounded="full" defaultValue="#ea1212" />);

  fireEvent.focus(screen.getByRole("textbox"));

  const menu = screen.getByRole("menu");

  expect(menu.className).toContain("rounded-none");
  expect(menu.className).toContain("bg-transparent");
  expect(menu.firstElementChild?.className).toContain("bg-white");
  expect(menu.firstElementChild?.className).toContain("rounded-panel-full");
});

test("it should call onChange when a swatch is selected", () => {
  const onChange = vi.fn();

  render(
    <ColorField
      onChange={onChange}
      defaultValue="#000000"
      swatches={["#ea1212"]}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));
  fireEvent.click(screen.getByRole("button", { name: "#ea1212" }));

  expect(onChange).toHaveBeenCalledWith("#ea1212");
});

test("it should keep the overlay open when a color is picked without footer", () => {
  const onChange = vi.fn();
  const onClose = vi.fn();

  render(
    <ColorField
      onClose={onClose}
      onChange={onChange}
      defaultValue="#000000"
      swatches={["#ea1212"]}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));
  fireEvent.click(screen.getByRole("button", { name: "#ea1212" }));

  expect(onChange).toHaveBeenCalledWith("#ea1212");
  expect(onClose).not.toHaveBeenCalled();
  expect(
    screen.getByRole("slider", { name: "Saturation and brightness" }),
  ).toBeTruthy();
});

test("it should close the overlay after Apply when showFooter is set", () => {
  const onApply = vi.fn();
  const onChange = vi.fn();
  const onClose = vi.fn();

  render(
    <ColorField
      showFooter
      onApply={onApply}
      onClose={onClose}
      onChange={onChange}
      defaultValue="#000000"
      swatches={["#ea1212"]}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));
  fireEvent.click(screen.getByRole("button", { name: "#ea1212" }));
  expect(onChange).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Apply" })).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Apply" }));

  expect(onApply).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledWith("#ea1212");
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
});

test("it should show the clear control when a value is present", () => {
  render(<ColorField clearable defaultValue="#ea1212" />);

  expect(screen.getByLabelText("Clear")).toBeTruthy();
});

test("it should not show the clear control when there is no value", () => {
  render(<ColorField />);

  expect(screen.queryByLabelText("Clear")).toBeNull();
});

test("it should call onChange and onClear when the clear control is clicked", () => {
  const onChange = vi.fn();
  const onClear = vi.fn();

  render(
    <ColorField
      clearable
      onClear={onClear}
      onChange={onChange}
      defaultValue="#ea1212"
    />,
  );

  fireEvent.click(screen.getByLabelText("Clear"));

  expect(onChange).toHaveBeenCalledWith(null);
  expect(onClear).toHaveBeenCalled();
});

test("it should not steal modal focus when the picker is focused", () => {
  render(
    <Modal show transition="none">
      <button type="button" aria-label="Close">
        X
      </button>
      <ColorField defaultValue="#ff0000" />
    </Modal>,
  );

  fireEvent.focus(screen.getByRole("textbox"));

  const slider = screen.getByRole("slider", {
    name: "Saturation and brightness",
  });

  slider.focus();

  expect(document.activeElement).toBe(slider);
});

test("it should forward extra HTML props only to the input", () => {
  const { container } = render(
    <ColorField
      id="field-attrs"
      name="field-attrs"
      data-test="field-attrs"
      aria-describedby="field-help"
    />,
  );

  const control = container.querySelector("input");
  const tagged = container.querySelectorAll('[data-test="field-attrs"]');

  expect(tagged).toHaveLength(1);
  expect(tagged[0]).toBe(control);
  expect(control?.getAttribute("name")).toBeNull();
  expect(control?.getAttribute("id")).toBe("field-attrs");
  expect(container.querySelectorAll("#field-attrs")).toHaveLength(1);
  expect(control?.getAttribute("aria-describedby")).toBe("field-help");
});

test("it should apply className and style to the root, not the input", () => {
  const { container } = render(
    <ColorField className="field-root" style={{ width: 240 }} />,
  );

  const root = container.querySelector<HTMLElement>(".field-root");
  const control = container.querySelector("input");

  expect(root?.style.width).toBe("240px");
  expect(root?.contains(control)).toBe(true);
  expect(control?.getAttribute("style")).toBeNull();
  expect(control?.classList.contains("field-root")).toBe(false);
});

function submittedValues(form: null | HTMLFormElement, name: string) {
  return new FormData(form ?? undefined).getAll(name);
}

test("it should submit the color value through a hidden input", () => {
  const { container } = render(
    <form>
      <ColorField name="brand" value="#ff0000" />
    </form>,
  );

  const form = container.querySelector("form");

  expect(submittedValues(form, "brand")).toEqual(["#ff0000"]);
});
