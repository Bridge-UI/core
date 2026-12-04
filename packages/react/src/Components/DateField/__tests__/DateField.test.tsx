// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { DateField } from "@/Components/DateField";

afterEach(() => {
  cleanup();
  resetLayerStackForTests();
});

test("it should keep the input read-only by default", () => {
  render(<DateField />);

  expect((screen.getByRole("textbox") as HTMLInputElement).readOnly).toBe(true);
});

test("it should unlock the input when editable is set", () => {
  render(<DateField editable />);

  expect((screen.getByRole("textbox") as HTMLInputElement).readOnly).toBe(
    false,
  );
});

test("it should open the picker on focus", () => {
  render(<DateField defaultValue={new Date(2021, 4, 21)} />);

  fireEvent.focus(screen.getByRole("textbox"));

  expect(screen.getByRole("button", { name: "Select year" })).toBeTruthy();
});

test("it should not open the picker on focus when readonly", () => {
  render(<DateField readonly defaultValue={new Date(2021, 4, 21)} />);

  fireEvent.focus(screen.getByRole("textbox"));

  expect(screen.queryByRole("menu")).toBeNull();
});

test("it should keep picker chrome inside an unstyled menu overlay", () => {
  render(<DateField rounded="full" defaultValue={new Date(2021, 4, 21)} />);

  fireEvent.focus(screen.getByRole("textbox"));

  const menu = screen.getByRole("menu");

  expect(menu.className).toContain("rounded-none");
  expect(menu.className).toContain("bg-transparent");
  expect(menu.firstElementChild?.className).toContain("bg-white");
  expect(menu.firstElementChild?.className).toContain("rounded-panel-full");
});

test("it should call onChange when a day is selected", () => {
  const onChange = vi.fn();

  render(<DateField onChange={onChange} defaultValue={new Date(2021, 4, 1)} />);

  fireEvent.focus(screen.getByRole("textbox"));
  fireEvent.click(screen.getByRole("button", { name: "21" }));

  expect(onChange).toHaveBeenCalled();
});

test("it should close the overlay after Apply when showFooter is set", () => {
  const onApply = vi.fn();
  const onChange = vi.fn();
  const onClose = vi.fn();

  render(
    <DateField
      showFooter
      onApply={onApply}
      onClose={onClose}
      onChange={onChange}
      defaultValue={new Date(2021, 4, 1)}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));
  fireEvent.click(screen.getByRole("button", { name: "21" }));
  expect(onChange).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Apply" })).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Apply" }));

  expect(onApply).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
});

test("it should close the overlay after Cancel when showFooter is set", () => {
  const onChange = vi.fn();
  const onCancel = vi.fn();
  const onClose = vi.fn();

  render(
    <DateField
      showFooter
      onClose={onClose}
      onChange={onChange}
      onCancel={onCancel}
      defaultValue={new Date(2021, 4, 1)}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));
  fireEvent.click(screen.getByRole("button", { name: "21" }));
  expect(onChange).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onChange).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
});

test("it should pass color to the nested DatePicker", () => {
  render(<DateField color="secondary" defaultValue={new Date(2021, 4, 21)} />);

  fireEvent.focus(screen.getByRole("textbox"));

  const day = screen.getByRole("button", { name: "15" });

  expect(day.className).toMatch(/secondary/);
});

test("it should show the clear control when a value is present", () => {
  render(<DateField clearable defaultValue={new Date(2021, 4, 21)} />);

  expect(screen.getByLabelText("Clear")).toBeTruthy();
});

test("it should not show the clear control when there is no value", () => {
  render(<DateField />);

  expect(screen.queryByLabelText("Clear")).toBeNull();
});

test("it should call onChange and onClear when the clear control is clicked", () => {
  const onChange = vi.fn();
  const onClear = vi.fn();

  render(
    <DateField
      clearable
      onClear={onClear}
      onChange={onChange}
      defaultValue={new Date(2021, 4, 21)}
    />,
  );

  fireEvent.click(screen.getByLabelText("Clear"));

  expect(onChange).toHaveBeenCalledWith(null);
  expect(onClear).toHaveBeenCalled();
});

test("it should not show the clear control when clearable is false", () => {
  render(<DateField clearable={false} defaultValue={new Date(2021, 4, 21)} />);

  expect(screen.queryByLabelText("Clear")).toBeNull();
});

test("it should fill the picker in a drawer overlay by default", () => {
  render(
    <DateField
      overlay="drawer"
      defaultValue={new Date(2021, 4, 21)}
      customProps={{ drawer: { transition: "none" } }}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));

  const yearButton = screen.getByRole("button", { name: "Select year" });
  const picker = yearButton.closest(".shadow-none");

  expect(picker).not.toBeNull();
  expect(picker?.className).toContain("w-full");
  expect(picker?.className).not.toContain("w-fit");
  expect(picker?.className).toContain("overflow-visible");
});

