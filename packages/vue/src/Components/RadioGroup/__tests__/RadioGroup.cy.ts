// ** External Imports
import { h } from "vue";

// ** Local Imports
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";

test("it should select a child radio when its label is clicked", () => {
  cy.mount(RadioGroup, {
    slots: {
      default: () => [
        h("legend", "Billing"),
        h(Radio, { value: "monthly", endLabel: "Monthly" }),
        h(Radio, { value: "yearly", endLabel: "Yearly" }),
      ],
    },
  });

  cy.contains("Monthly").click();
  cy.get('input[type="radio"]').first().should("be.checked");
});

test("it should select from the card padding", () => {
  cy.mount(RadioGroup, {
    props: { variant: "card" },
    slots: {
      default: () => h(Radio, { value: "monthly", endLabel: "Monthly" }),
    },
  });

  cy.get(".group\\/form-control").click(5, 5);
  cy.get('input[type="radio"]').should("be.checked");
});
