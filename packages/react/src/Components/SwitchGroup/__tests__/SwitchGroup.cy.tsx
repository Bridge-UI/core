// ** Local Imports
import { Switch } from "@/Components/Switch";
import { SwitchGroup } from "@/Components/SwitchGroup";

test("it should toggle a setting when its label is clicked", () => {
  cy.mount(
    <SwitchGroup defaultValue={[]} label="Notifications">
      <Switch value="orders" endLabel="Orders" />
    </SwitchGroup>,
  );

  cy.contains("Orders").click();
  cy.get('input[type="checkbox"]').should("be.checked");
});
