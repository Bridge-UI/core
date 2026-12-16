// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createPortal } from "react-dom";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { BridgeUIProvider } from "@/Provider";

test("it should apply the card variant outside a group", () => {
  const { container } = render(<Checkbox variant="card" endLabel="Email" />);

  expect(screen.getByRole("checkbox").hasAttribute("variant")).toBe(false);
  expect(
    container
      .querySelector(".group\\/form-control")
      ?.classList.contains("border"),
  ).toBe(true);
});

test("it should toggle from the card surface but not interactive content", () => {
  const onChange = vi.fn();
  const { container } = render(
    <Checkbox
      variant="card"
      endLabel="Email"
      onChange={onChange}
      slots={{ description: <a href="#help">Help</a> }}
    />,
  );
  const input = screen.getByRole("checkbox") as HTMLInputElement;
  const card = container.querySelector(".group\\/form-control")!;

  fireEvent.click(screen.getByText("Help"));
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.click(card);
  expect(input.checked).toBe(true);
  expect(onChange).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByText("Email"));
  expect(input.checked).toBe(false);
  expect(onChange).toHaveBeenCalledTimes(2);
});

test("it should not toggle a disabled or readonly card", () => {
  const { rerender, container } = render(<Checkbox disabled variant="card" />);
  const input = screen.getByRole("checkbox") as HTMLInputElement;

  fireEvent.click(container.querySelector(".group\\/form-control")!);
  expect(input.checked).toBe(false);
  rerender(<Checkbox readonly variant="card" />);
  fireEvent.click(container.querySelector(".group\\/form-control")!);
  expect(input.checked).toBe(false);
});

test("it should call the card root handler once and honor preventDefault", () => {
  const onClick = vi.fn();
  const { rerender, container } = render(
    <Checkbox variant="card" customProps={{ root: { onClick } }} />,
  );
  const input = screen.getByRole("checkbox") as HTMLInputElement;

  fireEvent.click(container.querySelector(".group\\/form-control")!);
  expect(input.checked).toBe(true);
  expect(onClick).toHaveBeenCalledTimes(1);
  rerender(
    <Checkbox
      variant="card"
      customProps={{ root: { onClick: (event) => event.preventDefault() } }}
    />,
  );
  fireEvent.click(container.querySelector(".group\\/form-control")!);
  expect(input.checked).toBe(true);
});

test("it should render a checkbox control", () => {
  render(<Checkbox endLabel="Accept terms" />);

  expect(screen.getByRole("checkbox", { name: "Accept terms" })).toBeTruthy();
});

test("it should render description when description prop is provided", () => {
  render(
    <Checkbox endLabel="Accept" description="You must accept to continue" />,
  );

  expect(screen.getByText("You must accept to continue")).toBeTruthy();
});

test("it should render error message when error is set", () => {
  render(<Checkbox error endLabel="Accept" errorMessage="Required" />);

  expect(screen.getByText("Required")).toBeTruthy();
});

test("it should apply disabled attribute when disabled", () => {
  render(<Checkbox disabled endLabel="Accept" />);

  expect((screen.getByRole("checkbox") as HTMLInputElement).disabled).toBe(
    true,
  );
});

test("it should set aria-invalid when error is set", () => {
  render(<Checkbox error endLabel="Accept" />);

  expect(screen.getByRole("checkbox").getAttribute("aria-invalid")).toBe(
    "true",
  );
});

test("it should toggle when clicked in uncontrolled mode", () => {
  render(<Checkbox endLabel="Accept" defaultChecked={false} />);

  const checkbox = screen.getByRole("checkbox") as HTMLInputElement;

  expect(checkbox.checked).toBe(false);

  fireEvent.click(checkbox);

  expect(checkbox.checked).toBe(true);
});

test("it should not change when readonly", () => {
  const onChange = vi.fn();

  render(<Checkbox readonly endLabel="Accept" onChange={onChange} />);

  const input = screen.getByRole("checkbox") as HTMLInputElement;

  fireEvent.click(input);

  expect(input.checked).toBe(false);
  expect(onChange).not.toHaveBeenCalled();
});

test("it should reflect checked state when controlled", () => {
  render(<Checkbox checked endLabel="Accept" />);

  expect((screen.getByRole("checkbox") as HTMLInputElement).checked).toBe(true);
});

test("it should set indeterminate on the native input when indeterminate is true", () => {
  render(
    <Checkbox indeterminate endLabel="Select all" defaultChecked={false} />,
  );

  expect((screen.getByRole("checkbox") as HTMLInputElement).indeterminate).toBe(
    true,
  );
});

