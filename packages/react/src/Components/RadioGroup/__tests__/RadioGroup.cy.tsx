// ** Local Imports
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";

test("it should select an option when its label is clicked", () => {
  cy.mount(
    <RadioGroup defaultValue={null}>
      <legend>Billing</legend>
      <Radio value="monthly" endLabel="Monthly" />
      <Radio value="yearly" endLabel="Yearly" />
    </RadioGroup>,
  );

  cy.contains("Monthly").click();
  cy.get('input[type="radio"]').first().should("be.checked");
});

test("it should select from the card padding", () => {
  cy.mount(
    <RadioGroup variant="card">
      <Radio value="monthly" endLabel="Monthly" />
    </RadioGroup>,
  );

  cy.get(".group\\/form-control").click(5, 5);
  cy.get('input[type="radio"]').should("be.checked");
});
