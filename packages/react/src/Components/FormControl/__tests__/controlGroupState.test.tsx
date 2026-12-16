// ** External Imports
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { useState, type ComponentType } from "react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import { CheckboxGroup } from "@/Components/CheckboxGroup";
import { Radio } from "@/Components/Radio";
import { RadioGroup } from "@/Components/RadioGroup";
import { Switch } from "@/Components/Switch";
import { SwitchGroup } from "@/Components/SwitchGroup";
import { BridgeUIProvider } from "@/Provider";

type Gesture = "card" | "input" | "label";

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

const multipleControls = controls.filter(({ single }) => !single);

const gestures = ["card", "input", "label"] as const;

const cases = controls.flatMap((control) => {
  return gestures.map((gesture) => ({ ...control, gesture }));
});

const stateCases = cases.flatMap((entry) => [
  { ...entry, state: "disabled" as const },
  { ...entry, state: "readonly" as const },
]);

function getCards() {
  return Array.from(
    document.querySelectorAll<HTMLElement>(".group\\/form-control"),
  );
}

function getInputs() {
  return Array.from(document.querySelectorAll("input"));
}

/**
 * The native state, the drawn state and the description references must agree
 * after every interaction.
 */
function expectChecked(expected: boolean[]) {
  const drawn = getCards().map((card) => card.hasAttribute("data-checked"));

  const missingReferences = getInputs()
    .flatMap((input) => {
      return (input.getAttribute("aria-describedby") ?? "").split(" ");
    })
    .filter((id) => id && !document.getElementById(id));

  expect(drawn).toEqual(expected);
  expect(missingReferences).toEqual([]);
  expect(getInputs().map((input) => input.checked)).toEqual(expected);
}

function getTarget(gesture: Gesture, index: number) {
  const card = getCards()[index]!;

  if (gesture === "card") {
    return card;
  }

  if (gesture === "input") {
    return getInputs()[index]!;
  }

  return Array.from(card.querySelectorAll("label")).at(-1)!;
}

function renderOptions(
  Control: ControlCase["Control"],
  secondProps: Record<string, unknown> = {},
) {
  return (
    <>
      <Control
        value="first"
        variant="card"
        endLabel="First"
        description="Helper"
      />
      <Control
        value="second"
        variant="card"
        endLabel="Second"
        description="Helper"
        {...secondProps}
      />
      <Control
        value="third"
        variant="card"
        endLabel="Third"
        description="Helper"
      />
    </>
  );
}

function press(gesture: Gesture, index: number) {
  act(() => {
    getTarget(gesture, index).click();
  });
}

function resetForm() {
  act(() => {
    document.querySelector("form")!.reset();
  });
}

test.each(cases)(
  "it should keep an uncontrolled $name group in step from the $gesture",
  ({ Group, single, Control, gesture }) => {
    const onChange = vi.fn();

    render(
      <form>
        <Group
          name="plan"
          onChange={onChange}
          defaultValue={single ? "first" : ["first"]}
        >
          {renderOptions(Control)}
        </Group>
      </form>,
    );
    expectChecked([true, false, false]);

    press(gesture, 2);
    expectChecked([!single, false, true]);
    expect(onChange.mock.calls).toEqual([
      [single ? "third" : ["first", "third"]],
    ]);

    press(gesture, 0);
    expectChecked([single, false, !single]);
    expect(
      new FormData(document.querySelector("form")!).getAll("plan"),
    ).toEqual([single ? "first" : "third"]);
  },
);

test.each(cases)(
  "it should keep a controlled $name group in step from the $gesture",
  ({ Group, single, Control, gesture }) => {
    function Example() {
      const [value, setValue] = useState<unknown>(single ? null : []);

      return (
        <Group value={value} onChange={setValue}>
          {renderOptions(Control)}
        </Group>
      );
    }

    render(<Example />);
    expectChecked([false, false, false]);

    press(gesture, 1);
    expectChecked([false, true, false]);

    press(gesture, 0);
    expectChecked([true, !single, false]);
  },
);