test("it should link end label to control id", () => {
  render(<Checkbox endLabel="Accept" controlId="terms-checkbox" />);

  expect(screen.getByLabelText("Accept").id).toBe("terms-checkbox");
});

test("it should forward extra HTML props only to the checkbox input", () => {
  const { container } = render(
    <Checkbox
      id="field-attrs"
      name="field-attrs"
      data-test="field-attrs"
      aria-describedby="field-help"
    />,
  );

  const control = container.querySelector('input[type="checkbox"]');
  const tagged = container.querySelectorAll('[data-test="field-attrs"]');

  expect(tagged).toHaveLength(1);
  expect(tagged[0]).toBe(control);
  expect(control?.getAttribute("id")).toBe("field-attrs");
  expect(control?.getAttribute("name")).toBe("field-attrs");
  expect(container.querySelectorAll("#field-attrs")).toHaveLength(1);
  expect(control?.getAttribute("aria-describedby")).toBe("field-help");
});

test("it should apply className and style to the root, not the checkbox input", () => {
  const { container } = render(
    <Checkbox className="field-root" style={{ width: 240 }} />,
  );

  const root = container.querySelector<HTMLElement>(".field-root");
  const control = container.querySelector('input[type="checkbox"]');

  expect(root?.style.width).toBe("240px");
  expect(root?.contains(control)).toBe(true);
  expect(control?.getAttribute("style")).toBeNull();
  expect(control?.classList.contains("field-root")).toBe(false);
});

test("it should keep a consumer aria-describedby next to the description id", () => {
  render(
    <Checkbox
      id="field-id"
      endLabel="Accept"
      description="Helper"
      aria-describedby="field-help"
    />,
  );

  expect(screen.getByRole("checkbox").getAttribute("aria-describedby")).toBe(
    "field-id-description field-help",
  );
});

test("it should not toggle a card from a click inside a portal", () => {
  const onChange = vi.fn();

  render(
    <Checkbox
      variant="card"
      endLabel="Terms"
      onChange={onChange}
      slots={{
        description: createPortal(<button>Open</button>, document.body),
      }}
    />,
  );
  fireEvent.click(screen.getByText("Open"));

  expect(onChange).not.toHaveBeenCalled();
});

test("it should follow the color and the invalid state in the card", () => {
  const { rerender, container } = render(
    <Checkbox variant="card" color="success" endLabel="Email" />,
  );
  const card = container.querySelector(".group\\/form-control");

  expect(card?.className).not.toContain("primary");
  expect(card?.className).toContain("data-checked:border-success-500");

  rerender(<Checkbox error variant="card" color="success" endLabel="Email" />);
  expect(card?.className).toContain("data-checked:border-error-500");
});

test("it should use the primary card classes for a custom color without them", () => {
  const { container } = render(
    <BridgeUIProvider
      components={{
        Checkbox: {
          defaultProps: { color: "brand" as never },
          tokens: {
            color: {
              brand: { base: "", checked: "bg-brand", focus: "ring-brand" },
            } as never,
          },
        },
      }}
    >
      <Checkbox variant="card" endLabel="Email" />
    </BridgeUIProvider>,
  );
  const card = container.querySelector(".group\\/form-control");

  expect(card?.className).toContain("data-checked:border-primary-500");
});

test("it should stay indeterminate when the change is rejected", () => {
  render(<Checkbox indeterminate checked={false} onChange={() => {}} />);
  const input = screen.getByRole<HTMLInputElement>("checkbox");

  fireEvent.click(input);

  expect(input.checked).toBe(false);
  expect(input.indeterminate).toBe(true);
});

test("it should mark the card only while its own control is checked", () => {
  const { container } = render(
    <Checkbox
      variant="card"
      endLabel="Custom"
      slots={{
        description: (
          <select>
            <option>Monthly</option>
          </select>
        ),
      }}
    />,
  );
  const card = container.querySelector(".group\\/form-control");

  expect(card?.hasAttribute("data-checked")).toBe(false);

  fireEvent.click(screen.getByRole("checkbox"));
  expect(card?.hasAttribute("data-checked")).toBe(true);
});

test("it should not show a pointer on a readonly card", () => {
  const { rerender, container } = render(<Checkbox variant="card" />);
  const card = container.querySelector(".group\\/form-control");

  expect(card?.classList.contains("cursor-pointer")).toBe(true);

  rerender(<Checkbox readonly variant="card" />);
  expect(card?.classList.contains("cursor-pointer")).toBe(false);
});
