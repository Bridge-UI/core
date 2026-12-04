// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { DateTimeRangeField } from "@/Components/DateTimeRangeField";

test("it should render a text input", () => {
  const { container } = render(<DateTimeRangeField />);

  expect(container.querySelector("input")).not.toBeNull();
});

test("it should keep the input read-only by default", () => {
  render(<DateTimeRangeField />);

  expect((screen.getByRole("textbox") as HTMLInputElement).readOnly).toBe(true);
});

test("it should unlock the input when editable is set", () => {
  render(<DateTimeRangeField editable />);

  expect((screen.getByRole("textbox") as HTMLInputElement).readOnly).toBe(
    false,
  );
});

test("it should open the picker on focus", () => {
  render(
    <DateTimeRangeField
      defaultValue={[new Date(2021, 4, 1, 9, 30), new Date(2021, 4, 10, 17, 0)]}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));

  expect(screen.getByRole("button", { name: "Select year" })).toBeTruthy();
  expect(
    screen.getAllByRole("button", { name: "Hour 09" }).length,
  ).toBeGreaterThan(0);
});

test("it should not open the picker on focus when readonly", () => {
  render(
    <DateTimeRangeField
      readonly
      defaultValue={[new Date(2021, 4, 1, 9, 30), new Date(2021, 4, 10, 17, 0)]}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));

  expect(screen.queryByRole("menu")).toBeNull();
});

test("it should call onChange when a day is selected", () => {
  const onChange = vi.fn();

  render(<DateTimeRangeField onChange={onChange} />);

  fireEvent.focus(screen.getByRole("textbox"));
  fireEvent.click(screen.getAllByRole("button", { name: "15" })[0]!);

  expect(onChange).toHaveBeenCalled();
});

test("it should pass color to the nested DateTimeRangePicker", () => {
  render(
    <DateTimeRangeField
      color="secondary"
      defaultValue={[new Date(2021, 4, 1, 9, 30), new Date(2021, 4, 10, 17, 0)]}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));

  const day = screen.getAllByRole("button", { name: "15" })[0]!;

  expect(day.className).toMatch(/secondary/);
});

test("it should call onChange and onClear when the clear control is clicked", () => {
  const onChange = vi.fn();
  const onClear = vi.fn();

  render(
    <DateTimeRangeField
      clearable
      onClear={onClear}
      onChange={onChange}
      defaultValue={[new Date(2021, 4, 1, 9, 30), new Date(2021, 4, 10, 17, 0)]}
    />,
  );

  fireEvent.click(screen.getByLabelText("Clear"));

  expect(onChange).toHaveBeenCalledWith(null);
  expect(onClear).toHaveBeenCalled();
});

test("it should forward extra HTML props only to the input", () => {
  const { container } = render(
    <DateTimeRangeField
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
    <DateTimeRangeField className="field-root" style={{ width: 240 }} />,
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

test("it should submit both ends of the range through hidden inputs", () => {
  const { container } = render(
    <form>
      <DateTimeRangeField
        name="slot"
        timeZone="UTC"
        value={[
          new Date("2024-03-05T09:07:00Z"),
          new Date("2024-03-06T18:30:00Z"),
        ]}
      />
    </form>,
  );

  const form = container.querySelector("form");

  expect(submittedValues(form, "slot")).toEqual([
    "2024-03-05T09:07",
    "2024-03-06T18:30",
  ]);
});
