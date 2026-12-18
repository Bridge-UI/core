// ** External Imports
import { defineComponent, h } from "vue";

// ** Local Imports
import { Card } from "@/Components/Card";
import { Modal } from "@/Components/Modal";

test("it should not render dialog when modelValue is false", () => {
  cy.mount(Modal, { props: { modelValue: false } });

  cy.get('[role="dialog"]').should("not.exist");
});

test("it should render dialog when modelValue is true", () => {
  cy.mount(Modal, {
    props: { modelValue: true },
    slots: { default: () => "Modal body" },
  });

  cy.get('[role="dialog"]').should("be.visible");
  cy.contains("Modal body").should("be.visible");
});

test("it should emit close when the backdrop is clicked", () => {
  cy.mount(Modal, {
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
  cy.mount(Modal, {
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
  cy.mount(Modal, {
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

test("it should apply fade transition classes by default", () => {
  cy.mount(Modal, {
    props: { modelValue: true },
    slots: { default: () => "Animated" },
  });

  cy.get('[data-modal-part="overlay"]').should(
    "have.class",
    "data-[state=open]:opacity-100",
  );
});

test("it should not emit update:modelValue when persistent", () => {
  cy.mount(Modal, {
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

test("it should apply size classes on the wrapper", () => {
  cy.mount(Modal, {
    slots: { default: () => "Sized" },
    props: { size: "lg", modelValue: true },
  });

  cy.get('[role="dialog"]').should("have.class", "sm:max-w-lg");
});

test("it should render a Card inside the default slot", () => {
  cy.mount(Modal, {
    props: { modelValue: true },
    slots: {
      default: () => h(Card, { title: "In modal" }, () => "Body"),
    },
  });

  cy.contains("Body").should("be.visible");
  cy.contains("In modal").should("be.visible");
});

function mountThreeModals(stackEffect: "blur" | "hide" | "cascade") {
  const ThreeModals = defineComponent({
    setup() {
      return () => [
        h(Modal, { stackEffect, modelValue: true, transition: "none" }, () =>
          h(Card, { title: "First" }, () => "First"),
        ),
        h(Modal, { stackEffect, modelValue: true, transition: "none" }, () =>
          h(Card, { title: "Second" }, () => "Second"),
        ),
        h(Modal, { modelValue: true, transition: "none" }, () =>
          h(Card, { title: "Third" }, () => "Third"),
        ),
      ];
    },
  });

  cy.mount(ThreeModals);
}

function wrapperOf(label: string) {
  return cy.contains('[role="dialog"]', label).parent();
}

test("it should cascade the modals below by their depth", () => {
  mountThreeModals("cascade");

  wrapperOf("First").should("have.css", "translate", "0px -32px");
  wrapperOf("Second").should("have.css", "translate", "0px -16px");
  wrapperOf("First").should(($wrapper) => {
    expect($wrapper.css("scale")).to.match(/^0\.9( |$)/);
  });
  wrapperOf("Third").should("have.css", "translate", "none");
});

test("it should hide the modals below", () => {
  mountThreeModals("hide");

  wrapperOf("First").should("have.css", "opacity", "0");
  wrapperOf("Third").should("have.css", "opacity", "1");
});

test("it should blur the modals below", () => {
  mountThreeModals("blur");

  wrapperOf("Second").should("have.css", "filter").and("contain", "blur");
  wrapperOf("Third").should("have.css", "filter", "none");
});
