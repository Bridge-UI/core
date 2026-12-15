// ** External Imports
import { h } from "vue";

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";

test("it should toggle a child checkbox", () => {
  cy.mount(CheckboxGroup, {
    slots: {
      default: () => [
        h("legend", "Channels"),
        h(Checkbox, { value: "email", endLabel: "Email" }),
        h(Checkbox, { value: "sms", endLabel: "SMS" }),
      ],
    },
  });

  cy.contains("Email").click();
  cy.get('input[type="checkbox"]').first().should("be.checked");
});

test("it should toggle from the card padding", () => {
  cy.mount(CheckboxGroup, {
    props: { variant: "card" },
    slots: {
      default: () => h(Checkbox, { value: "email", endLabel: "Email" }),
    },
  });

  cy.get(".group\\/form-control").click(5, 5);
  cy.get('input[type="checkbox"]').should("be.checked");
});
