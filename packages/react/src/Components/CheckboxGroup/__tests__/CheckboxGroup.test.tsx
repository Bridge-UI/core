// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";
import { BridgeUIProvider } from "@/Provider";

test("it should use the checkbox registry variant when the group does not specify one", () => {
  render(
    <BridgeUIProvider
      components={{
        Checkbox: {
          defaultProps: { variant: "card" },
        },
      }}
    >
      <CheckboxGroup>
        <Checkbox value="email" endLabel="Email" />
      </CheckboxGroup>
    </BridgeUIProvider>,
  );
  const option = screen.getByRole("checkbox").closest(".group\\/form-control");

  expect(option?.querySelector("p")).toBeNull();
  expect(option?.classList.contains("border")).toBe(true);
});

test("it should resolve error message visibility from the variant and explicit props", () => {
  const { rerender } = render(
    <CheckboxGroup variant="default">
      <Checkbox error endLabel="Default" errorMessage="Required" />
      <Checkbox
        error
        endLabel="Shown"
        errorMessage="Visible"
        hideErrorMessage={false}
      />
      <Checkbox
        error
        hideErrorMessage
        endLabel="Hidden"
        errorMessage="Hidden error"
      />
    </CheckboxGroup>,
  );

  expect(screen.queryByText("Visible")).toBeTruthy();
  expect(screen.queryByText("Required")).toBeTruthy();
  expect(screen.queryByText("Hidden error")).toBeNull();
  rerender(
    <CheckboxGroup variant="card">
      <Checkbox error endLabel="Default" errorMessage="Required" />
      <Checkbox
        error
        endLabel="Shown"
        errorMessage="Visible"
        hideErrorMessage={false}
      />
      <Checkbox
        error
        hideErrorMessage
        endLabel="Hidden"
        errorMessage="Hidden error"
      />
    </CheckboxGroup>,
  );
  expect(screen.queryByText("Visible")).toBeTruthy();
  expect(screen.queryByText("Required")).toBeTruthy();
  expect(screen.queryByText("Hidden error")).toBeNull();
});

test("it should ignore the configured error message visibility inside a group", () => {
  render(
    <BridgeUIProvider
      components={{ Checkbox: { defaultProps: { hideErrorMessage: false } } }}
    >
      <Checkbox endLabel="Outside" />
      <CheckboxGroup>
        <Checkbox endLabel="Plain" />
        <Checkbox error endLabel="Message" errorMessage="Required" />
      </CheckboxGroup>
    </BridgeUIProvider>,
  );
  const [outside, plain] = screen.getAllByRole("checkbox").map((checkbox) => {
    return checkbox.closest(".group\\/form-control");
  });

  expect(plain?.querySelector("p")).toBeNull();
  expect(outside?.querySelector("p")).toBeTruthy();
  expect(screen.queryByText("Required")).toBeTruthy();
});

test("it should reserve error space only for options with an error message", () => {
  const { rerender } = render(
    <CheckboxGroup variant="default">
      <Checkbox endLabel="Plain" />
      <Checkbox endLabel="Message" errorMessage="Required" />
    </CheckboxGroup>,
  );
  const plain = screen
    .getByRole("checkbox", { name: "Plain" })
    .closest(".group\\/form-control");
  const message = screen
    .getByRole("checkbox", { name: "Message" })
    .closest(".group\\/form-control");

  expect(plain?.querySelector("p")).toBeNull();
  expect(message?.querySelector("p")).toBeTruthy();

  rerender(
    <CheckboxGroup variant="card">
      <Checkbox endLabel="Plain" />
      <Checkbox endLabel="Message" errorMessage="Required" />
    </CheckboxGroup>,
  );

  expect(plain?.querySelector("p")).toBeNull();
  expect(message?.querySelector("p")).toBeTruthy();
});

