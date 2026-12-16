// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { Switch } from "@/Components/Switch";
import { SwitchGroup } from "@/Components/SwitchGroup";
import { BridgeUIProvider } from "@/Provider";

test("it should render setting switches and their descriptions", () => {
  render(
    <SwitchGroup>
      <legend>Notifications</legend>
      <Switch value="orders" endLabel="Orders" description="Order updates" />
      <Switch disabled value="stock" endLabel="Stock" />
    </SwitchGroup>,
  );

  expect(screen.getByText("Order updates")).toBeTruthy();
  expect(screen.getByRole("switch", { name: "Orders" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "Notifications" })).toBeTruthy();
});

test("it should preserve label placement and omit dividers in both variants", () => {
  const { rerender } = render(
    <SwitchGroup>
      <Switch value="start" startLabel="Start" />
      <Switch value="end" endLabel="End" />
    </SwitchGroup>,
  );
  const end = screen.getByRole("switch", { name: "End" });
  const start = screen.getByRole("switch", { name: "Start" });

  const endRow = end.parentElement?.parentElement;
  const startRow = start.parentElement?.parentElement;

  const options = [startRow?.parentElement, endRow?.parentElement];

  expect(endRow?.lastElementChild?.textContent).toBe("End");
  expect(startRow?.firstElementChild?.textContent).toBe("Start");
  expect(endRow?.classList.contains("justify-between")).toBe(false);
  expect(startRow?.classList.contains("justify-between")).toBe(false);

  for (const option of options) {
    expect(option?.classList.contains("border-b")).toBe(false);
    expect(option?.classList.contains("last:border-b-0")).toBe(false);
  }

  rerender(
    <SwitchGroup variant="card">
      <Switch value="start" startLabel="Start" />
      <Switch value="end" endLabel="End" />
    </SwitchGroup>,
  );

  for (const option of options) {
    expect(option?.classList.contains("border")).toBe(true);
    expect(option?.classList.contains("last:border-b-0")).toBe(false);
  }
});

test("it should apply child row customization", () => {
  render(
    <SwitchGroup>
      <Switch
        value="orders"
        endLabel="Orders"
        customProps={{ row: { className: "justify-end" } }}
      />
    </SwitchGroup>,
  );

  const row = screen.getByRole("switch").parentElement?.parentElement;

  expect(row?.classList.contains("justify-end")).toBe(true);
});

test("it should emit enabled switch values in option order", () => {
  const onChange = vi.fn();

  render(
    <SwitchGroup value={[]} onChange={onChange}>
      <Switch value="orders" endLabel="Orders" />
      <Switch disabled value="stock" endLabel="Stock" />
    </SwitchGroup>,
  );
  fireEvent.click(screen.getByRole("switch", { name: /Orders/ }));

  expect(onChange).toHaveBeenCalledWith(["orders"]);
});

test("it should preserve option order when a child becomes disabled", () => {
  const onChange = vi.fn();
  const { rerender } = render(
    <SwitchGroup onChange={onChange} value={["third", "first"]}>
      <Switch value="first" endLabel="First" />
      <Switch value="second" endLabel="Second" />
      <Switch value="third" endLabel="Third" />
    </SwitchGroup>,
  );

  rerender(
    <SwitchGroup onChange={onChange} value={["third", "first"]}>
      <Switch disabled value="first" endLabel="First" />
      <Switch value="second" endLabel="Second" />
      <Switch value="third" endLabel="Third" />
    </SwitchGroup>,
  );
  fireEvent.click(screen.getByRole("switch", { name: "Second" }));

  expect(onChange).toHaveBeenCalledWith(["first", "second", "third"]);
});

test("it should unregister an option when its value changes", () => {
  const onChange = vi.fn();
  const { rerender } = render(
    <SwitchGroup onChange={onChange} value={["first", "third"]}>
      <Switch value="first" endLabel="First" />
      <Switch value="second" endLabel="Second" />
      <Switch value="third" endLabel="Third" />
    </SwitchGroup>,
  );

  rerender(
    <SwitchGroup onChange={onChange} value={["first", "third"]}>
      <Switch value="updated" endLabel="First" />
      <Switch value="second" endLabel="Second" />
      <Switch value="third" endLabel="Third" />
    </SwitchGroup>,
  );
  fireEvent.click(screen.getByRole("switch", { name: "Second" }));

  expect(onChange).toHaveBeenCalledWith(["second", "third", "first"]);
});

