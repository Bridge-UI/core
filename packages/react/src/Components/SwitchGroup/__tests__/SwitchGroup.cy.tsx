// ** Local Imports
import { Switch } from "@/Components/Switch";
import { SwitchGroup } from "@/Components/SwitchGroup";

test("it should toggle a setting when its label is clicked", () => {
  cy.mount(
    <SwitchGroup defaultValue={[]}>
      <legend>Notifications</legend>
      <Switch value="orders" endLabel="Orders" />
    </SwitchGroup>,
  );

  cy.contains("Orders").click();
  cy.get('input[type="checkbox"]').should("be.checked");
});

test("it should toggle from the card padding", () => {
  cy.mount(
    <SwitchGroup variant="card">
      <Switch value="orders" endLabel="Orders" />
    </SwitchGroup>,
  );

  cy.get(".group\\/form-control").click(5, 5);
  cy.get('input[role="switch"]').should("be.checked");
});

for (const variant of ["card", "default"] as const) {
  test(`it should keep labels adjacent and render ${variant} borders`, () => {
    cy.mount(
      <SwitchGroup variant={variant}>
        <Switch value="start" startLabel="Start" />
        <Switch value="end" endLabel="End" />
      </SwitchGroup>,
    );

    cy.get(".group\\/form-control").each(($option) => {
      expect($option.css("border-bottom-width")).to.equal(
        variant === "card" ? "1px" : "0px",
      );
    });

    cy.get('input[role="switch"]')
      .eq(0)
      .parent()
      .then(($control) => {
        cy.contains("label", "Start").then(($label) => {
          const gap =
            $control[0].getBoundingClientRect().left -
            $label[0].getBoundingClientRect().right;

          expect(gap).to.be.within(0, 12);
        });
      });

    cy.get('input[role="switch"]')
      .eq(1)
      .parent()
      .then(($control) => {
        cy.contains("label", "End").then(($label) => {
          const gap =
            $label[0].getBoundingClientRect().left -
            $control[0].getBoundingClientRect().right;

          expect(gap).to.be.within(0, 12);
        });
      });
  });
}
