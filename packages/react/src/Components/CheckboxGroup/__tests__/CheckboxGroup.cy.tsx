// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";

test("it should toggle a checkbox option", () => {
  cy.mount(
    <CheckboxGroup defaultValue={[]}>
      <legend>Channels</legend>
      <Checkbox value="email" endLabel="Email" />
      <Checkbox value="sms" endLabel="SMS" />
    </CheckboxGroup>,
  );

  cy.contains("Email").click();
  cy.get('input[type="checkbox"]').first().should("be.checked");
});

test("it should toggle from the card padding", () => {
  cy.mount(
    <CheckboxGroup variant="card">
      <Checkbox value="email" endLabel="Email" />
    </CheckboxGroup>,
  );

  cy.get(".group\\/form-control").click(5, 5);
  cy.get('input[type="checkbox"]').should("be.checked");
});
