// ** External Imports
import { defineComponent, h, ref } from "vue";

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";

test("it should toggle a child checkbox", () => {
  cy.mount(CheckboxGroup, {
    slots: {
      default: () => [
        h("legend", "Channels"),
        h(Checkbox, { value: "email", endLabel: "Email" }),
        h(Checkbox, { value: "sms", endLabel: "SMS" }),
      ],
    },
  });

  cy.contains("Email").click();
  cy.get('input[type="checkbox"]').first().should("be.checked");
});

test("it should toggle from the card padding", () => {
  cy.mount(CheckboxGroup, {
    props: { variant: "card" },
    slots: {
      default: () => h(Checkbox, { value: "email", endLabel: "Email" }),
    },
  });

  cy.get(".group\\/form-control").click(5, 5);
  cy.get('input[type="checkbox"]').should("be.checked");
});

test("it should inherit the variant and select all from a controlled card", () => {
  const Example = defineComponent({
    setup() {
      const selected = ref<(number | string)[]>([]);
      const variant = ref<"card" | "default">("default");

      return () => [
        h("button", { onClick: () => (variant.value = "card") }, "Card"),
        h(
          CheckboxGroup,
          {
            variant: variant.value,
            modelValue: selected.value,
            "onUpdate:modelValue": (value) => (selected.value = value),
          },
          {
            default: () => [
              h(Checkbox, {
                startLabel: "Select all",
                modelValue: selected.value.length === 2,
                "onUpdate:modelValue": (checked) => {
                  selected.value = checked ? ["email", "sms"] : [];
                },
              }),
              h(Checkbox, { value: "email", endLabel: "Email" }),
              h(Checkbox, { value: "sms", endLabel: "SMS" }),
            ],
          },
        ),
      ];
    },
  });

  cy.mount(Example);
  cy.get(".group\\/form-control").first().should("not.have.class", "border");
  cy.get(".group\\/form-control").first().find("p").should("not.exist");
  cy.contains("button", "Card").click();
  cy.get(".group\\/form-control").first().should("have.class", "border");
  cy.get(".group\\/form-control").first().find("p").should("not.exist");
  cy.get(".group\\/form-control").first().click(5, 5);
  cy.get('input[type="checkbox"]')
    .should("have.length", 3)
    .each(($input) => cy.wrap($input).should("be.checked"));
  cy.get(".group\\/form-control").first().click(5, 5);
  cy.get('input[type="checkbox"]').each(($input) => {
    cy.wrap($input).should("not.be.checked");
  });
});