test("it should preserve the current value when readonly", () => {
  const onChange = vi.fn();

  render(
    <SwitchGroup readonly value={[]} onChange={onChange}>
      <Switch value="orders" endLabel="Orders" />
      <Switch disabled value="stock" endLabel="Stock" />
    </SwitchGroup>,
  );
  fireEvent.click(screen.getByRole("switch", { name: /Orders/ }));

  expect(onChange).not.toHaveBeenCalled();
});

test("it should keep selected values without a rendered option", () => {
  const onChange = vi.fn();

  render(
    <SwitchGroup onChange={onChange} value={["email", "sms"]}>
      <Switch value="email" endLabel="Email" />
      <Switch value="push" endLabel="Push" />
    </SwitchGroup>,
  );
  fireEvent.click(screen.getByLabelText("Push"));

  expect(onChange).toHaveBeenCalledWith(["email", "push", "sms"]);
});

test("it should emit values in the rendered order when an option mounts later", () => {
  const onChange = vi.fn();

  function Example({ showSms }: { showSms: boolean }) {
    return (
      <SwitchGroup onChange={onChange} value={["email", "push"]}>
        <Switch value="email" endLabel="Email" />
        {showSms && <Switch value="sms" endLabel="SMS" />}
        <Switch value="push" endLabel="Push" />
      </SwitchGroup>
    );
  }

  const { rerender } = render(<Example showSms={false} />);
  rerender(<Example showSms />);
  fireEvent.click(screen.getByLabelText("SMS"));

  expect(onChange).toHaveBeenCalledWith(["email", "sms", "push"]);
});

test("it should keep option descriptions when the group is invalid", () => {
  render(
    <SwitchGroup error>
      <Switch value="email" endLabel="Email" description="Daily summary" />
    </SwitchGroup>,
  );
  const input = screen.getByLabelText("Email");

  expect(screen.getByText("Daily summary")).toBeTruthy();
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(input.getAttribute("aria-describedby")).toBe(
    `${input.id}-description`,
  );
});

test("it should use the size configured for the switch inside a group", () => {
  function Example({ grouped }: { grouped: boolean }) {
    const option = <Switch value="email" endLabel="Email" />;

    return (
      <BridgeUIProvider
        components={{ Switch: { defaultProps: { size: "lg" } } }}
      >
        {grouped ? <SwitchGroup>{option}</SwitchGroup> : option}
      </BridgeUIProvider>
    );
  }

  const { rerender } = render(<Example grouped={false} />);
  const expected = screen.getByLabelText("Email").nextElementSibling?.className;
  rerender(<Example grouped />);

  expect(screen.getByLabelText("Email").nextElementSibling?.className).toBe(
    expected,
  );
});

test("it should name the group with its label and mark it as required", () => {
  render(
    <SwitchGroup required label="Type">
      <Switch value="order" endLabel="Order" />
    </SwitchGroup>,
  );
  const group = screen.getByRole("group", { name: /Type/ });

  expect(group.getAttribute("aria-required")).toBeNull();
  expect(group.querySelector("legend")?.textContent).toBe("Type*");
});

test("it should replace the group description with its error message", () => {
  const { rerender } = render(
    <SwitchGroup description="Pick one" errorMessage="Required field">
      <Switch value="order" endLabel="Order" />
    </SwitchGroup>,
  );
  const group = screen.getByRole("group");
  const option = screen.getByRole("switch");
  const description = screen.getByText("Pick one");

  expect(screen.queryByText("Required field")).toBeNull();
  expect(group.getAttribute("aria-describedby")).toBe(description.id);
  expect(option.getAttribute("aria-describedby")).toBe(description.id);

  rerender(
    <SwitchGroup error description="Pick one" errorMessage="Required field">
      <Switch value="order" endLabel="Order" />
    </SwitchGroup>,
  );
  const message = screen.getByText("Required field");

  expect(screen.queryByText("Pick one")).toBeNull();
  expect(group.getAttribute("aria-describedby")).toBe(message.id);
  expect(option.getAttribute("aria-describedby")).toBe(message.id);
});
