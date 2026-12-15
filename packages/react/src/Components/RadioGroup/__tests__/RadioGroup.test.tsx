// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { mergeControlGroupOptionProps } from "@/Components/FormControl/controlGroup.utils";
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
  expect(screen.getByRole("group", { name: "Billing" })).toBeTruthy();
  expect(screen.getByRole("radio", { name: "Monthly" })).toBeTruthy();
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

test("it should apply required and disabled states to native radio inputs", () => {
  render(
    <RadioGroup required>
      <Radio value="monthly" endLabel="Monthly" />
      <Radio disabled value="yearly" endLabel="Yearly" />
    </RadioGroup>,
  );

  expect((screen.getAllByRole("radio")[0] as HTMLInputElement).required).toBe(
    true,
  );
  expect((screen.getAllByRole("radio")[1] as HTMLInputElement).disabled).toBe(
    true,
  );
});

test("it should merge option props and deduplicate matching descriptions", () => {
  const result = mergeControlGroupOptionProps(
    { input: { title: "group", "aria-describedby": "shared" } },
    { input: { title: "child", "aria-describedby": "shared" } },
    "group-description",
  );

  expect(result.input.title).toBe("child");
  expect(result.input["aria-describedby"]).toBe("group-description shared");
});
