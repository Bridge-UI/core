// ** External Imports
import { h } from "vue";

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";

test("it should toggle a child checkbox", () => {
  cy.mount(CheckboxGroup, {
    props: { label: "Channels" },
    slots: {
      default: () => [
        h(Checkbox, { value: "email", endLabel: "Email" }),
        h(Checkbox, { value: "sms", endLabel: "SMS" }),
      ],
    },
  });

  cy.contains("Email").click();
  cy.get('input[type="checkbox"]').first().should("be.checked");
});
