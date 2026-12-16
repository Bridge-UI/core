// ** External Imports
import { defineComponent, h, ref, type Component, type VNode } from "vue";

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";
import { Switch } from "@/Components/Switch";
import { SwitchGroup } from "@/Components/SwitchGroup";

type ControlCase = {
  Control: Component;
  Group: Component;
  name: string;
  single: boolean;
};

const controls = [
  { single: true, name: "Radio", Control: Radio, Group: RadioGroup },
  { single: false, name: "Switch", Control: Switch, Group: SwitchGroup },
  { single: false, name: "Checkbox", Control: Checkbox, Group: CheckboxGroup },
] as unknown as ControlCase[];

/**
 * Checks that the native and the drawn states agree.
 */
function expectChecked(expected: boolean[]) {
  cy.get("input").should((inputs) => {
    const elements = Array.from(inputs) as HTMLInputElement[];

    const drawn = elements.map((input) => {
      return input
        .closest(".group\\/form-control")
        ?.hasAttribute("data-checked");
    });

    expect(drawn).to.deep.equal(expected);
    expect(elements.map((input) => input.checked)).to.deep.equal(expected);
  });
}

function pressLabel(label: string) {
  cy.contains("label", label).click();
}

function pressCard(index: number) {
  cy.get(".group\\/form-control").eq(index).click("right");
}

function mount(renderContent: () => VNode) {
  cy.mount(defineComponent({ setup: () => renderContent }));
}

function renderOptions(Control: ControlCase["Control"]) {
  return [
    h(Control, { value: "first", variant: "card", endLabel: "First" }),
    h(Control, { value: "second", variant: "card", endLabel: "Second" }),
  ];
}

function renderReset() {
  return h("button", { type: "reset" }, "Reset");
}

controls.forEach(({ name, Group, single, Control }) => {
  const first = single ? "first" : ["first"];

  test(`it should keep a controlled ${name} group in step`, () => {
    const value = ref<unknown>(first);

    mount(() => {
      return h(
        Group,
        {
          modelValue: value.value,
          "onUpdate:modelValue": (next: unknown) => (value.value = next),
        },
        () => renderOptions(Control),
      );
    });
    expectChecked([true, false]);

    pressCard(1);
    expectChecked([!single, true]);

    pressLabel("First");
    expectChecked([single, !single]);
  });

  test(`it should restore a ${name} group that rejects changes`, () => {
    const onChange = cy.stub().as("onChange");

    mount(() => {
      return h(
        Group,
        { modelValue: first, "onUpdate:modelValue": onChange },
        () => renderOptions(Control),
      );
    });

    pressLabel("Second");
    expectChecked([true, false]);

    pressCard(1);
    expectChecked([true, false]);
    cy.get("@onChange").should("have.been.calledTwice");
  });

  test(`it should not change a readonly ${name} group`, () => {
    mount(() => {
      return h(Group, { readonly: true, defaultValue: first }, () => {
        return renderOptions(Control);
      });
    });

    pressLabel("Second");
    expectChecked([true, false]);

    pressCard(1);
    expectChecked([true, false]);
  });

  test(`it should restore a standalone ${name} that rejects changes`, () => {
    const onChange = cy.stub().as("onChange");

    mount(() => {
      return h(Control, {
        value: "first",
        variant: "card",
        endLabel: "First",
        "onUpdate:modelValue": onChange,
        modelValue: single ? "other" : false,
      });
    });

    pressLabel("First");
    expectChecked([false]);

    pressCard(0);
    expectChecked([false]);
    cy.get("@onChange").should("have.been.calledTwice");
  });

  test(`it should keep a ${name} group in step on reset`, () => {
    mount(() => {
      return h("form", [
        h(Group, { defaultValue: first }, () => renderOptions(Control)),
        renderReset(),
      ]);
    });

    pressLabel("Second");
    cy.contains("Reset").click();

    expectChecked([!single, true]);
  });
});

test("it should keep one uncontrolled radio selected without a group", () => {
  mount(() => {
    return h("form", [
      h(Radio, {
        name: "plan",
        value: "first",
        endLabel: "First",
        defaultChecked: true,
      }),
      h(Radio, { name: "plan", value: "second", endLabel: "Second" }),
      renderReset(),
    ]);
  });

  pressLabel("Second");
  expectChecked([false, true]);

  pressLabel("First");
  expectChecked([true, false]);

  pressLabel("Second");
  expectChecked([false, true]);

  cy.contains("Reset").click();
  expectChecked([false, true]);
});

test("it should change only the nested card", () => {
  mount(() => {
    return h(
      Checkbox,
      {
        value: "outer",
        variant: "card",
        endLabel: "Outer",
        defaultChecked: true,
      },
      {
        description: () => {
          return h(Checkbox, {
            value: "inner",
            variant: "card",
            endLabel: "Inner",
          });
        },
      },
    );
  });

  pressCard(1);
  expectChecked([true, true]);
});

test("it should keep the selected radio when the click on a sibling is cancelled", () => {
  mount(() => {
    return h("div", [
      h(Radio, {
        name: "plan",
        value: "first",
        endLabel: "First",
        defaultChecked: true,
      }),
      h(Radio, {
        name: "plan",
        value: "second",
        endLabel: "Second",
        onClick: (event: Event) => event.preventDefault(),
      }),
    ]);
  });

  pressLabel("Second");
  expectChecked([true, false]);
});

test("it should keep the selected radio when a sibling rejects the change", () => {
  mount(() => {
    return h("div", [
      h(Radio, {
        name: "plan",
        value: "first",
        endLabel: "First",
        defaultChecked: true,
      }),
      h(Radio, {
        name: "plan",
        value: "second",
        endLabel: "Second",
        modelValue: "other",
        "onUpdate:modelValue": cy.stub(),
      }),
    ]);
  });

  pressLabel("Second");
  expectChecked([true, false]);

  pressLabel("Second");
  expectChecked([true, false]);
});

test("it should select a radio without a value", () => {
  mount(() => h(Radio, { name: "terms", endLabel: "Terms" }));

  pressLabel("Terms");
  expectChecked([true]);
});
