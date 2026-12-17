// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";
import { BridgeUIProvider } from "@/Provider";

test("it should render a fieldset with labeled native radio inputs", () => {
  render(
    <RadioGroup name="billing" aria-describedby="billing-description">
      <legend>Billing</legend>
      <p id="billing-description">Choose a billing period.</p>
      <Radio value="monthly" endLabel="Monthly" />
      <Radio disabled value="yearly" endLabel="Yearly" />
    </RadioGroup>,
  );

  expect(screen.getByText("Choose a billing period.")).toBeTruthy();
  expect(screen.getByRole("radio", { name: "Monthly" })).toBeTruthy();
  expect(screen.getByRole("radiogroup", { name: "Billing" })).toBeTruthy();
  expect((screen.getAllByRole("radio")[0] as HTMLInputElement).name).toBe(
    "billing",
  );
});

test("it should update the selected value when an option is selected", () => {
  const onChange = vi.fn();

  render(
    <RadioGroup value={null} onChange={onChange}>
      <Radio value="monthly" endLabel="Monthly" />
      <Radio value="yearly" endLabel="Yearly" />
    </RadioGroup>,
  );
  fireEvent.click(screen.getByRole("radio", { name: /Monthly/ }));

  expect(onChange).toHaveBeenCalledWith("monthly");
});

test("it should apply the disabled state to native radio inputs", () => {
  render(
    <RadioGroup>
      <Radio value="monthly" endLabel="Monthly" />
      <Radio disabled value="yearly" endLabel="Yearly" />
    </RadioGroup>,
  );
  const [monthly, yearly] = screen.getAllByRole<HTMLInputElement>("radio");

  expect(yearly?.disabled).toBe(true);
  expect(monthly?.disabled).toBe(false);
});

test("it should require a radio without marking its label", () => {
  render(
    <RadioGroup>
      <Radio
        required
        value="monthly"
        endLabel="Monthly"
        customProps={{ endLabel: { required: false } }}
      />
      <Radio value="yearly" endLabel="Yearly" />
    </RadioGroup>,
  );
  const [monthly] = screen.getAllByRole<HTMLInputElement>("radio");

  expect(monthly?.required).toBe(true);
  expect(screen.queryByText("*")).toBeNull();
});

test("it should keep option descriptions when the group is invalid", () => {
  render(
    <RadioGroup error>
      <Radio value="monthly" endLabel="Monthly" description="Billed monthly" />
    </RadioGroup>,
  );

  expect(screen.getByText("Billed monthly")).toBeTruthy();
  expect(screen.getByRole("radio").getAttribute("aria-invalid")).toBe("true");
});

test("it should replace the description with an error message passed to the option", () => {
  render(
    <RadioGroup error>
      <Radio
        value="monthly"
        endLabel="Monthly"
        description="Billed monthly"
        errorMessage="Not available"
      />
      <Radio value="yearly" endLabel="Yearly" description="Billed yearly" />
    </RadioGroup>,
  );

  expect(screen.getByText("Not available")).toBeTruthy();
  expect(screen.getByText("Billed yearly")).toBeTruthy();
  expect(screen.queryByText("Billed monthly")).toBeNull();
});

test("it should expose the readonly state on the group", () => {
  render(
    <RadioGroup readonly>
      <Radio value="monthly" endLabel="Monthly" />
    </RadioGroup>,
  );

  expect(screen.getByRole("radiogroup").getAttribute("aria-readonly")).toBe(
    "true",
  );
});

test("it should name the group with its label and mark it as required", () => {
  render(
    <RadioGroup required label="Type">
      <Radio value="order" endLabel="Order" />
    </RadioGroup>,
  );
  const group = screen.getByRole("radiogroup", { name: /Type/ });

  expect(group.getAttribute("aria-required")).toBe("true");
  expect(group.querySelector("legend")?.textContent).toBe("Type*");
});

test("it should replace the group description with its error message", () => {
  const { rerender } = render(
    <RadioGroup description="Pick one" errorMessage="Required field">
      <Radio value="order" endLabel="Order" />
    </RadioGroup>,
  );
  const group = screen.getByRole("radiogroup");
  const option = screen.getByRole("radio");
  const description = screen.getByText("Pick one");

  expect(screen.queryByText("Required field")).toBeNull();
  expect(group.getAttribute("aria-describedby")).toBe(description.id);
  expect(option.getAttribute("aria-describedby")).toBe(description.id);

  rerender(
    <RadioGroup error description="Pick one" errorMessage="Required field">
      <Radio value="order" endLabel="Order" />
    </RadioGroup>,
  );
  const message = screen.getByText("Required field");

  expect(screen.queryByText("Pick one")).toBeNull();
  expect(group.getAttribute("aria-describedby")).toBe(message.id);
  expect(option.getAttribute("aria-describedby")).toBe(message.id);
});

test("it should keep the description and the ids set on an invalid group without a message", () => {
  render(
    <RadioGroup error description="Pick one" aria-describedby="hint">
      <Radio value="order" endLabel="Order" />
    </RadioGroup>,
  );
  const description = screen.getByText("Pick one");

  expect(screen.getByRole("radiogroup").getAttribute("aria-describedby")).toBe(
    `hint ${description.id}`,
  );
});

test("it should render the slots instead of the label and the message", () => {
  render(
    <RadioGroup
      error
      label="Type"
      errorMessage="Required field"
      slots={{ label: <b>Kind</b>, errorMessage: <i>Pick a kind</i> }}
    >
      <Radio value="order" endLabel="Order" />
    </RadioGroup>,
  );

  expect(screen.queryByText("Type")).toBeNull();
  expect(screen.getByText("Pick a kind")).toBeTruthy();
  expect(screen.queryByText("Required field")).toBeNull();
  expect(screen.getByRole("radiogroup", { name: "Kind" })).toBeTruthy();
});

test("it should size the legend like the options configured in the provider", () => {
  render(
    <BridgeUIProvider components={{ Radio: { defaultProps: { size: "sm" } } }}>
      <RadioGroup label="Type">
        <Radio value="order" endLabel="Order" />
      </RadioGroup>
    </BridgeUIProvider>,
  );

  expect(document.querySelector("legend")?.className).toContain("text-xs");
});
