// ** External Imports
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vitest";
import { defineComponent, h, ref, type Component, type VNode } from "vue";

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

const multipleControls = controls.filter(({ single }) => !single);

const gestures = ["card", "input", "label"] as const;

const cases = controls.flatMap((control) => {
  return gestures.map((gesture) => ({ ...control, gesture }));
});

/**
 * jsdom does not restore the selected radio when a click is prevented, so the
 * readonly radios are covered in `controlGroupState.cy.ts`.
 */
const stateCases = cases
  .flatMap((entry) => [
    { ...entry, state: "disabled" as const },
    { ...entry, state: "readonly" as const },
  ])
  .filter(({ name, state }) => name !== "Radio" || state !== "readonly");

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

let wrapper: undefined | VueWrapper;

afterEach(() => {
  wrapper?.unmount();
});

function render(renderContent: () => VNode) {
  wrapper = mount(defineComponent({ setup: () => renderContent }), {
    attachTo: document.body,
  });
}

function renderOptions(
  Control: ControlCase["Control"],
  secondProps: Record<string, unknown> = {},
) {
  return ["first", "second", "third"].map((value) => {
    return h(Control, {
      value,
      key: value,
      variant: "card",
      endLabel: value,
      description: "Helper",
      ...(value === "second" && secondProps),
    });
  });
}

async function press(gesture: Gesture, index: number) {
  getTarget(gesture, index).click();
  await flushPromises();
}

test.each(cases)(
  "it should keep an uncontrolled $name group in step from the $gesture",
  async ({ Group, single, Control, gesture }) => {
    const onChange = vi.fn();

    render(() =>
      h("form", [
        h(
          Group,
          {
            name: "plan",
            "onUpdate:modelValue": onChange,
            defaultValue: single ? "first" : ["first"],
          },
          () => renderOptions(Control),
        ),
      ]),
    );
    expectChecked([true, false, false]);

    await press(gesture, 2);
    expectChecked([!single, false, true]);
    expect(onChange.mock.calls).toEqual([
      [single ? "third" : ["first", "third"]],
    ]);

    await press(gesture, 0);
    expectChecked([single, false, !single]);
    expect(
      new FormData(document.querySelector("form")!).getAll("plan"),
    ).toEqual([single ? "first" : "third"]);
  },
);

test.each(cases)(
  "it should keep a controlled $name group in step from the $gesture",
  async ({ Group, single, Control, gesture }) => {
    const value = ref<unknown>(single ? null : []);

    render(() => {
      return h(
        Group,
        {
          modelValue: value.value,
          "onUpdate:modelValue": (next: unknown) => (value.value = next),
        },
        () => renderOptions(Control),
      );
    });
    expectChecked([false, false, false]);

    await press(gesture, 1);
    expectChecked([false, true, false]);

    await press(gesture, 0);
    expectChecked([true, !single, false]);
  },
);

test.each(cases)(
  "it should restore a $name group that rejects changes from the $gesture",
  async ({ Group, single, Control, gesture }) => {
    const onChange = vi.fn();

    render(() =>
      h(
        Group,
        {
          "onUpdate:modelValue": onChange,
          modelValue: single ? "first" : ["first"],
        },
        () => renderOptions(Control),
      ),
    );

    await press(gesture, 1);
    expectChecked([true, false, false]);

    await press(gesture, 1);
    expectChecked([true, false, false]);
    expect(onChange).toHaveBeenCalledTimes(2);
  },
);

test.each(stateCases)(
  "it should not change a $state $name group from the $gesture",
  async ({ Group, state, single, Control, gesture }) => {
    const onChange = vi.fn();

    render(() =>
      h(
        Group,
        {
          [state]: true,
          "onUpdate:modelValue": onChange,
          defaultValue: single ? "first" : ["first"],
        },
        () => renderOptions(Control),
      ),
    );
    await press(gesture, 1);

    expectChecked([true, false, false]);
    expect(onChange).not.toHaveBeenCalled();
  },
);

test.each(stateCases)(
  "it should not change a $state $name option from the $gesture",
  async ({ Group, state, single, Control, gesture }) => {
    const onChange = vi.fn();

    render(() =>
      h(
        Group,
        {
          "onUpdate:modelValue": onChange,
          defaultValue: single ? "first" : ["first"],
        },
        () => renderOptions(Control, { [state]: true }),
      ),
    );

    await press(gesture, 1);
    expectChecked([true, false, false]);
    expect(onChange).not.toHaveBeenCalled();

    await press(gesture, 2);
    expectChecked([!single, false, true]);
  },
);

test.each(stateCases)(
  "it should apply the configured $state default to a grouped $name from the $gesture",
  async ({ name, Group, state, single, Control, gesture }) => {
    const onChange = vi.fn();

    render(() =>
      h(
        BridgeUIProvider,
        { components: { [name]: { defaultProps: { [state]: true } } } },
        () =>
          h(
            Group,
            {
              "onUpdate:modelValue": onChange,
              defaultValue: single ? "first" : ["first"],
            },
            () => renderOptions(Control),
          ),
      ),
    );
    await press(gesture, 1);

    expectChecked([true, false, false]);
    expect(onChange).not.toHaveBeenCalled();
  },
);

