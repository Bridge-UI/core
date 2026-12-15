// ** External Imports
import { h } from "vue";

// ** Local Imports
import { Switch } from "@/Components/Switch";
import { SwitchGroup } from "@/Components/SwitchGroup";

test("it should toggle a child switch", () => {
  cy.mount(SwitchGroup, {
    props: { label: "Notifications" },
    slots: {
      default: () => [h(Switch, { value: "orders", endLabel: "Orders" })],
    },
  });

  cy.contains("Orders").click();
  cy.get('input[type="checkbox"]').should("be.checked");
});
