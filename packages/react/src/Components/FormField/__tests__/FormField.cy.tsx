// ** Local Imports
import { FormField, useFormField } from "@/Components/FormField";

const libDefaults = {
  size: "md",
  rounded: "md",
  color: "primary",
  variant: "outline",
  showErrorIcon: true,
} as const;

function FieldHarness({
  id,
  error,
  label,
  corner,
  variant,
  disabled,
  readonly,
  description,
  errorMessage,
}: {
  corner?: string;
  description?: string;
  disabled?: boolean;
  error?: boolean;
  errorMessage?: string;
  id?: string;
  label?: string;
  readonly?: boolean;
  variant?: "filled" | "notched" | "outline" | "stacked" | "underlined";
}) {
  const field = useFormField(
    {
      id,
      error,
      label,
      corner,
      variant,
      disabled,
      readonly,
      description,
      errorMessage,
    },
    libDefaults,
  );

  return (
    <FormField field={field}>
      <input {...field.inputBind} aria-label="Field" />
    </FormField>
  );
}

test("it should render with default props", () => {
  cy.mount(<FieldHarness />);

  cy.get("input").should("exist");
  cy.get(".w-full").should("exist");
});

function forceAutofill(marker: string) {
  return Cypress.automation("remote:debugger:protocol", {
    command: "DOM.enable",
  })
    .then(() =>
      Cypress.automation("remote:debugger:protocol", {
        command: "CSS.enable",
      }),
    )
    .then(() =>
      Cypress.automation("remote:debugger:protocol", {
        command: "DOM.getDocument",
        params: { depth: -1, pierce: true },
      }),
    )
    .then(() =>
      Cypress.automation("remote:debugger:protocol", {
        command: "DOM.performSearch",
        params: { query: `[data-autofill-test="${marker}"]` },
      }),
    )
    .then(({ searchId, resultCount }) => {
      expect(resultCount).to.equal(1);
      return Cypress.automation("remote:debugger:protocol", {
        command: "DOM.getSearchResults",
        params: { searchId, toIndex: 1, fromIndex: 0 },
      });
    })
    .then(({ nodeIds }) =>
      Cypress.automation("remote:debugger:protocol", {
        command: "CSS.forcePseudoState",
        params: { nodeId: nodeIds[0], forcedPseudoClasses: ["autofill"] },
      }).then(() => nodeIds[0]),
    );
}

function expectAutofillToPreserveAppearance() {
  cy.get("input").then(($input) => {
    const input = $input[0]!;
    const marker = crypto.randomUUID();
    input.setAttribute("data-autofill-test", marker);
    const container = input.closest("[data-bridge-variant]")!;
    const labels = [...container.querySelectorAll("label")];
    const canvas = input.ownerDocument.createElement("canvas");
    const context = canvas.getContext("2d")!;
    const color = (value: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data];
    };
    const styles = (element: Element) => {
      const style = getComputedStyle(element);
      return [
        color(style.backgroundColor),
        style.backgroundImage,
        style.borderWidth === "0px" ? "" : color(style.borderColor),
        element === input ? "" : style.boxShadow,
        element === input ? "" : color(style.color),
        color(style.caretColor),
        color(style.webkitTextFillColor),
      ];
    };
    const elements = [input, container, ...labels];
    const before = elements.map(styles);

    return forceAutofill(marker).then((nodeId) => {
      return new Promise<void>((resolve) => {
        setTimeout(resolve, 50);
      }).then(() => {
        const animations = input.getAnimations();
        animations.forEach((animation) => {
          animation.pause();
          animation.currentTime = 3_600_000;
        });
        const autofilled = input.matches(":autofill");
        const after = elements.map(styles);

        return Cypress.automation("remote:debugger:protocol", {
          command: "CSS.forcePseudoState",
          params: { nodeId, forcedPseudoClasses: [] },
        }).then(() => {
          input.removeAttribute("data-autofill-test");
          expect(autofilled).to.equal(true);
          expect(after).to.deep.equal(before);
        });
      });
    });
  });
}