test.each(cases)(
  "it should keep a standalone $name in step from the $gesture",
  async ({ Control, gesture }) => {
    const onChange = vi.fn();

    render(() => {
      return h(Control, {
        value: "first",
        variant: "card",
        endLabel: "First",
        description: "Helper",
        "onUpdate:modelValue": onChange,
      });
    });
    expectChecked([false]);

    await press(gesture, 0);
    expectChecked([true]);
    expect(onChange).toHaveBeenCalledTimes(1);
  },
);

test.each(cases)(
  "it should restore a standalone $name that rejects changes from the $gesture",
  async ({ single, Control, gesture }) => {
    const onChange = vi.fn();

    render(() => {
      return h(Control, {
        value: "first",
        variant: "card",
        endLabel: "First",
        "onUpdate:modelValue": onChange,
        modelValue: single ? "other" : false,
      });
    });

    await press(gesture, 0);
    expectChecked([false]);

    await press(gesture, 0);
    expectChecked([false]);
    expect(onChange).toHaveBeenCalledTimes(2);
  },
);

test.each(controls)(
  "it should keep a $name group in step when the form is reset",
  async ({ Group, single, Control }) => {
    render(() =>
      h("form", [
        h(
          Group,
          { name: "plan", defaultValue: single ? "first" : ["first"] },
          () => renderOptions(Control),
        ),
      ]),
    );
    await press("input", 2);
    document.querySelector("form")!.reset();
    await flushPromises();

    expectChecked([!single, false, true]);
  },
);

test.each(controls)(
  "it should clear a $name group when the model is reset",
  async ({ Group, single, Control }) => {
    const value = ref<unknown>(single ? "second" : ["second"]);

    render(() => {
      return h(Group, { modelValue: value.value }, () =>
        renderOptions(Control),
      );
    });
    expectChecked([false, true, false]);

    value.value = undefined;
    await flushPromises();
    expectChecked([false, false, false]);
  },
);

test.each(stateCases)(
  "it should apply the configured $state default to a standalone $name from the $gesture",
  async ({ name, state, Control, gesture }) => {
    const onChange = vi.fn();

    render(() => {
      return h(
        BridgeUIProvider,
        { components: { [name]: { defaultProps: { [state]: true } } } },
        () => {
          return h(Control, {
            value: "first",
            variant: "card",
            endLabel: "First",
            "onUpdate:modelValue": onChange,
          });
        },
      );
    });
    await press(gesture, 0);

    expectChecked([false]);
    expect(onChange).not.toHaveBeenCalled();
  },
);

test.each(controls)(
  "it should update only the group and keep the native change of a grouped $name",
  async ({ Group, single, Control }) => {
    const onGroupChange = vi.fn();
    const onOptionChange = vi.fn();
    const onOptionUpdate = vi.fn();

    render(() =>
      h(Group, { "onUpdate:modelValue": onGroupChange }, () =>
        renderOptions(Control, {
          onChange: onOptionChange,
          "onUpdate:modelValue": onOptionUpdate,
        }),
      ),
    );
    await press("input", 1);

    expectChecked([false, true, false]);
    expect(onOptionUpdate).not.toHaveBeenCalled();
    expect(onOptionChange).toHaveBeenCalledTimes(1);
    expect(onGroupChange.mock.calls).toEqual([
      [single ? "second" : ["second"]],
    ]);
  },
);

test.each(controls)(
  "it should change only the nested $name card",
  async ({ Control }) => {
    render(() =>
      h(
        Control,
        {
          value: "outer",
          variant: "card",
          endLabel: "Outer",
          defaultChecked: true,
        },
        { description: () => h(Control, { value: "inner", variant: "card" }) },
      ),
    );

    await press("card", 1);
    expectChecked([true, true]);
  },
);

test("it should order options rendered inside the group of another control", async () => {
  const onChange = vi.fn();

  render(() =>
    h(
      CheckboxGroup,
      {
        "onUpdate:modelValue": onChange,
        defaultValue: ["first", "second"],
      },
      () => [
        h(Checkbox, { value: "first" }),
        h(Checkbox, { value: "second" }),
        h(SwitchGroup, () => h(Checkbox, { value: "third" })),
      ],
    ),
  );
  await press("input", 2);

  expectChecked([true, true, true]);
  expect(onChange).toHaveBeenCalledWith(["first", "second", "third"]);
});

test("it should restore a radio rendered inside the group of another control", async () => {
  render(() =>
    h(
      RadioGroup,
      { modelValue: "first", "onUpdate:modelValue": vi.fn() },
      () => [
        h(Radio, { value: "first" }),
        h(SwitchGroup, () => h(Radio, { value: "second" })),
      ],
    ),
  );
  await press("input", 1);

  expectChecked([true, false]);
});

