// ** Local Imports
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";

test("it should select an option when its label is clicked", () => {
  cy.mount(
    <RadioGroup defaultValue={null}>
      <legend>Billing</legend>
      <Radio value="monthly" endLabel="Monthly" />
      <Radio value="yearly" endLabel="Yearly" />
    </RadioGroup>,
  );

  cy.contains("Monthly").click();
  cy.get('input[type="radio"]').first().should("be.checked");
});

test("it should select from the card padding", () => {
  cy.mount(
    <RadioGroup variant="card">
      <Radio value="monthly" endLabel="Monthly" />
    </RadioGroup>,
  );

  cy.get(".group\\/form-control").click(5, 5);
  cy.get('input[type="radio"]').should("be.checked");
});

test("it should place the legend above the options and the message below", () => {
  cy.mount(
    <RadioGroup error required label="Type" errorMessage="Required field">
      <div className="flex flex-col gap-2">
        <Radio value="order" endLabel="Order" />
        <Radio value="shipping" endLabel="Shipping" />
      </div>
    </RadioGroup>,
  );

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
