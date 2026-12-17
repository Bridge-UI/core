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

test("it should place the legend above the options and the message below", () => {
  cy.mount(RadioGroup, {
    props: {
      error: true,
      label: "Type",
      required: true,
      errorMessage: "Required field",
    },
    slots: {
      default: () =>
        h("div", { class: "flex flex-col gap-2" }, [
          h(Radio, { value: "order", endLabel: "Order" }),
          h(Radio, { value: "shipping", endLabel: "Shipping" }),
        ]),
    },
  });

  cy.get("legend").should("be.visible").and("have.text", "Type*");
  cy.contains("p", "Required field").should("be.visible");
  cy.get("legend, .group\\/form-control, p").then(($parts) => {
    const tops = $parts
      .toArray()
      .map((part) => part.getBoundingClientRect().top);

    expect(tops).to.have.length(4);
    expect(tops).to.deep.equal([...tops].sort((a, b) => a - b));
  });
});
