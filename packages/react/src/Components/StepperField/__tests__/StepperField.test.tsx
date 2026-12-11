// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

// ** Local Imports
import { NumberField } from "@/Components/NumberField";
import { StepperField } from "@/Components/StepperField";
import { BridgeUIProvider } from "@/Provider";

afterEach(() => {
  cleanup();
});

test("it should render a text input with stepper buttons", () => {
  const { container } = render(<StepperField />);

  expect(container.querySelector('input[type="number"]')).toBeNull();
  expect(screen.getByRole("button", { name: "Decrement value" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Increment value" })).toBeTruthy();
});

test("it should call the callbacks when the buttons are clicked", () => {
  const onDecrement = vi.fn();
  const onIncrement = vi.fn();

  render(<StepperField onDecrement={onDecrement} onIncrement={onIncrement} />);

  fireEvent.click(screen.getByRole("button", { name: "Increment value" }));
  fireEvent.click(screen.getByRole("button", { name: "Decrement value" }));

  expect(onDecrement).toHaveBeenCalledOnce();
  expect(onIncrement).toHaveBeenCalledOnce();
});

test("it should step with the arrow keys", () => {
  const onKeyDown = vi.fn();
  const onDecrement = vi.fn();
  const onIncrement = vi.fn();

  const { container } = render(
    <StepperField
      onKeyDown={onKeyDown}
      onDecrement={onDecrement}
      onIncrement={onIncrement}
    />,
  );

  const input = container.querySelector("input") as HTMLInputElement;

  fireEvent.keyDown(input, { key: "ArrowUp" });
  fireEvent.keyDown(input, { key: "ArrowDown" });

  expect(onDecrement).toHaveBeenCalledOnce();
  expect(onIncrement).toHaveBeenCalledOnce();
  expect(onKeyDown).toHaveBeenCalledTimes(2);
});

test("it should leave the arrow keys to a number input", () => {
  const onIncrement = vi.fn();

  const { container } = render(
    <StepperField type="number" onIncrement={onIncrement} />,
  );

  const input = container.querySelector("input") as HTMLInputElement;

  fireEvent.keyDown(input, { key: "ArrowUp" });

  expect(onIncrement).not.toHaveBeenCalled();
});

test("it should not step when readonly", () => {
  const onIncrement = vi.fn();

  const { container } = render(
    <StepperField readonly onIncrement={onIncrement} />,
  );

  const input = container.querySelector("input") as HTMLInputElement;

  fireEvent.keyDown(input, { key: "ArrowUp" });
  fireEvent.click(screen.getByRole("button", { name: "Increment value" }));

  expect(onIncrement).not.toHaveBeenCalled();
});

test("it should forward the value and the input props", () => {
  const onChange = vi.fn();

  const { container } = render(
    <StepperField
      value="12,50"
      role="spinbutton"
      inputMode="decimal"
      onChange={onChange}
    />,
  );

  const input = container.querySelector("input") as HTMLInputElement;

  fireEvent.change(input, { target: { value: "13,00" } });

  expect(input.value).toBe("12,50");
  expect(onChange).toHaveBeenCalledOnce();
  expect(input.getAttribute("role")).toBe("spinbutton");
  expect(input.getAttribute("inputmode")).toBe("decimal");
});

test("it should place decrement before the input when split", () => {
  const { container } = render(<StepperField controlVariant="split" />);

  const input = container.querySelector("input");
  const increment = screen.getByRole("button", { name: "Increment value" });
  const decrement = screen.getByRole("button", { name: "Decrement value" });

  expect(decrement.compareDocumentPosition(input!)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
  expect(input!.compareDocumentPosition(increment)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
});

test("it should read its own registry config apart from NumberField", () => {
  render(
    <BridgeUIProvider
      components={{
        NumberField: {
          defaultProps: { controlVariant: "split" },
          classes: { increment: "number-increment" },
        },
        StepperField: {
          defaultProps: { controlVariant: "inline" },
          classes: { increment: "stepper-increment" },
        },
      }}
    >
      <NumberField />
      <StepperField />
    </BridgeUIProvider>,
  );

  const [number, stepper] = screen.getAllByRole("button", {
    name: "Increment value",
  });

  expect(number.querySelector(".lucide-plus")).not.toBeNull();
  expect(number.classList.contains("number-increment")).toBe(true);
  expect(stepper.classList.contains("number-increment")).toBe(false);
  expect(stepper.classList.contains("stepper-increment")).toBe(true);
  expect(stepper.querySelector(".lucide-chevron-up")).not.toBeNull();
});

test("it should not step when onKeyDown prevents the default", () => {
  const onIncrement = vi.fn();

  const { container } = render(
    <StepperField
      onIncrement={onIncrement}
      onKeyDown={(event) => event.preventDefault()}
    />,
  );

  const input = container.querySelector("input") as HTMLInputElement;

  fireEvent.keyDown(input, { key: "ArrowUp" });

  expect(onIncrement).not.toHaveBeenCalled();
});