test("it should select a radio without a value", async () => {
  const onChange = vi.fn();

  render(() => h(Radio, { name: "terms", "onUpdate:modelValue": onChange }));
  await press("input", 0);

  expectChecked([true]);
  expect(onChange.mock.calls).toEqual([["on"]]);
});

test("it should emit every time an uncontrolled radio is selected", async () => {
  const onChange = vi.fn();

  render(() =>
    h("div", [
      h(Radio, {
        name: "plan",
        value: "first",
        "onUpdate:modelValue": onChange,
      }),
      h(Radio, { name: "plan", value: "second" }),
    ]),
  );

  await press("input", 0);
  await press("input", 1);
  await press("input", 0);

  expectChecked([true, false]);
  expect(onChange.mock.calls).toEqual([["first"], ["first"]]);
});

test("it should keep an uncontrolled radio selected when a sibling rejects the change", async () => {
  render(() =>
    h("div", [
      h(Radio, { name: "plan", value: "first", defaultChecked: true }),
      h(Radio, {
        name: "plan",
        value: "second",
        modelValue: "other",
        "onUpdate:modelValue": vi.fn(),
      }),
    ]),
  );
  await press("input", 1);

  expectChecked([true, false]);
});

test.each(controls)(
  "it should keep every change of a controlled $name group in the same event",
  async ({ Group, single, Control }) => {
    const onChange = vi.fn();
    const value = ref<unknown>(single ? "first" : []);

    render(() =>
      h(
        Group,
        {
          modelValue: value.value,
          "onUpdate:modelValue": (next: unknown) => {
            onChange(next);
            value.value = next;
          },
        },
        () => renderOptions(Control),
      ),
    );
    getInputs()[1]!.click();
    getInputs()[0]!.click();
    await flushPromises();

    expectChecked([true, !single, false]);
    expect(onChange.mock.calls).toEqual([
      [single ? "second" : ["second"]],
      [single ? "first" : ["first", "second"]],
    ]);
  },
);

test.each(multipleControls)(
  "it should forget the changes that the parent of a $name group rejects",
  async ({ Group, Control }) => {
    const onChange = vi.fn();

    render(() =>
      h(Group, { modelValue: ["first"], "onUpdate:modelValue": onChange }, () =>
        renderOptions(Control),
      ),
    );
    await press("input", 1);
    await press("input", 2);

    expectChecked([true, false, false]);
    expect(onChange.mock.calls).toEqual([
      [["first", "second"]],
      [["first", "third"]],
    ]);
  },
);

test.each(controls)(
  "it should keep the aria-invalid of a $name group",
  async ({ Group }) => {
    const props = ref<Record<string, unknown>>({ "aria-invalid": "true" });

    render(() => h(Group, props.value));

    const root = document.querySelector("fieldset")!;

    expect(root.getAttribute("aria-invalid")).toBe("true");

    props.value = { error: true };
    await flushPromises();
    expect(root.getAttribute("aria-invalid")).toBe("true");

    props.value = {};
    await flushPromises();
    expect(root.hasAttribute("aria-invalid")).toBe(false);
  },
);

test.each(controls)(
  "it should change a standalone $name when its model stays undefined",
  async ({ single, Control }) => {
    const onChange = vi.fn();

    render(() => {
      return h(Control, {
        value: "first",
        variant: "card",
        modelValue: undefined,
        "onUpdate:modelValue": onChange,
      });
    });
    await press("input", 0);

    expectChecked([true]);
    expect(onChange.mock.calls).toEqual([[single ? "first" : true]]);
  },
);

test.each(controls)(
  "it should clear a standalone $name when its model is reset",
  async ({ Control }) => {
    const value = ref<unknown>();

    render(() => {
      return h(Control, {
        value: "first",
        variant: "card",
        modelValue: value.value,
        "onUpdate:modelValue": (next: unknown) => (value.value = next),
      });
    });
    await press("input", 0);
    expectChecked([true]);

    value.value = undefined;
    await flushPromises();
    expectChecked([false]);
  },
);

test("it should move the selection between radios that only receive the model", async () => {
  const value = ref("first");

  render(() =>
    h(
      "form",
      ["first", "second"].map((option) => {
        return h(Radio, {
          key: option,
          name: "plan",
          value: option,
          variant: "card",
          modelValue: value.value,
        });
      }),
    ),
  );

  await press("input", 1);
  expectChecked([false, true]);
  expect(new FormData(document.querySelector("form")!).get("plan")).toBe(
    "second",
  );

  await press("input", 0);
  expectChecked([true, false]);

  value.value = "second";
  await flushPromises();
  expectChecked([false, true]);
});

test("it should move the selection between radios whose model stays undefined", async () => {
  render(
    () =>
      ["first", "second"].map((option) => {
        return h(Radio, {
          key: option,
          name: "plan",
          value: option,
          variant: "card",
          modelValue: undefined,
          "onUpdate:modelValue": vi.fn(),
        });
      }) as unknown as VNode,
  );

  await press("input", 0);
  expectChecked([true, false]);

  await press("input", 1);
  expectChecked([false, true]);
});