test("it should render a labeled group and preserve the option order", () => {
  render(
    <CheckboxGroup value={["sms", "email"]}>
      <legend>Channels</legend>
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

test("it should apply layout classes to the fieldset", () => {
  render(
    <CheckboxGroup className="grid p-4">
      <legend>Channels</legend>
    </CheckboxGroup>,
  );
  const group = screen.getByRole("group", { name: "Channels" });

  expect(group.tagName).toBe("FIELDSET");
  expect(group.classList.contains("p-4")).toBe(true);
  expect(group.classList.contains("grid")).toBe(true);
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

  expect(secondLabel?.classList.contains("ring-success-500/30")).toBe(true);
  expect(firstLabel?.classList.contains("ring-secondary-500/30")).toBe(true);
  expect(firstLabel?.querySelector("span")?.classList.contains("w-6")).toBe(
    true,
  );
  expect(secondLabel?.querySelector("span")?.classList.contains("w-4")).toBe(
    true,
  );
});

test("it should allow a controlled checkbox without a value to select all", () => {
  function Example() {
    const [selected, setSelected] = useState<(number | string)[]>(["email"]);

    return (
      <CheckboxGroup value={selected} onChange={setSelected}>
        <Checkbox
          endLabel="Select all"
          checked={selected.length === 2}
          indeterminate={selected.length === 1}
          onChange={(event) => {
            setSelected(event.target.checked ? ["email", "sms"] : []);
          }}
        />
        <Checkbox value="email" endLabel="Email" />
        <Checkbox value="sms" endLabel="SMS" />
      </CheckboxGroup>
    );
  }

  render(<Example />);
  const selectAll = screen.getByRole("checkbox", { name: "Select all" });
  const sms = screen.getByRole("checkbox", { name: "SMS" });

  expect((selectAll as HTMLInputElement).indeterminate).toBe(true);
  fireEvent.click(selectAll);
  expect((sms as HTMLInputElement).checked).toBe(true);
  fireEvent.click(selectAll);
  expect((sms as HTMLInputElement).checked).toBe(false);
});

test("it should inherit group state and variant without adding a valueless checkbox to selection", () => {
  const onChange = vi.fn();
  const { rerender } = render(
    <CheckboxGroup
      error
      variant="card"
      onChange={onChange}
      aria-describedby="hint"
    >
      <legend>Channels</legend>
      <p id="hint">Choose a channel</p>
      <Checkbox
        endLabel="All"
        customProps={{ input: { "aria-describedby": "extra" } }}
      />
      <Checkbox value="email" endLabel="Email" variant="default" />
    </CheckboxGroup>,
  );
  const all = screen.getByRole("checkbox", { name: "All" });
  const email = screen.getByRole("checkbox", { name: "Email" });
  const option = all.closest(".group\\/form-control");

  expect(all.getAttribute("aria-invalid")).toBe("true");
  expect(option?.classList.contains("border")).toBe(true);
  expect(all.getAttribute("aria-describedby")).toContain("hint");
  expect(all.getAttribute("aria-describedby")).toContain("extra");
  expect(
    email.closest(".group\\/form-control")?.classList.contains("border"),
  ).toBe(false);
  fireEvent.click(all);
  expect(onChange).not.toHaveBeenCalled();

  rerender(
    <CheckboxGroup variant="default">
      <Checkbox endLabel="All" />
    </CheckboxGroup>,
  );
  expect(
    screen
      .getByRole("checkbox", { name: "All" })
      .closest(".group\\/form-control")
      ?.classList.contains("border"),
  ).toBe(false);
});

test("it should keep selected values without a rendered option", () => {
  const onChange = vi.fn();

  render(
    <CheckboxGroup onChange={onChange} value={["email", "sms"]}>
      <Checkbox value="email" endLabel="Email" />
      <Checkbox value="push" endLabel="Push" />
    </CheckboxGroup>,
  );
  fireEvent.click(screen.getByLabelText("Push"));

  expect(onChange).toHaveBeenCalledWith(["email", "push", "sms"]);
});

test("it should emit values in the rendered order when an option mounts later", () => {
  const onChange = vi.fn();

  function Example({ showSms }: { showSms: boolean }) {
    return (
      <CheckboxGroup onChange={onChange} value={["email", "push"]}>
        <Checkbox value="email" endLabel="Email" />
        {showSms && <Checkbox value="sms" endLabel="SMS" />}
        <Checkbox value="push" endLabel="Push" />
      </CheckboxGroup>
    );
  }

  const { rerender } = render(<Example showSms={false} />);
  rerender(<Example showSms />);
  fireEvent.click(screen.getByLabelText("SMS"));

  expect(onChange).toHaveBeenCalledWith(["email", "sms", "push"]);
});

test("it should keep option descriptions when the group is invalid", () => {
  render(
    <CheckboxGroup error>
      <Checkbox value="email" endLabel="Email" description="Daily summary" />
    </CheckboxGroup>,
  );
  const input = screen.getByLabelText("Email");

  expect(screen.getByText("Daily summary")).toBeTruthy();
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(input.getAttribute("aria-describedby")).toBe(
    `${input.id}-description`,
  );
});

test("it should use the size configured for the checkbox inside a group", () => {
  function Example({ grouped }: { grouped: boolean }) {
    const option = <Checkbox value="email" endLabel="Email" />;

    return (
      <BridgeUIProvider
        components={{ Checkbox: { defaultProps: { size: "lg" } } }}
      >
        {grouped ? <CheckboxGroup>{option}</CheckboxGroup> : option}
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

test("it should count values without a rendered option toward the maximum", () => {
  render(
    <CheckboxGroup max={1} value={["legacy"]}>
      <Checkbox value="email" endLabel="Email" />
    </CheckboxGroup>,
  );

  expect((screen.getByLabelText("Email") as HTMLInputElement).disabled).toBe(
    true,
  );
});

test("it should round a fractional maximum down", () => {
  render(
    <CheckboxGroup max={1.5} value={["email"]}>
      <Checkbox value="email" endLabel="Email" />
      <Checkbox value="sms" endLabel="SMS" />
    </CheckboxGroup>,
  );

  expect((screen.getByLabelText("SMS") as HTMLInputElement).disabled).toBe(
    true,
  );
});

test("it should keep every option toggled in the same event", () => {
  const onChange = vi.fn();

  render(
    <CheckboxGroup onChange={onChange}>
      <button
        type="button"
        onClick={() => {
          screen.getAllByRole("checkbox").forEach((input) => input.click());
        }}
      >
        All
      </button>
      <Checkbox value="email" endLabel="Email" />
      <Checkbox value="sms" endLabel="SMS" />
    </CheckboxGroup>,
  );
  fireEvent.click(screen.getByRole("button"));

  expect(onChange).toHaveBeenLastCalledWith(["email", "sms"]);
});

test("it should expose the readonly state only on the options", () => {
  render(
    <CheckboxGroup readonly>
      <Checkbox value="email" endLabel="Email" />
    </CheckboxGroup>,
  );

  expect(screen.getByRole("group").getAttribute("aria-readonly")).toBeNull();
  expect(screen.getByRole("checkbox").getAttribute("aria-readonly")).toBe(
    "true",
  );
});

test("it should name the group with its label and mark it as required", () => {
  render(
    <CheckboxGroup required label="Type">
      <Checkbox value="order" endLabel="Order" />
    </CheckboxGroup>,
  );
  const group = screen.getByRole("group", { name: /Type/ });

  expect(group.getAttribute("aria-required")).toBeNull();
  expect(group.querySelector("legend")?.textContent).toBe("Type*");
});

test("it should replace the group description with its error message", () => {
  const { rerender } = render(
    <CheckboxGroup description="Pick one" errorMessage="Required field">
      <Checkbox value="order" endLabel="Order" />
    </CheckboxGroup>,
  );
  const group = screen.getByRole("group");
  const option = screen.getByRole("checkbox");
  const description = screen.getByText("Pick one");

  expect(screen.queryByText("Required field")).toBeNull();
  expect(group.getAttribute("aria-describedby")).toBe(description.id);
  expect(option.getAttribute("aria-describedby")).toBe(description.id);

  rerender(
    <CheckboxGroup error description="Pick one" errorMessage="Required field">
      <Checkbox value="order" endLabel="Order" />
    </CheckboxGroup>,
  );
  const message = screen.getByText("Required field");

  expect(screen.queryByText("Pick one")).toBeNull();
  expect(group.getAttribute("aria-describedby")).toBe(message.id);
  expect(option.getAttribute("aria-describedby")).toBe(message.id);
});