test("it should keep the same appearance when the browser autofills the field", function () {
  if (!Cypress.isBrowser({ family: "chromium" })) {
    this.skip();
  }

  const variants = ["filled", "notched"] as const;

  for (const scheme of ["light", "dark"]) {
    cy.then(() =>
      Cypress.automation("remote:debugger:protocol", {
        command: "Emulation.setEmulatedMedia",
        params: { features: [{ value: scheme, name: "prefers-color-scheme" }] },
      }),
    );

    for (const variant of variants) {
      cy.mount(
        <FieldHarness label="Email" corner="Optional" variant={variant} />,
      );
      expectAutofillToPreserveAppearance();
    }

    cy.mount(<FieldHarness error label="Email" variant="notched" />);
    expectAutofillToPreserveAppearance();
  }

  cy.then(() =>
    Cypress.automation("remote:debugger:protocol", {
      params: { features: [] },
      command: "Emulation.setEmulatedMedia",
    }),
  );
});

test("it should follow a theme change while the field is autofilled", function () {
  if (!Cypress.isBrowser({ family: "chromium" })) {
    this.skip();
  }

  const setScheme = (features: { name: string; value: string }[]) => {
    return Cypress.automation("remote:debugger:protocol", {
      params: { features },
      command: "Emulation.setEmulatedMedia",
    });
  };

  const textColors = ($input: JQuery<HTMLElement>) => {
    const style = getComputedStyle($input[0]!);

    return [style.caretColor, style.webkitTextFillColor];
  };

  cy.then(() => setScheme([{ value: "dark", name: "prefers-color-scheme" }]));
  cy.mount(<FieldHarness label="Email" />);
  cy.get("input").then(textColors).as("darkColors");
  cy.then(() => setScheme([{ value: "light", name: "prefers-color-scheme" }]));
  cy.get("input").invoke("attr", "data-autofill-test", "theme");
  cy.then(() => forceAutofill("theme"));
  cy.get("input:autofill").should("exist");
  cy.then(() => setScheme([{ value: "dark", name: "prefers-color-scheme" }]));
  cy.get("@darkColors").then((darkColors) => {
    cy.get("input").should(($input) => {
      expect(textColors($input)).to.deep.equal(darkColors);
    });
  });
  cy.then(() => setScheme([]));
});

test("it should render a label when label prop is provided", () => {
  cy.mount(<FieldHarness label="Email" id="email-field" />);

  cy.contains("Email").should("be.visible");
  cy.get('label[for="email-field"]').should("exist");
});

test("it should render description when description prop is provided", () => {
  cy.mount(<FieldHarness description="Helper text" />);

  cy.contains("Helper text").should("be.visible");
});

test("it should render error message when errorMessage prop is provided", () => {
  cy.mount(<FieldHarness error errorMessage="Required" />);

  cy.contains("Required").should("be.visible");
  cy.get("input").should("have.attr", "aria-invalid", "true");
});

test("it should apply disabled attribute when disabled", () => {
  cy.mount(<FieldHarness disabled />);

  cy.get("input").should("be.disabled");
});

test("it should apply readonly attribute when readonly", () => {
  cy.mount(<FieldHarness readonly />);

  cy.get("input").should("have.attr", "readonly");
});

test("it should set aria-describedby when description is shown", () => {
  cy.mount(<FieldHarness id="field-id" description="Helper" />);

  cy.get("input").should(
    "have.attr",
    "aria-describedby",
    "field-id-description",
  );
});

test("it should set data-invalid on the root when error is set", () => {
  cy.mount(<FieldHarness error />);

  cy.get(".w-full").should("have.attr", "data-invalid", "true");
});

test("it should render filled variant shell", () => {
  cy.mount(<FieldHarness label="Email" variant="filled" />);

  cy.get(".bg-dark-100").should("exist");
});

test("it should render stacked variant shell", () => {
  cy.mount(<FieldHarness label="Quantity" variant="stacked" />);

  cy.get(".flex.min-h-0.min-w-0.flex-1.flex-col").should("exist");
});
