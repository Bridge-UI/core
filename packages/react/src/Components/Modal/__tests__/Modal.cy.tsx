// ** External Imports
import { useState } from "react";

// ** Local Imports
import { Card } from "@/Components/Card";
import { Modal } from "@/Components/Modal";

test("it should not render dialog when show is false", () => {
  cy.mount(<Modal show={false}>Hidden</Modal>);

  cy.get('[role="dialog"]').should("not.exist");
});

test("it should render dialog when show is true", () => {
  cy.mount(<Modal show>Modal body</Modal>);

  cy.get('[role="dialog"]').should("be.visible");
  cy.contains("Modal body").should("be.visible");
});

test("it should call onClose when the backdrop is clicked", () => {
  cy.mount(
    <Modal show transition="none" onClose={cy.stub().as("onClose")}>
      Content
    </Modal>,
  );

  cy.get('[aria-hidden="true"]').click({ force: true });

  cy.get("@onClose").should("have.been.calledOnce");
});

test("it should call onShowChange when the backdrop is clicked", () => {
  cy.mount(
    <Modal show transition="none" onShowChange={cy.stub().as("onShowChange")}>
      Content
    </Modal>,
  );

  cy.get('[aria-hidden="true"]').click({ force: true });

  cy.get("@onShowChange").should("have.been.calledWith", false);
});

test("it should call onShowChange on escape", () => {
  cy.mount(
    <Modal show transition="none" onShowChange={cy.stub().as("onShowChange")}>
      Content
    </Modal>,
  );

  cy.get('[role="dialog"]').should("be.visible");

  cy.window().then((win) => {
    win.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  });

  cy.get("@onShowChange").should("have.been.calledWith", false);
});

test("it should apply fade transition classes by default", () => {
  cy.mount(<Modal show>Animated</Modal>);

  cy.get('[data-modal-part="overlay"]').should(
    "have.class",
    "data-[state=open]:opacity-100",
  );
});

test("it should not call onShowChange when persistent", () => {
  cy.mount(
    <Modal
      show
      persistent
      transition="none"
      onShowChange={cy.stub().as("onShowChange")}
    >
      Persistent
    </Modal>,
  );

  cy.get('[aria-hidden="true"]').click({ force: true });

  cy.get("@onShowChange").should("not.have.been.called");
});

test("it should apply size classes on the wrapper", () => {
  cy.mount(
    <Modal show size="lg">
      Sized
    </Modal>,
  );

  cy.get('[role="dialog"]').should("have.class", "sm:max-w-lg");
});

test("it should render a Card as children", () => {
  cy.mount(
    <Modal show>
      <Card title="In modal">Body</Card>
    </Modal>,
  );

  cy.contains("Body").should("be.visible");
  cy.contains("In modal").should("be.visible");
});

function ThreeModals({
  stackEffect,
}: {
  stackEffect: "blur" | "hide" | "cascade";
}) {
  return (
    <>
      <Modal show transition="none" stackEffect={stackEffect}>
        <Card title="First">First</Card>
      </Modal>

      <Modal show transition="none" stackEffect={stackEffect}>
        <Card title="Second">Second</Card>
      </Modal>

      <Modal show transition="none">
        <Card title="Third">Third</Card>
      </Modal>
    </>
  );
}

function wrapperOf(label: string) {
  return cy.contains('[role="dialog"]', label).parent();
}

test("it should cascade the modals below by their depth", () => {
  cy.mount(<ThreeModals stackEffect="cascade" />);

  wrapperOf("First").should("have.css", "translate", "0px -32px");
  wrapperOf("Second").should("have.css", "translate", "0px -16px");
  wrapperOf("First").should(($wrapper) => {
    expect($wrapper.css("scale")).to.match(/^0\.9( |$)/);
  });
  wrapperOf("Third").should("have.css", "translate", "none");
});

test("it should hide the modals below", () => {
  cy.mount(<ThreeModals stackEffect="hide" />);

  wrapperOf("First").should("have.css", "opacity", "0");
  wrapperOf("Third").should("have.css", "opacity", "1");
});

test("it should blur the modals below", () => {
  cy.mount(<ThreeModals stackEffect="blur" />);

  wrapperOf("Second").should("have.css", "filter").and("contain", "blur");
  wrapperOf("Third").should("have.css", "filter", "none");
});

/**
 * Drags the element sideways or down with a finger, from its middle, by
 * `distance` px in two moves.
 */
function swipe(selector: string, axis: "x" | "y", distance: number) {
  cy.get(selector).then(($element) => {
    const rect = $element[0].getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + Math.min(rect.height / 2, 40);
    const at = (step: number) => {
      return {
        touches: [
          {
            clientX: axis === "x" ? x + step : x,
            clientY: axis === "y" ? y + step : y,
          },
        ],
      };
    };

    cy.wrap($element)
      .trigger("touchstart", at(0))
      .trigger("touchmove", at(distance / 2))
      .trigger("touchmove", at(distance))
      .trigger("touchend", { touches: [] });
  });
}

function Sheet() {
  const [show, setShow] = useState(true);

  return (
    <Modal
      show={show}
      swipeToClose
      scroll="paper"
      align="bottom-center"
      onShowChange={setShow}
    >
      <div style={{ height: 2000 }}>Long content</div>
    </Modal>
  );
}

test("it should close a sheet swiped down only when its content is at the top", () => {
  cy.mount(<Sheet />);

  cy.get('[role="dialog"]').scrollTo(0, 200);
  swipe('[role="dialog"]', "y", 300);

  cy.get('[role="dialog"]').should("have.attr", "data-state", "open");

  cy.get('[role="dialog"]').scrollTo(0, 0);
  swipe('[role="dialog"]', "y", 300);

  cy.get('[role="dialog"]').should("not.exist");
});