test.each(cases)(
  "it should restore a $name group that rejects changes from the $gesture",
  ({ Group, single, Control, gesture }) => {
    const onChange = vi.fn();

    render(
      <Group onChange={onChange} value={single ? "first" : ["first"]}>
        {renderOptions(Control)}
      </Group>,
    );

    press(gesture, 1);
    expectChecked([true, false, false]);

    press(gesture, 1);
    expectChecked([true, false, false]);
    expect(onChange).toHaveBeenCalledTimes(2);
  },
);

test.each(stateCases)(
  "it should not change a $state $name group from the $gesture",
  ({ Group, state, single, Control, gesture }) => {
    const onChange = vi.fn();

    render(
      <Group
        {...{ [state]: true }}
        onChange={onChange}
        defaultValue={single ? "first" : ["first"]}
      >
        {renderOptions(Control)}
      </Group>,
    );
    press(gesture, 1);

    expectChecked([true, false, false]);
    expect(onChange).not.toHaveBeenCalled();
  },
);

test.each(stateCases)(
  "it should not change a $state $name option from the $gesture",
  ({ Group, state, single, Control, gesture }) => {
    const onChange = vi.fn();

    render(
      <Group onChange={onChange} defaultValue={single ? "first" : ["first"]}>
        {renderOptions(Control, { [state]: true })}
      </Group>,
    );

    press(gesture, 1);
    expectChecked([true, false, false]);
    expect(onChange).not.toHaveBeenCalled();

    press(gesture, 2);
    expectChecked([!single, false, true]);
  },
);

test.each(stateCases)(
  "it should apply the configured $state default to a grouped $name from the $gesture",
  ({ name, Group, state, single, Control, gesture }) => {
    const onChange = vi.fn();

    render(
      <BridgeUIProvider
        components={{ [name]: { defaultProps: { [state]: true } } }}
      >
        <Group onChange={onChange} defaultValue={single ? "first" : ["first"]}>
          {renderOptions(Control)}
        </Group>
      </BridgeUIProvider>,
    );
    press(gesture, 1);

    expectChecked([true, false, false]);
    expect(onChange).not.toHaveBeenCalled();
  },
);

test.each(cases)(
  "it should keep a standalone $name in step from the $gesture",
  ({ Control, gesture }) => {
    const onChange = vi.fn();

    render(
      <Control
        value="first"
        variant="card"
        endLabel="First"
        onChange={onChange}
        description="Helper"
      />,
    );
    expectChecked([false]);

    press(gesture, 0);
    expectChecked([true]);
    expect(onChange).toHaveBeenCalledTimes(1);
  },
);

test.each(cases)(
  "it should restore a standalone $name that rejects changes from the $gesture",
  ({ Control, gesture }) => {
    const onChange = vi.fn();

    render(
      <Control
        value="first"
        variant="card"
        checked={false}
        endLabel="First"
        onChange={onChange}
      />,
    );

    press(gesture, 0);
    expectChecked([false]);

    press(gesture, 0);
    expectChecked([false]);
    expect(onChange).toHaveBeenCalledTimes(2);
  },
);

test.each(controls)(
  "it should keep a $name group in step when the form is reset",
  ({ Group, single, Control }) => {
    render(
      <form>
        <Group name="plan" defaultValue={single ? "first" : ["first"]}>
          {renderOptions(Control)}
        </Group>
      </form>,
    );
    press("input", 2);
    resetForm();

    expectChecked([!single, false, true]);
  },
);

test.each(controls)(
  "it should keep the value of a controlled $name group when the form is reset",
  ({ Group, single, Control }) => {
    const { rerender } = render(
      <form>
        <Group value={single ? "first" : ["first"]}>
          {renderOptions(Control)}
        </Group>
      </form>,
    );

    rerender(
      <form>
        <Group value={single ? "third" : ["third"]}>
          {renderOptions(Control)}
        </Group>
      </form>,
    );
    resetForm();

    expectChecked([false, false, true]);
  },
);

