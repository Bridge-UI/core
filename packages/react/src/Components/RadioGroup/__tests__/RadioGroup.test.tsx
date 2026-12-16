// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";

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
