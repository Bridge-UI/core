// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { Switch } from "@/Components/Switch";
import { SwitchGroup } from "@/Components/SwitchGroup";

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

  expect(onChange).toHaveBeenCalledWith(["second", "third"]);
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
