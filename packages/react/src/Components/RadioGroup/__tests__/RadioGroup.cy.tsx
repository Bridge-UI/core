// ** Local Imports
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";

test("it should select an option when its label is clicked", () => {
  cy.mount(
    <RadioGroup label="Billing" defaultValue={null}>
      <Radio value="monthly" endLabel="Monthly" />
      <Radio value="yearly" endLabel="Yearly" />
    </RadioGroup>,
  );

  cy.contains("Monthly").click();
  cy.get('input[type="radio"]').first().should("be.checked");
});
