// ** External Imports
import { cleanup, render, screen } from "@testing-library/react";
import { User } from "lucide-react";
import { afterEach, expect, test } from "vitest";

// ** Local Imports
import { ToggleGroup } from "@/Components/ToggleGroup";
import { ToggleItem } from "@/Components/ToggleItem";

afterEach(() => {
  cleanup();
});

test("it should render a radio button with aria attributes", () => {
  render(
    <ToggleGroup defaultValue="a" aria-label="Options">
      <ToggleItem value="a">Alpha</ToggleItem>
    </ToggleGroup>,
  );

  const toggle = screen.getByRole("radio", { name: "Alpha" });

  expect(toggle.getAttribute("tabindex")).toBe("0");
  expect(toggle.hasAttribute("aria-pressed")).toBe(false);
  expect(toggle.getAttribute("aria-checked")).toBe("true");
});

test("it should set only aria-pressed when multiple is set", () => {
  render(
    <ToggleGroup multiple defaultValue={["a"]} aria-label="Options">
      <ToggleItem value="a">Alpha</ToggleItem>
      <ToggleItem value="b">Beta</ToggleItem>
    </ToggleGroup>,
  );

  const beta = screen.getByRole("button", { name: "Beta" });
  const alpha = screen.getByRole("button", { name: "Alpha" });

  expect(beta.hasAttribute("aria-checked")).toBe(false);
  expect(alpha.hasAttribute("aria-checked")).toBe(false);
  expect(alpha.getAttribute("aria-pressed")).toBe("true");
  expect(beta.getAttribute("aria-pressed")).toBe("false");
});

test("it should render a leading icon when startIcon is set", () => {
  const { container } = render(
    <ToggleGroup defaultValue="a" aria-label="Options">
      <ToggleItem value="a" startIcon={User} aria-label="User" />
    </ToggleGroup>,
  );

  expect(container.querySelector("svg")).toBeTruthy();
  expect(screen.getByRole("radio", { name: "User" }).className).toContain(
    "gap-",
  );
});

test("it should fit content by default and stretch when full", () => {
  const { rerender } = render(
    <ToggleGroup defaultValue="a" aria-label="Options">
      <ToggleItem value="a">Alpha</ToggleItem>
      <ToggleItem value="b">Beta</ToggleItem>
    </ToggleGroup>,
  );

  expect(screen.getByRole("radiogroup").className).toContain("w-fit");
  expect(screen.getByRole("radiogroup").className).not.toContain("w-full");

  rerender(
    <ToggleGroup full defaultValue="a" aria-label="Options">
      <ToggleItem value="a">Alpha</ToggleItem>
      <ToggleItem value="b">Beta</ToggleItem>
    </ToggleGroup>,
  );

  expect(screen.getByRole("radiogroup").className).toContain("w-full");
  expect(screen.getByRole("radio", { name: "Alpha" }).className).toContain(
    "flex-1",
  );
});
