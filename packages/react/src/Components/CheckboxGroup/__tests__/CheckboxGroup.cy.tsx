// ** External Imports
import { useState } from "react";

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

test("it should inherit the variant and select all from a controlled card", () => {
  function Example() {
    const [selected, setSelected] = useState<(number | string)[]>([]);
    const [variant, setVariant] = useState<"card" | "default">("default");

    return (
      <>
        <button type="button" onClick={() => setVariant("card")}>
          Card
        </button>
        <CheckboxGroup
          value={selected}
          variant={variant}
          onChange={setSelected}
        >
          <Checkbox
            startLabel="Select all"
            checked={selected.length === 2}
            onChange={(event) => {
              setSelected(event.target.checked ? ["email", "sms"] : []);
            }}
          />
          <Checkbox value="email" endLabel="Email" />
          <Checkbox value="sms" endLabel="SMS" />
        </CheckboxGroup>
      </>
    );
  }

  cy.mount(<Example />);
  cy.get(".group\\/form-control").first().should("not.have.class", "border");
  cy.get(".group\\/form-control").first().find("p").should("not.exist");
  cy.contains("button", "Card").click();
  cy.get(".group\\/form-control").first().should("have.class", "border");
  cy.get(".group\\/form-control").first().find("p").should("not.exist");
  cy.get(".group\\/form-control").first().click(5, 5);
  cy.get('input[type="checkbox"]')
    .should("have.length", 3)
    .each(($input) => cy.wrap($input).should("be.checked"));
  cy.get(".group\\/form-control").first().click(5, 5);
  cy.get('input[type="checkbox"]').each(($input) => {
    cy.wrap($input).should("not.be.checked");
  });
});
