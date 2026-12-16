// ** External Imports
import {
  useState,
  type ComponentType,
  type MouseEvent,
  type ReactNode,
} from "react";

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";
import { Switch } from "@/Components/Switch";
import { SwitchGroup } from "@/Components/SwitchGroup";

type ControlCase = {
  Control: ComponentType<Record<string, unknown>>;
  Group: ComponentType<Record<string, unknown>>;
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

function renderOptions(Control: ControlCase["Control"]) {
  return (
    <>
      <Control value="first" variant="card" endLabel="First" />
      <Control value="second" variant="card" endLabel="Second" />
    </>
  );
}

function renderRadios() {
  return (
    <>
      <Radio name="plan" value="first" defaultChecked endLabel="First" />
      <Radio name="plan" value="second" endLabel="Second" />
    </>
  );
}

function mountForm(children: ReactNode) {
  cy.mount(
    <form>
      {children}
      <button type="reset">Reset</button>
    </form>,
  );
}

controls.forEach(({ name, Group, single, Control }) => {
  const first = single ? "first" : ["first"];

  test(`it should keep a controlled ${name} group in step`, () => {
    function Example() {
      const [value, setValue] = useState<unknown>(first);

      return (
        <Group value={value} onChange={setValue}>
          {renderOptions(Control)}
        </Group>
      );
    }

    cy.mount(<Example />);
    expectChecked([true, false]);

    pressCard(1);
    expectChecked([!single, true]);

    pressLabel("First");
    expectChecked([single, !single]);
  });

  test(`it should restore a ${name} group that rejects changes`, () => {
    const onChange = cy.stub().as("onChange");

    cy.mount(
      <Group value={first} onChange={onChange}>
        {renderOptions(Control)}
      </Group>,
    );

    pressLabel("Second");
    expectChecked([true, false]);

    pressCard(1);
    expectChecked([true, false]);
    cy.get("@onChange").should("have.been.calledTwice");
  });

  test(`it should not change a readonly ${name} group`, () => {
    cy.mount(
      <Group readonly defaultValue={first}>
        {renderOptions(Control)}
      </Group>,
    );

    pressLabel("Second");
    expectChecked([true, false]);

    pressCard(1);
    expectChecked([true, false]);
  });

  test(`it should restore a standalone ${name} that rejects changes`, () => {
    cy.mount(
      <Control value="first" variant="card" checked={false} endLabel="First" />,
    );

    pressLabel("First");
    expectChecked([false]);

    pressCard(0);
    expectChecked([false]);
  });

  test(`it should not change a ${name} when the click is cancelled`, () => {
    const onChange = cy.stub().as("onChange");

    cy.mount(
      <>
        <Control
          value="first"
          variant="card"
          onChange={onChange}
          endLabel="Standalone"
          onClick={(event: MouseEvent) => event.preventDefault()}
        />
        <Group onChange={onChange} defaultValue={first}>
          <Control value="first" variant="card" endLabel="First" />
          <Control
            value="second"
            variant="card"
            endLabel="Second"
            onClick={(event: MouseEvent) => event.preventDefault()}
          />
        </Group>
      </>,
    );

    pressLabel("Standalone");
    expectChecked([false, true, false]);

    pressLabel("Second");
    expectChecked([false, true, false]);

    pressCard(2);
    expectChecked([false, true, false]);
    cy.get("@onChange").should("not.have.been.called");
  });

  test(`it should keep a ${name} group in step on reset`, () => {
    mountForm(<Group defaultValue={first}>{renderOptions(Control)}</Group>);

    pressLabel("Second");
    cy.contains("Reset").click();

    expectChecked([!single, true]);
  });
});

test("it should keep one uncontrolled radio selected without a group", () => {
  mountForm(renderRadios());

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
  cy.mount(
    <Checkbox
      value="outer"
      variant="card"
      defaultChecked
      endLabel="Outer"
      slots={{
        description: <Checkbox value="inner" variant="card" endLabel="Inner" />,
      }}
    />,
  );

  pressCard(1);
  expectChecked([true, true]);
});

test("it should keep the selected radio when the click on a sibling is cancelled", () => {
  const onChange = cy.stub().as("onChange");

  cy.mount(
    <>
      <Radio name="plan" value="first" defaultChecked endLabel="First" />
      <Radio
        name="plan"
        value="second"
        endLabel="Second"
        onChange={onChange}
        onClick={(event) => event.preventDefault()}
      />
    </>,
  );

  pressLabel("Second");
  expectChecked([true, false]);

  pressLabel("Second");
  expectChecked([true, false]);
  cy.get("@onChange").should("not.have.been.called");
});

test("it should keep the selected radio when a sibling rejects the change", () => {
  cy.mount(
    <>
      <Radio name="plan" value="first" defaultChecked endLabel="First" />
      <Radio name="plan" value="second" checked={false} endLabel="Second" />
    </>,
  );

  pressLabel("Second");
  expectChecked([true, false]);

  pressLabel("Second");
  expectChecked([true, false]);
});
