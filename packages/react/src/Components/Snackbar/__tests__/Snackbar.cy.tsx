// ** External Imports
import { useEffect } from "react";

// ** Local Imports
import { BridgeSnackbarHost, useSnackbarAction } from "@/Actions/Snackbar";
import { Snackbar } from "@/Components/Snackbar";

function OpenThree() {
  const snackbar = useSnackbarAction();

  useEffect(() => {
    ["First", "Second", "Third"].forEach((title) => {
      snackbar.open({
        title,
        duration: false,
        transition: "none",
        description: `${title} message`,
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- opens once on mount
  }, []);

  return null;
}

function itemRect(index: number) {
  return cy
    .get("[data-snackbar-item]")
    .eq(index)
    .then(($item) => $item[0]!.getBoundingClientRect());
}

test("it should not render snackbar when show is false", () => {
  cy.mount(<Snackbar show={false} title="Hidden" />);

  cy.get('[data-snackbar-part="panel"]').should("not.exist");
});

test("it should render snackbar when show is true", () => {
  cy.mount(
    <Snackbar show title="Saved" duration={false} transition="none">
      Body
    </Snackbar>,
  );

  cy.get('[role="status"]').should("be.visible");
  cy.contains("Saved").should("be.visible");
  cy.contains("Body").should("be.visible");
});

test("it should call onShowChange when the close button is clicked", () => {
  cy.mount(
    <Snackbar
      show
      title="Close me"
      duration={false}
      transition="none"
      onShowChange={cy.stub().as("onShowChange")}
    />,
  );

  cy.get('button[aria-label="Close"]').click();

  cy.get("@onShowChange").should("have.been.calledWith", false);
});

test("it should call onClose when the close button is clicked", () => {
  cy.mount(
    <Snackbar
      show
      title="Close me"
      duration={false}
      transition="none"
      onClose={cy.stub().as("onClose")}
    />,
  );

  cy.get('button[aria-label="Close"]').click();

  cy.get("@onClose").should("have.been.calledOnce");
});

test("it should call onShowChange on escape", () => {
  cy.mount(
    <Snackbar
      show
      title="Dismiss"
      duration={false}
      transition="none"
      onShowChange={cy.stub().as("onShowChange")}
    />,
  );

  cy.get('[role="status"]').should("be.visible");

  cy.window().then((win) => {
    win.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  });

  cy.get("@onShowChange").should("have.been.calledWith", false);
});

test("it should apply slide transition classes by default", () => {
  cy.mount(<Snackbar show title="Animated" duration={false} />);

  cy.get('[data-snackbar-part="panel"]').should(
    "have.class",
    "data-[state=open]:translate-y-0",
  );
});

test("it should apply position classes on the portal layer", () => {
  cy.mount(
    <Snackbar
      show
      title="Top"
      duration={false}
      transition="none"
      position="top-center"
    />,
  );

  cy.get("[data-snackbar-layer]").should("have.class", "items-start");
});

test("it should apply rounded classes when rounded prop is set", () => {
  cy.mount(
    <Snackbar
      show
      rounded="xl"
      title="Rounded"
      duration={false}
      transition="none"
    />,
  );

  cy.get('[data-snackbar-part="panel"]').should("have.class", "rounded-xl");
});

test("it should render title and description", () => {
  cy.mount(
    <Snackbar
      show
      title="Hello"
      duration={false}
      transition="none"
      description="World"
    />,
  );

  cy.contains("Hello").should("be.visible");
  cy.contains("World").should("be.visible");
});

test("it should stack at the bottom and spread out upward on hover", () => {
  cy.mount(
    <BridgeSnackbarHost>
      <OpenThree />
    </BridgeSnackbarHost>,
  );

  cy.get("[data-snackbar-stack]").should("have.attr", "data-expanded", "false");
  cy.get("[data-snackbar-item]").eq(1).should("have.attr", "inert");

  itemRect(0).then((front) => {
    itemRect(1).then((behind) => {
      expect(behind.top).to.be.closeTo(front.top - 10, 1);
    });
  });

  cy.get("[data-snackbar-stack]").trigger("pointerover");
  cy.get("[data-snackbar-stack]").should("have.attr", "data-expanded", "true");
  cy.get("[data-snackbar-item]").eq(1).should("not.have.attr", "inert");
  cy.wait(350);

  itemRect(0).then((front) => {
    itemRect(1).then((behind) => {
      expect(behind.bottom).to.be.closeTo(front.top - 8, 1);
    });
  });
});

test("it should spread out downward at the top after a focus", () => {
  cy.mount(
    <BridgeSnackbarHost position="top-end">
      <OpenThree />
    </BridgeSnackbarHost>,
  );

  cy.get("[data-snackbar-item]").eq(0).find("button").focus();
  cy.get("[data-snackbar-stack]").should("have.attr", "data-expanded", "true");
  cy.wait(350);

  itemRect(0).then((front) => {
    itemRect(1).then((behind) => {
      expect(behind.top).to.be.closeTo(front.bottom + 8, 1);
    });
  });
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

const PANEL = '[data-snackbar-part="panel"]';

test("it should close a snackbar swiped past the threshold", () => {
  cy.mount(<Snackbar show title="Saved" duration={false} />);

  swipe(PANEL, "x", 200);

  cy.get(PANEL).should("not.exist");
});

test("it should bring a snackbar back when released before the threshold", () => {
  cy.mount(<Snackbar show title="Saved" duration={false} />);

  swipe(PANEL, "x", 20);

  cy.get(PANEL).should("have.attr", "data-state", "open");
  cy.get(PANEL).should(($panel) => {
    expect($panel[0].style.transform).to.equal("");
  });
});
