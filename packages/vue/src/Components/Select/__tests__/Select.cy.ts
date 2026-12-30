// ** Local Imports
import { Select } from "@/Components/Select";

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
  cy.mount(Select, {
    props: { options },
    attrs: { "aria-label": "Status" },
  });

  cy.get('[role="combobox"]').should("exist");
  cy.get(".w-full").should("exist");
});

test("it should render a label when label prop is provided", () => {
  cy.mount(Select, {
    props: { options, label: "Status" },
  });

  cy.contains("Status").should("be.visible");
});

test("it should open the listbox when the field is clicked", () => {
  cy.mount(Select, {
    props: { options },
    attrs: { "aria-label": "Status" },
  });

  cy.get(".group\\/field").click();
  cy.get('[role="listbox"]').should("exist");
  cy.contains("Active").should("be.visible");
});

test("it should select an option", () => {
  cy.mount(Select, {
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
  cy.mount(Select, {
    props: {
      options,
      modelValue: "active",
    },
  });

  cy.get('[role="combobox"]').should("have.value", "Active");
});

test("it should clear the selection", () => {
  cy.mount(Select, {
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
  cy.mount(Select, {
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
  cy.mount(Select, {
    attrs: { "aria-label": "Status" },
    props: { modelValue: "40", options: manyOptions },
  });

  cy.get('[role="combobox"]').click();
  expectHighlightedInView("Option 40");
});

/**
 * 5,000 options, with a description on every third one so the rows have
 * different heights.
 */
const virtualOptions = Array.from({ length: 5000 }, (_, index) => {
  return {
    value: `${index}`,
    label: `Option ${index}`,
    description: index % 3 === 0 ? "Details" : undefined,
  };
});

test("it should render only the options near the visible area when virtual", () => {
  cy.mount(Select, {
    attrs: { "aria-label": "Status" },
    props: { virtual: true, options: virtualOptions },
  });

  cy.get('[role="combobox"]').click();
  cy.contains('[role="option"]', "Option 0").should("be.visible");
  cy.get('[role="option"]').should("have.length.lessThan", 40);

  cy.get('[role="combobox"]').type("{end}");
  expectHighlightedInView("Option 4999");
  cy.get('[role="option"]').should("have.length.lessThan", 40);

  cy.get('[role="combobox"]').type("{upArrow}".repeat(10));
  expectHighlightedInView("Option 4989Details");

  cy.get('[role="combobox"]').type("{home}");
  expectHighlightedInView("Option 0Details");

  cy.get('[role="combobox"]').type("{downArrow}".repeat(25));
  expectHighlightedInView("Option 25");
});

for (const overlay of ["menu", "modal", "drawer"] as const) {
  test(`it should open a virtual list at the selected option in a ${overlay}`, () => {
    cy.mount(Select, {
      attrs: { "aria-label": "Status" },
      props: {
        overlay,
        virtual: true,
        modelValue: "2500",
        options: virtualOptions,
      },
    });

    cy.get('[role="combobox"]').click();
    expectHighlightedInView("Option 2500");
  });
}

test("it should keep the highlighted option rendered after the user scrolls a virtual list", () => {
  cy.mount(Select, {
    attrs: { "aria-label": "Status" },
    props: { virtual: true, options: virtualOptions },
  });

  cy.get('[role="combobox"]').click();
  cy.get('[role="combobox"]').type("{downArrow}{downArrow}");
  expectHighlightedInView("Option 1");

  cy.get('[role="listbox"]').parent().scrollTo(0, 60000);

  // The list must stay where it was scrolled to, after it settles.
  cy.wait(300);

  cy.get('[role="listbox"]')
    .parent()
    .invoke("scrollTop")
    .should("be.gt", 50000);
  cy.get('[id$="-option-1"]').should(($option) => {
    const area = $option.closest(".overflow-y-auto")[0];

    expect(area.scrollTop).to.be.greaterThan(50000);
    expect($option[0].getBoundingClientRect().bottom).to.be.lessThan(
      area.getBoundingClientRect().top,
    );
  });
  cy.get('[role="option"]').should("have.length.lessThan", 40);
});

const sectionOptions = ["First", "Second"].map((title) => {
  return {
    title,
    sticky: true,
    options: Array.from({ length: 500 }, (_, index) => {
      return { value: `${title}-${index}`, label: `${title} ${index}` };
    }),
  };
});

test("it should keep the sticky title of a virtual list", () => {
  cy.mount(Select, {
    attrs: { "aria-label": "Status" },
    props: { virtual: true, searchable: true, options: sectionOptions },
  });

  cy.get('[role="combobox"]').click();
  cy.get('[role="combobox"]').type("{end}");
  expectHighlightedInView("Second 499");

  cy.get('[role="combobox"]').type("{upArrow}".repeat(20));
  expectHighlightedInView("Second 479");

  cy.contains("li", /^Second$/).should(($title) => {
    const area = $title.closest(".overflow-y-auto")[0].getBoundingClientRect();

    expect($title[0].getBoundingClientRect().top).to.be.closeTo(area.top, 1);
  });
});

test("it should go back to the top of a virtual list on search", () => {
  cy.mount(Select, {
    attrs: { "aria-label": "Status" },
    props: { virtual: true, searchable: true, options: sectionOptions },
  });

  cy.get('[role="combobox"]').click();
  cy.get('[role="combobox"]').type("{end}");
  expectHighlightedInView("Second 499");

  cy.get('[role="combobox"]').type("Second 4");
  expectHighlightedInView("Second 4");
  cy.contains('[role="option"]', "Second 40").should("be.visible");
});

test("it should keep a title of a virtual list that is sticky through customProps", () => {
  cy.mount(Select, {
    attrs: { "aria-label": "Status" },
    props: {
      virtual: true,
      options: sectionOptions.map((section) => ({ ...section, sticky: false })),
      customProps: {
        listbox: { customProps: { listSection: { sticky: true } } },
      },
    },
  });

  cy.get('[role="combobox"]').click();
  cy.get('[role="listbox"]').parent().scrollTo(0, 5000);

  // The rows outside the new area must be gone before the check.
  cy.contains('[role="option"]', /^First 0$/).should("not.exist");

  cy.contains("li", /^First$/).should(($title) => {
    const area = $title.closest(".overflow-y-auto")[0].getBoundingClientRect();

    expect($title[0].getBoundingClientRect().top).to.be.closeTo(area.top, 1);
  });
});

test("it should keep the width of the modal while a virtual list scrolls", () => {
  const options = manyOptions.concat(
    Array.from({ length: 500 }, (_, index) => {
      return {
        value: `long-${index}`,
        label: `A much longer label ${index}`.repeat(2),
      };
    }),
  );

  cy.mount(Select, {
    attrs: { "aria-label": "Status" },
    props: { virtual: true, overlay: "modal", options: options },
  });

  cy.get('[role="combobox"]').click();
  cy.contains('[role="option"]', "Option 0").should("be.visible");
  cy.wait(400);

  cy.get('[role="dialog"]').then(($dialog) => {
    const { width } = $dialog[0].getBoundingClientRect();

    cy.get('[role="listbox"]').parent().scrollTo(0, 5000);
    cy.contains('[role="option"]', "A much longer label").should("be.visible");
    cy.get('[role="dialog"]').should(($current) => {
      expect($current[0].getBoundingClientRect().width).to.equal(width);
    });
  });
});

test("it should remove the rows of repeated values when a virtual list scrolls", () => {
  const options = [
    { title: "Recent", options: [{ value: "0", label: "Recent 0" }] },
    { title: "All", options: virtualOptions },
  ];

  cy.mount(Select, {
    attrs: { "aria-label": "Status" },
    props: { virtual: true, overlay: "menu", options: options },
  });

  cy.get('[role="combobox"]').click();
  cy.contains('[role="option"]', "Recent 0").should("be.visible");

  // Each step renders before the next one, as in a real scroll.
  [300, 900, 3000, 20000].forEach((top) => {
    cy.get('[role="listbox"]').parent().scrollTo(0, top);
    cy.wait(100);
  });

  cy.contains('[role="option"]', /^(Recent 0|Option 0Details)$/).should(
    "not.exist",
  );
});

test("it should paint the rows of a virtual list together with a long jump", () => {
  cy.mount(Select, {
    attrs: { "aria-label": "Status" },
    props: { virtual: true, overlay: "menu", options: virtualOptions },
  });

  cy.get('[role="combobox"]').click();
  cy.contains('[role="option"]', "Option 0").should("be.visible");

  cy.get('[role="combobox"]')
    .then(($combobox) => {
      return new Cypress.Promise<number>((resolve) => {
        $combobox[0].dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "End",
            bubbles: true,
            cancelable: true,
          }),
        );

        // Runs right before the first paint after the key.
        requestAnimationFrame(() => {
          const area = Cypress.$('[role="listbox"]')
            .parent()[0]
            .getBoundingClientRect();

          resolve(
            Cypress.$('[role="option"]').filter((_, option) => {
              const rect = option.getBoundingClientRect();

              return rect.bottom > area.top && rect.top < area.bottom;
            }).length,
          );
        });
      });
    })
    .should("be.greaterThan", 3);
});

(["2xl", "2xs"] as const).forEach((size) => {
  test(`it should know the height of a virtual list before it scrolls in ${size}`, () => {
    const options = Array.from({ length: 50 }, (_, section) => {
      return {
        title: `Section ${section}`,
        options: Array.from({ length: 20 }, (_, index) => {
          const position = section * 20 + index;

          return {
            value: `${position}`,
            label: `Option ${position}`,
            description: index % 2 ? "Details" : undefined,
          };
        }),
      };
    });

    cy.mount(Select, {
      attrs: { "aria-label": "Status" },
      props: { size, options, virtual: true, overlay: "menu" },
    });

    cy.get('[role="combobox"]').click();
    cy.contains('[role="option"]', "Option 0").should("be.visible");
    cy.wait(100);

    cy.get('[role="listbox"]').then(($list) => {
      const height = $list[0].scrollHeight;

      cy.get('[role="listbox"]').parent().scrollTo("bottom");
      cy.contains('[role="option"]', "Option 999").should("be.visible");
      cy.get('[role="listbox"]').should(($current) => {
        expect($current[0].scrollHeight).to.be.closeTo(height, 5);
      });
    });
  });
});