test("it should open a dialog when overlay is modal", () => {
  render(
    <DateField
      overlay="modal"
      defaultValue={new Date(2021, 4, 21)}
      customProps={{ modal: { transition: "none" } }}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));

  const dialog = document.body.querySelector('[role="dialog"]');

  expect(dialog).not.toBeNull();
  expect(dialog?.className).toMatch(/w-fit/);
});

test("it should show footer actions when overlay is modal", () => {
  render(
    <DateField
      overlay="modal"
      defaultValue={new Date(2021, 4, 1)}
      customProps={{ modal: { transition: "none" } }}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));

  expect(screen.getByRole("button", { name: "Apply" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
});

test("it should apply the value and close the modal overlay after Apply", () => {
  const onChange = vi.fn();

  render(
    <DateField
      overlay="modal"
      onChange={onChange}
      defaultValue={new Date(2021, 4, 1)}
      customProps={{ modal: { transition: "none" } }}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));
  fireEvent.click(screen.getByRole("button", { name: "21" }));
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));

  expect(onChange).toHaveBeenCalled();
  expect(document.body.querySelector('[role="dialog"]')).toBeNull();
});

test("it should close the modal overlay after Cancel without applying", () => {
  const onChange = vi.fn();

  render(
    <DateField
      overlay="modal"
      onChange={onChange}
      defaultValue={new Date(2021, 4, 1)}
      customProps={{ modal: { transition: "none" } }}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));
  fireEvent.click(screen.getByRole("button", { name: "21" }));
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

  expect(onChange).not.toHaveBeenCalled();
  expect(document.body.querySelector('[role="dialog"]')).toBeNull();
});

test("it should close the modal overlay when clicking outside the picker", () => {
  render(
    <DateField
      overlay="modal"
      defaultValue={new Date(2021, 4, 21)}
      customProps={{ modal: { transition: "none" } }}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));

  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();

  const wrapper = document.body.querySelector(
    '[data-modal-part="overlay"]',
  )?.nextElementSibling;

  expect(wrapper).not.toBeNull();

  fireEvent.click(wrapper!);

  expect(document.body.querySelector('[role="dialog"]')).toBeNull();
});

test("it should close the modal overlay from a custom footer apply", () => {
  const onChange = vi.fn();

  render(
    <DateField
      overlay="modal"
      onChange={onChange}
      defaultValue={new Date(2021, 4, 1)}
      customProps={{ modal: { transition: "none" } }}
      slots={{
        footer: ({ apply }) => (
          <button type="button" onClick={apply}>
            Save
          </button>
        ),
      }}
    />,
  );

  fireEvent.focus(screen.getByRole("textbox"));
  fireEvent.click(screen.getByRole("button", { name: "21" }));
  fireEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(onChange).toHaveBeenCalled();
  expect(document.body.querySelector('[role="dialog"]')).toBeNull();
});

test("it should format the input at month granularity", () => {
  render(<DateField granularity="month" value={new Date(2021, 8, 20)} />);

  expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe(
    "September 2021",
  );
});

test("it should format the input at year granularity", () => {
  render(<DateField granularity="year" value={new Date(2021, 8, 20)} />);

  expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("2021");
});

test("it should mark Escape handled only while the picker is open", () => {
  render(<DateField aria-label="Date" />);

  const input = screen.getByRole("textbox");
  const handled: boolean[] = [];

  // Read before the layer stack's window listener, which would close the
  // picker (and prevent the default) on its own.
  function record(event: KeyboardEvent) {
    handled.push(event.defaultPrevented);
  }

  document.addEventListener("keydown", record);

  fireEvent.keyDown(input, { key: "Escape" });
  fireEvent.focus(input);
  fireEvent.keyDown(input, { key: "Escape" });

  document.removeEventListener("keydown", record);

  expect(handled).toEqual([false, true]);
});

test("it should forward extra HTML props only to the input", () => {
  const { container } = render(
    <DateField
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
    <DateField className="field-root" style={{ width: 240 }} />,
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

test("it should submit the date as YYYY-MM-DD through a hidden input", () => {
  const { container } = render(
    <form>
      <DateField
        name="dob"
        timeZone="UTC"
        value={new Date("2024-03-05T12:00:00Z")}
      />
    </form>,
  );

  const form = container.querySelector("form");

  expect(submittedValues(form, "dob")).toEqual(["2024-03-05"]);
});
