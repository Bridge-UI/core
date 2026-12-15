// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";

test("it should toggle a checkbox option", () => {
  cy.mount(
    <CheckboxGroup label="Channels" defaultValue={[]}>
      <Checkbox value="email" endLabel="Email" />
      <Checkbox value="sms" endLabel="SMS" />
    </CheckboxGroup>,
  );

  cy.contains("Email").click();
  cy.get('input[type="checkbox"]').first().should("be.checked");
});
