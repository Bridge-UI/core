// ** External Imports
import { h } from "vue";

// ** Local Imports
import { ToggleGroup } from "@/Components/ToggleGroup";
import { ToggleItem } from "@/Components/ToggleItem";

test("it should render a toggle item in the browser", () => {
  cy.mount(ToggleGroup, {
    props: { modelValue: "a", "aria-label": "Options" },
    slots: {
      default: () => [
        h(ToggleItem, { value: "a" }, { default: () => "Alpha" }),
        h(ToggleItem, { value: "b" }, { default: () => "Beta" }),
      ],
    },
  });

  cy.get('[role="radio"]').should("have.length", 2);
  cy.contains("Alpha").click();
  cy.get('[role="radio"][aria-checked="true"]').should("contain", "Alpha");
});

/**
 * Moves the real pointer to a point of the Cypress window.
 */
function movePointer(x: number, y: number) {
  cy.wrap(
    Cypress.automation("remote:debugger:protocol", {
      command: "Input.dispatchMouseEvent",
      params: { x, y, type: "mouseMoved" },
    }),
  );
}

/**
 * Moves the real pointer over a button, so `:hover` applies.
 */
function hover(text: string) {
  cy.contains("button", text).then(($el) => {
    const element = $el[0];
    const rect = element.getBoundingClientRect();

    const frame = Array.from(
      window.top?.document.querySelectorAll("iframe") ?? [],
    ).find((iframe) => {
      return iframe.contentWindow === element.ownerDocument.defaultView;
    });

    const frameRect = frame?.getBoundingClientRect();
    const scale = frame && frameRect ? frameRect.width / frame.offsetWidth : 1;

    movePointer(
      (frameRect?.left ?? 0) + (rect.left + rect.width / 2) * scale,
      (frameRect?.top ?? 0) + (rect.top + rect.height / 2) * scale,
    );
  });
}

/**
 * Reads the text and background colors of a button.
 */
function readColors(text: string) {
  return cy.contains("button", text).then(($el) => {
    const { color, backgroundColor } = getComputedStyle($el[0]);

    return { color, backgroundColor };
  });
}

test("it should keep the selected color on hover when multiple is set", () => {
  cy.document().then((document) => {
    const style = document.createElement("style");

    style.textContent = "* { transition: none !important; }";
    document.head.appendChild(style);
  });

  cy.mount(ToggleGroup, {
    props: { multiple: true, modelValue: ["fri"], "aria-label": "Days" },
    slots: {
      default: () => [
        h(ToggleItem, { value: "thu" }, { default: () => "Thu" }),
        h(ToggleItem, { value: "fri" }, { default: () => "Fri" }),
      ],
    },
  });

  movePointer(0, 0);

  readColors("Fri").then((rest) => {
    hover("Fri");

    cy.contains("button", "Fri").should(($el) => {
      expect($el[0].matches(":hover")).to.equal(true);
      expect(getComputedStyle($el[0]).color).to.equal(rest.color);
      expect(getComputedStyle($el[0]).backgroundColor).to.equal(
        rest.backgroundColor,
      );
    });
  });

  movePointer(0, 0);

  readColors("Thu").then((rest) => {
    hover("Thu");

    cy.contains("button", "Thu").should(($el) => {
      expect($el[0].matches(":hover")).to.equal(true);
      expect(getComputedStyle($el[0]).color).not.to.equal(rest.color);
      expect(getComputedStyle($el[0]).backgroundColor).not.to.equal(
        rest.backgroundColor,
      );
    });
  });
});
