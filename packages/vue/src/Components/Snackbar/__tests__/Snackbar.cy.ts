// ** External Imports
import { defineComponent, h, ref } from "vue";

// ** Local Imports
import { BridgeSnackbarHost, useSnackbarAction } from "@/Actions/Snackbar";
import { Snackbar } from "@/Components/Snackbar";
import { defineHeadlessComponent } from "@/Utils";

const OpenThree = defineHeadlessComponent(() => {
  const snackbar = useSnackbarAction();

  ["First", "Second", "Third"].forEach((title) => {
    snackbar.open({
      title,
      duration: false,
      transition: "none",
      description: `${title} message`,
    });
  });
});

function itemRect(index: number) {
  return cy
    .get("[data-snackbar-item]")
    .eq(index)
    .then(($item) => $item[0]!.getBoundingClientRect());
}

test("it should not render snackbar when modelValue is false", () => {
  cy.mount(Snackbar, { props: { title: "Hidden", modelValue: false } });

  cy.get('[data-snackbar-part="panel"]').should("not.exist");
});

test("it should render snackbar when modelValue is true", () => {
  cy.mount(Snackbar, {
    slots: { default: () => "Body" },
    props: {
      title: "Saved",
      duration: false,
      modelValue: true,
      transition: "none",
    },
  });

  cy.get('[role="status"]').should("be.visible");
  cy.contains("Saved").should("be.visible");
  cy.contains("Body").should("be.visible");
});

test("it should emit update:modelValue when the close button is clicked", () => {
  cy.mount(Snackbar, {
    props: {
      duration: false,
      modelValue: true,
      title: "Close me",
      transition: "none",
      "onUpdate:modelValue": cy.stub().as("onUpdate"),
    },
  });

  cy.get('button[aria-label="Close"]').click();

  cy.get("@onUpdate").should("have.been.calledWith", false);
});

test("it should emit close when the close button is clicked", () => {
  cy.mount(Snackbar, {
    props: {
      duration: false,
      modelValue: true,
      title: "Close me",
      transition: "none",
      onClose: cy.stub().as("onClose"),
    },
  });

  cy.get('button[aria-label="Close"]').click();

  cy.get("@onClose").should("have.been.calledOnce");
});

test("it should emit update:modelValue on escape", () => {
  cy.mount(Snackbar, {
    props: {
      duration: false,
      modelValue: true,
      title: "Dismiss",
      transition: "none",
      "onUpdate:modelValue": cy.stub().as("onUpdate"),
    },
  });

  cy.get("body").type("{esc}");

  cy.get("@onUpdate").should("have.been.calledWith", false);
});

test("it should apply slide transition classes by default", () => {
  cy.mount(Snackbar, {
    props: {
      duration: false,
      modelValue: true,
      title: "Animated",
    },
  });

  cy.get('[data-snackbar-part="panel"]').should(
    "have.class",
    "data-[state=open]:translate-y-0",
  );
});

test("it should apply position classes on the portal layer", () => {
  cy.mount(Snackbar, {
    props: {
      title: "Top",
      duration: false,
      modelValue: true,
      transition: "none",
      position: "top-center",
    },
  });

  cy.get("[data-snackbar-layer]").should("have.class", "items-start");
});

test("it should apply rounded classes when rounded prop is set", () => {
  cy.mount(Snackbar, {
    props: {
      rounded: "xl",
      duration: false,
      title: "Rounded",
      modelValue: true,
      transition: "none",
    },
  });

  cy.get('[data-snackbar-part="panel"]').should("have.class", "rounded-xl");
});

test("it should render title and description", () => {
  cy.mount(Snackbar, {
    props: {
      title: "Hello",
      duration: false,
      modelValue: true,
      transition: "none",
      description: "World",
    },
  });

  cy.contains("Hello").should("be.visible");
  cy.contains("World").should("be.visible");
});

test("it should stack at the bottom and spread out upward on hover", () => {
  cy.mount(BridgeSnackbarHost, { slots: { default: () => h(OpenThree) } });

  cy.get("[data-snackbar-stack]").should("have.attr", "data-expanded", "false");
  cy.get("[data-snackbar-item]").eq(1).should("have.attr", "inert");

  itemRect(0).then((front) => {
    itemRect(1).then((behind) => {
      expect(behind.top).to.be.closeTo(front.top - 10, 1);
    });
  });

  cy.get("[data-snackbar-stack]").trigger("pointerenter");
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
  cy.mount(BridgeSnackbarHost, {
    props: { position: "top-end" },
    slots: { default: () => h(OpenThree) },
  });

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

const SwipeSnackbar = defineComponent(() => {
  const show = ref(true);

  return () => {
    return h(Snackbar, {
      title: "Saved",
      duration: false,
      modelValue: show.value,
      "onUpdate:modelValue": (value: boolean) => {
        show.value = value;
      },
    });
  };
});

test("it should close a snackbar swiped past the threshold", () => {
  cy.mount(SwipeSnackbar);

  swipe(PANEL, "x", 200);

  cy.get(PANEL).should("not.exist");
});

test("it should bring a snackbar back when released before the threshold", () => {
  cy.mount(SwipeSnackbar);

  swipe(PANEL, "x", 20);

  cy.get(PANEL).should("have.attr", "data-state", "open");
  cy.get(PANEL).should(($panel) => {
    expect($panel[0].style.transform).to.equal("");
  });
});
