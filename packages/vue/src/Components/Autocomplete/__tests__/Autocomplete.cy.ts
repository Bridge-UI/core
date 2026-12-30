// ** Local Imports
import { Autocomplete } from "@/Components/Autocomplete";

const options = [
  { label: "Active", value: "active" },
  { label: "Pending", value: "pending" },
];

const manyOptions = Array.from({ length: 50 }, (_, index) => {
  return { value: `${index}`, label: `Option ${index}` };
});

/**
 * Checks that the highlighted option is inside the visible area of the list.
 */
function expectHighlightedInView(label: string) {
  cy.get('[role="combobox"]')
    .invoke("attr", "aria-activedescendant")
    .then((id) => {
      cy.get(`[id="${id}"]`).should(($option) => {
        const option = $option[0].getBoundingClientRect();
        const area = $option
          .closest(".overflow-y-auto")[0]
          .getBoundingClientRect();

        expect($option.text().trim()).to.equal(label);
        expect($option.attr("role")).to.equal("option");
        expect(option.top).to.be.at.least(area.top - 1);
        expect(option.bottom).to.be.at.most(area.bottom + 1);
      });
    });
}

test("it should render with default props", () => {
  cy.mount(Autocomplete, {
    props: { options },
    attrs: { "aria-label": "Status" },
  });

  cy.get('[role="combobox"]').should("exist");
  cy.get(".w-full").should("exist");
});

test("it should render a label when label prop is provided", () => {
  cy.mount(Autocomplete, {
    props: { options, label: "Status" },
  });

  cy.contains("Status").should("be.visible");
});

test("it should open the listbox when the field is clicked", () => {
  cy.mount(Autocomplete, {
    props: { options },
    attrs: { "aria-label": "Status" },
  });

  cy.get(".group\\/field").click();
  cy.get('[role="listbox"]').should("exist");
  cy.contains("Active").should("be.visible");
});

test("it should select an option", () => {
  cy.mount(Autocomplete, {
    attrs: { "aria-label": "Status" },
    props: {
      options,
      modelValue: undefined,
      "onUpdate:modelValue": cy.stub().as("onUpdate"),
    },
  });

  cy.get(".group\\/field").click();
  cy.contains("Pending").click();
  cy.get("@onUpdate").should("have.been.calledWith", "pending");
});

test("it should show the selected value", () => {
  cy.mount(Autocomplete, {
    props: {
      options,
      modelValue: "active",
    },
  });

  cy.get('[role="combobox"]').should("have.value", "Active");
});

test("it should clear the selection", () => {
  cy.mount(Autocomplete, {
    props: {
      options,
      clearable: true,
      modelValue: "active",
      "onUpdate:modelValue": cy.stub().as("onUpdate"),
    },
  });

  cy.get('[aria-label="Clear selection"]').click();
  cy.get("@onUpdate").should("have.been.calledOnceWith", "");
});

test("it should scroll the list to the option highlighted with the keyboard", () => {
  cy.mount(Autocomplete, {
    props: { options: manyOptions },
    attrs: { "aria-label": "Status" },
  });

  cy.get('[role="combobox"]').click();
  cy.get('[role="listbox"]').should("exist");

  cy.get('[role="combobox"]').type("{downArrow}".repeat(20));
  expectHighlightedInView("Option 19");

  cy.get('[role="combobox"]').type("{upArrow}".repeat(15));
  expectHighlightedInView("Option 4");
});

test("it should open the list at the selected option", () => {
  cy.mount(Autocomplete, {
    attrs: { "aria-label": "Status" },
    props: { modelValue: "40", options: manyOptions },
  });

  cy.get('[role="combobox"]').click();
  expectHighlightedInView("Option 40");
});
