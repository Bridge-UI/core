// ** External Imports
import { h } from "vue";

// ** Local Imports
import { Drawer } from "@/Components/Drawer";
import { Slider } from "@/Components/Slider";

test("it should not render dialog when modelValue is false", () => {
  cy.mount(Drawer, { props: { modelValue: false } });

  cy.get('[role="dialog"]').should("not.exist");
});

test("it should render dialog when modelValue is true", () => {
  cy.mount(Drawer, {
    props: { modelValue: true },
    slots: { default: () => "Drawer body" },
  });

  cy.get('[role="dialog"]').should("be.visible");
  cy.contains("Drawer body").should("be.visible");
});

test("it should emit close when the backdrop is clicked", () => {
  cy.mount(Drawer, {
    slots: { default: () => "Content" },
    props: {
      modelValue: true,
      transition: "none",
      onClose: cy.stub().as("onClose"),
    },
  });

  cy.get('[aria-hidden="true"]').click({ force: true });

  cy.get("@onClose").should("have.been.calledOnce");
});

test("it should emit update:modelValue when the backdrop is clicked", () => {
  cy.mount(Drawer, {
    slots: { default: () => "Content" },
    props: {
      modelValue: true,
      transition: "none",
      "onUpdate:modelValue": cy.stub().as("onUpdate"),
    },
  });

  cy.get('[aria-hidden="true"]').click({ force: true });

  cy.get("@onUpdate").should("have.been.calledWith", false);
});

test("it should emit update:modelValue on escape", () => {
  cy.mount(Drawer, {
    slots: { default: () => "Content" },
    props: {
      modelValue: true,
      transition: "none",
      "onUpdate:modelValue": cy.stub().as("onUpdate"),
    },
  });

  cy.get("body").type("{esc}");

  cy.get("@onUpdate").should("have.been.calledWith", false);
});

test("it should apply slide transition classes by default", () => {
  cy.mount(Drawer, {
    props: { modelValue: true },
    slots: { default: () => "Animated" },
  });

  cy.get('[data-drawer-part="overlay"]').should(
    "have.class",
    "data-[state=open]:opacity-100",
  );
});

test("it should not emit update:modelValue when persistent", () => {
  cy.mount(Drawer, {
    slots: { default: () => "Persistent" },
    props: {
      modelValue: true,
      persistent: true,
      transition: "none",
      "onUpdate:modelValue": cy.stub().as("onUpdate"),
    },
  });

  cy.get('[aria-hidden="true"]').click({ force: true });

  cy.get("@onUpdate").should("not.have.been.called");
});

test("it should apply size classes on the panel", () => {
  cy.mount(Drawer, {
    slots: { default: () => "Sized" },
    props: { size: "lg", modelValue: true },
  });

  cy.get('[role="dialog"]').should("have.class", "w-96");
});

test("it should dock the panel to the right edge", () => {
  cy.mount(Drawer, {
    slots: { default: () => "Right" },
    props: { modelValue: true, placement: "right" },
  });

  cy.get(".flex.min-h-full.w-full").should("have.class", "justify-end");
});

function dragRight(selector: string) {
  cy.get(selector).then(($element) => {
    const { top, left } = $element[0]!.getBoundingClientRect();

    const at = (step: number) => {
      return { touches: [{ clientY: top + 2, clientX: left + step }] };
    };

    cy.wrap($element)
      .trigger("touchstart", at(0))
      .trigger("touchmove", at(100))
      .trigger("touchmove", at(300))
      .trigger("touchend", { touches: [] });
  });
}

test("it should not move with a slider dragged inside it", () => {
  cy.mount(Drawer, {
    slots: {
      default: () => [
        h("p", { "data-text": "" }, "Volume"),
        h(Slider, { modelValue: 50, "aria-label": "Volume" }),
      ],
    },
    props: {
      modelValue: true,
      transition: "none",
      placement: "right",
      swipeToClose: true,
      "onUpdate:modelValue": cy.stub().as("onUpdate"),
    },
  });

  dragRight('[role="slider"]');
  cy.get("@onUpdate").should("not.have.been.called");

  dragRight("[data-text]");
  cy.get("@onUpdate").should("have.been.calledWith", false);
});
