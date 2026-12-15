// ** External Imports
import { h } from "vue";

// ** Local Imports
import { Switch } from "@/Components/Switch";
import { SwitchGroup } from "@/Components/SwitchGroup";

test("it should toggle a child switch", () => {
  cy.mount(SwitchGroup, {
    slots: {
      default: () => [
        h("legend", "Notifications"),
        h(Switch, { value: "orders", endLabel: "Orders" }),
      ],
    },
  });

  cy.contains("Orders").click();
  cy.get('input[type="checkbox"]').should("be.checked");
});

test("it should toggle from the card padding", () => {
  cy.mount(SwitchGroup, {
    props: { variant: "card" },
    slots: {
      default: () => h(Switch, { value: "orders", endLabel: "Orders" }),
    },
  });

  cy.get(".group\\/form-control").click(5, 5);
  cy.get('input[role="switch"]').should("be.checked");
});

for (const variant of ["card", "default"] as const) {
  test(`it should keep labels adjacent and render ${variant} borders`, () => {
    cy.mount(SwitchGroup, {
      props: { variant },
      slots: {
        default: () => [
          h(Switch, { value: "start", startLabel: "Start" }),
          h(Switch, { value: "end", endLabel: "End" }),
        ],
      },
    });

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
