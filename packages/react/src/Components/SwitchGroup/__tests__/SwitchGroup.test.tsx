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
    <SwitchGroup label="Notifications">
      <Switch value="orders" endLabel="Orders" description="Order updates" />
      <Switch disabled value="stock" endLabel="Stock" />
    </SwitchGroup>,
  );

  expect(screen.getByText("Order updates")).toBeTruthy();
  expect(screen.getByRole("switch", { name: "Orders" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "Notifications" })).toBeTruthy();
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
