// ** Local Imports
import { StepperField } from "@/Components/StepperField";

test("it should render a text input with stepper buttons", () => {
  cy.mount(<StepperField aria-label="Amount" />);

  cy.get('input[type="number"]').should("not.exist");
  cy.get('button[aria-label="Increment value"]').should("exist");
  cy.get('button[aria-label="Decrement value"]').should("exist");
});

test("it should call onIncrement when increment button is clicked", () => {
  const onIncrement = cy.stub().as("onIncrement");

  cy.mount(<StepperField aria-label="Amount" onIncrement={onIncrement} />);

  cy.get('button[aria-label="Increment value"]').click();
  cy.get("@onIncrement").should("have.been.calledOnce");
});

test("it should call onDecrement on ArrowDown", () => {
  const onDecrement = cy.stub().as("onDecrement");

  cy.mount(<StepperField aria-label="Amount" onDecrement={onDecrement} />);

  cy.get("input").type("{downArrow}");
  cy.get("@onDecrement").should("have.been.calledOnce");
});

test("it should disable stepper buttons when disabled", () => {
  cy.mount(<StepperField disabled aria-label="Amount" />);

  cy.get('button[aria-label="Increment value"]').should("be.disabled");
  cy.get('button[aria-label="Decrement value"]').should("be.disabled");
});

test("it should render plus and minus icons when split", () => {
  cy.mount(<StepperField aria-label="Amount" controlVariant="split" />);

  cy.get('button[aria-label="Decrement value"] .lucide-minus').should("exist");
  cy.get('button[aria-label="Increment value"] .lucide-plus').should("exist");
});
