// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";

test("it should render a labeled group and preserve the option order", () => {
  render(
    <CheckboxGroup label="Channels" value={["sms", "email"]}>
      <Checkbox value="email" endLabel="Email" />
      <Checkbox value="sms" endLabel="SMS" />
      <Checkbox disabled value="push" endLabel="Push" />
    </CheckboxGroup>,
  );

  expect(screen.getAllByRole("checkbox")).toHaveLength(3);
  expect(screen.getByRole("group", { name: "Channels" })).toBeTruthy();
  expect((screen.getAllByRole("checkbox")[0] as HTMLInputElement).checked).toBe(
    true,
  );
});

test("it should preserve custom class precedence when class values repeat", () => {
  render(
    <CheckboxGroup
      className="p-4"
      label="Channels"
      classes={{ root: "p-4" }}
      customProps={{ fieldset: { className: "p-2" } }}
    />,
  );
  const group = screen.getByRole("group", { name: "Channels" });

  expect(group.classList.contains("p-2")).toBe(false);
  expect(group.classList.contains("p-4")).toBe(true);
});

test("it should allow custom option classes to override the orientation", () => {
  const { container } = render(
    <CheckboxGroup
      classes={{
        options:
          "grid grid-cols-1 sm:grid-cols-[repeat(var(--bridge-control-group-columns),minmax(0,1fr))]",
      }}
    />,
  );
  const options = container.querySelector("[data-variant]");

  expect(options?.classList.contains("flex")).toBe(false);
  expect(options?.classList.contains("grid")).toBe(true);
});

test("it should emit selected values in option order", () => {
  const onChange = vi.fn();

  render(
    <CheckboxGroup value={["sms"]} onChange={onChange}>
      <Checkbox value="email" endLabel="Email" />
      <Checkbox value="sms" endLabel="SMS" />
      <Checkbox disabled value="push" endLabel="Push" />
    </CheckboxGroup>,
  );
  fireEvent.click(screen.getByRole("checkbox", { name: "Email" }));

  expect(onChange).toHaveBeenCalledWith(["email", "sms"]);
});

test("it should preserve option order when a child becomes disabled", () => {
  const onChange = vi.fn();
  const { rerender } = render(
    <CheckboxGroup onChange={onChange} value={["third", "first"]}>
      <Checkbox value="first" endLabel="First" />
      <Checkbox value="second" endLabel="Second" />
      <Checkbox value="third" endLabel="Third" />
    </CheckboxGroup>,
  );

  rerender(
    <CheckboxGroup onChange={onChange} value={["third", "first"]}>
      <Checkbox disabled value="first" endLabel="First" />
      <Checkbox value="second" endLabel="Second" />
      <Checkbox value="third" endLabel="Third" />
    </CheckboxGroup>,
  );
  fireEvent.click(screen.getByRole("checkbox", { name: "Second" }));

  expect(onChange).toHaveBeenCalledWith(["first", "second", "third"]);
});

test("it should update disabled and removed options before selecting all", () => {
  const onChange = vi.fn();
  const { rerender } = render(
    <CheckboxGroup value={[]} onChange={onChange} selectAll="Select all">
      <Checkbox value="first" endLabel="First" />
      <Checkbox value="second" endLabel="Second" />
      <Checkbox value="third" endLabel="Third" />
    </CheckboxGroup>,
  );

  rerender(
    <CheckboxGroup value={[]} onChange={onChange} selectAll="Select all">
      <Checkbox disabled value="first" endLabel="First" />
      <Checkbox value="third" endLabel="Third" />
    </CheckboxGroup>,
  );
  fireEvent.click(screen.getByRole("checkbox", { name: "Select all" }));

  expect(onChange).toHaveBeenCalledWith(["third"]);
});

test("it should disable unchecked options at the maximum", () => {
  render(
    <CheckboxGroup max={1} value={["email"]}>
      <Checkbox value="email" endLabel="Email" />
      <Checkbox value="sms" endLabel="SMS" />
      <Checkbox value="push" endLabel="Push" />
    </CheckboxGroup>,
  );

  expect(
    (screen.getAllByRole("checkbox")[0] as HTMLInputElement).disabled,
  ).toBe(false);
  expect(
    (screen.getAllByRole("checkbox")[1] as HTMLInputElement).disabled,
  ).toBe(true);
  expect(
    (screen.getAllByRole("checkbox")[2] as HTMLInputElement).disabled,
  ).toBe(true);
});

test("it should inherit group size and color unless a child overrides them", () => {
  const { container } = render(
    <CheckboxGroup size="lg" color="secondary">
      <Checkbox value="email" endLabel="Email" />
      <Checkbox size="sm" value="sms" endLabel="SMS" color="success" />
    </CheckboxGroup>,
  );
  const inputs = container.querySelectorAll('input[type="checkbox"]');
  const firstLabel = inputs[0]?.parentElement;
  const secondLabel = inputs[1]?.parentElement;

  expect(firstLabel?.classList.contains("ring-secondary-500/30")).toBe(true);
  expect(secondLabel?.classList.contains("ring-success-500/30")).toBe(true);
  expect(firstLabel?.querySelector("span")?.classList.contains("w-6")).toBe(
    true,
  );
  expect(secondLabel?.querySelector("span")?.classList.contains("w-4")).toBe(
    true,
  );
});

test("it should select all enabled options from the select-all checkbox", () => {
  render(
    <CheckboxGroup defaultValue={[]} selectAll="Select all">
      <Checkbox value="email" endLabel="Email" />
      <Checkbox value="sms" endLabel="SMS" />
      <Checkbox disabled value="push" endLabel="Push" />
    </CheckboxGroup>,
  );
  fireEvent.click(screen.getByRole("checkbox", { name: "Select all" }));

  expect(
    (screen.getByRole("checkbox", { name: "Email" }) as HTMLInputElement)
      .checked,
  ).toBe(true);
  expect(
    (screen.getByRole("checkbox", { name: "Push" }) as HTMLInputElement)
      .checked,
  ).toBe(false);
});