test.each(controls)(
  "it should keep a standalone $name in step when the form is reset",
  ({ Control }) => {
    render(
      <form>
        <Control value="first" variant="card" />
      </form>,
    );
    press("input", 0);
    expectChecked([true]);

    resetForm();
    expectChecked([true]);
  },
);

test.each(stateCases)(
  "it should apply the configured $state default to a standalone $name from the $gesture",
  ({ name, state, Control, gesture }) => {
    const onChange = vi.fn();

    render(
      <BridgeUIProvider
        components={{ [name]: { defaultProps: { [state]: true } } }}
      >
        <Control
          value="first"
          variant="card"
          endLabel="First"
          onChange={onChange}
        />
      </BridgeUIProvider>,
    );
    press(gesture, 0);

    expectChecked([false]);
    expect(onChange).not.toHaveBeenCalled();
  },
);

test.each(controls)(
  "it should change only the nested $name card",
  ({ Control }) => {
    render(
      <Control
        value="outer"
        variant="card"
        defaultChecked
        endLabel="Outer"
        slots={{ description: <Control value="inner" variant="card" /> }}
      />,
    );

    press("card", 1);
    expectChecked([true, true]);
  },
);

test("it should order options rendered inside the group of another control", () => {
  const onChange = vi.fn();

  render(
    <CheckboxGroup onChange={onChange} defaultValue={["first", "second"]}>
      <Checkbox value="first" />
      <Checkbox value="second" />
      <SwitchGroup>
        <Checkbox value="third" />
      </SwitchGroup>
    </CheckboxGroup>,
  );
  press("input", 2);

  expectChecked([true, true, true]);
  expect(onChange).toHaveBeenCalledWith(["first", "second", "third"]);
});

test("it should keep an uncontrolled radio selected when a sibling rejects the change", async () => {
  render(
    <>
      <Radio name="plan" value="first" defaultChecked />
      <Radio name="plan" value="second" checked={false} />
    </>,
  );
  press("input", 1);

  await waitFor(() => expectChecked([true, false]));
});

/**
 * React does not report the change of a radio selected again in the same event.
 */
test.each(multipleControls)(
  "it should keep every change of a controlled $name group in the same event",
  ({ Group, Control }) => {
    const onChange = vi.fn();

    function Example() {
      const [value, setValue] = useState<unknown>([]);

      function onGroupChange(next: unknown) {
        onChange(next);
        setValue(next);
      }

      return (
        <>
          <button
            type="button"
            onClick={() => {
              getInputs()[1]!.click();
              getInputs()[0]!.click();
            }}
          />
          <Group value={value} onChange={onGroupChange}>
            {renderOptions(Control)}
          </Group>
        </>
      );
    }

    render(<Example />);
    act(() => document.querySelector("button")!.click());

    expectChecked([true, true, false]);
    expect(onChange.mock.calls).toEqual([[["second"]], [["first", "second"]]]);
  },
);

test.each(multipleControls)(
  "it should forget the changes that the parent of a $name group rejects",
  ({ Group, Control }) => {
    const onChange = vi.fn();

    render(
      <Group value={["first"]} onChange={onChange}>
        {renderOptions(Control)}
      </Group>,
    );
    press("input", 1);
    press("input", 2);

    expectChecked([true, false, false]);
    expect(onChange.mock.calls).toEqual([
      [["first", "second"]],
      [["first", "third"]],
    ]);
  },
);

test.each(controls)(
  "it should keep the aria-invalid of a $name group",
  ({ Group }) => {
    const { rerender } = render(<Group aria-invalid="true" />);
    const root = document.querySelector("fieldset")!;

    expect(root.getAttribute("aria-invalid")).toBe("true");

    rerender(<Group error />);
    expect(root.getAttribute("aria-invalid")).toBe("true");

    rerender(<Group />);
    expect(root.hasAttribute("aria-invalid")).toBe(false);
  },
);
