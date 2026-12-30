// ** External Imports
import { useState } from "react";

// ** Local Imports
import { Select } from "@/Components/Select";

const options = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
];

function SelectDemo({
  clearable,
  initialValue = "",
}: {
  clearable?: boolean;
  initialValue?: string | string[];
}) {
  const [value, setValue] = useState(initialValue);

  return (
    <Select
      label="Fruit"
      value={value}
      options={options}
      onChange={setValue}
      clearable={clearable}
    />
  );
}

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
  cy.mount(<Select options={options} aria-label="Fruit" />);

  cy.get('[role="combobox"]').should("exist");
  cy.get(".w-full").should("exist");
});

test("it should render a label when label prop is provided", () => {
  cy.mount(<Select label="Fruit" options={options} />);

  cy.contains("Fruit").should("be.visible");
});

test("it should open the listbox when the field is clicked", () => {
  cy.mount(<Select options={options} aria-label="Fruit" />);

  cy.get(".group\\/field").click();
  cy.get('[role="listbox"]').should("exist");
  cy.contains("Apple").should("be.visible");
});

test("it should select an option", () => {
  cy.mount(<SelectDemo />);

  cy.get(".group\\/field").click();
  cy.contains("Banana").click();
  cy.get('[role="combobox"]').should("have.value", "Banana");
});

test("it should show the selected value", () => {
  cy.mount(<SelectDemo initialValue="apple" />);

  cy.get('[role="combobox"]').should("have.value", "Apple");
});

test("it should clear the selection", () => {
  cy.mount(<SelectDemo clearable initialValue="apple" />);

  cy.get('[aria-label="Clear selection"]').click();
  cy.get('[role="combobox"]').should("have.value", "");
});

test("it should scroll the list to the option highlighted with the keyboard", () => {
  cy.mount(<Select aria-label="Fruit" options={manyOptions} />);

  cy.get('[role="combobox"]').click();
  cy.get('[role="listbox"]').should("exist");

  cy.get('[role="combobox"]').type("{downArrow}".repeat(20));
  expectHighlightedInView("Option 19");

  cy.get('[role="combobox"]').type("{upArrow}".repeat(15));
  expectHighlightedInView("Option 4");
});

test("it should open the list at the selected option", () => {
  cy.mount(<Select value="40" aria-label="Fruit" options={manyOptions} />);

  cy.get('[role="combobox"]').click();
  expectHighlightedInView("Option 40");
});
