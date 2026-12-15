// ** External Imports
import { h } from "vue";

// ** Local Imports
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";

test("it should select a child radio when its label is clicked", () => {
  cy.mount(RadioGroup, {
    props: { label: "Billing" },
    slots: {
      default: () => [
        h(Radio, { value: "monthly", endLabel: "Monthly" }),
        h(Radio, { value: "yearly", endLabel: "Yearly" }),
      ],
    },
  });

  cy.contains("Monthly").click();
  cy.get('input[type="radio"]').first().should("be.checked");
});
