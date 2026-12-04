// ** External Imports
import { CircleAlert } from "lucide-react";

// ** Local Imports
import { TextField } from "@/Components/TextField";

test("it should render with default props", () => {
  cy.mount(<TextField aria-label="Field" />);

  cy.get("input").should("exist");
  cy.get(".w-full").should("exist");
});

test("it should keep the field interactive when readonly", () => {
  const onCopy = cy.stub().as("onCopy");

  cy.mount(
    <TextField
      readonly
      aria-label="Pix"
      defaultValue="00020101021226820014"
      slots={{
        end: (
          <button type="button" onClick={onCopy}>
            Copy
          </button>
        ),
      }}
    />,
  );

  cy.get("[aria-readonly]")
    .should("have.css", "pointer-events", "auto")
    .and("not.have.css", "user-select", "none");

  cy.get("input").click().should("have.focus");

  cy.contains("button", "Copy").click();

  cy.get("@onCopy").should("have.been.calledOnce");
});

test("it should render a label when label prop is provided", () => {
  cy.mount(<TextField label="Email" id="email-field" aria-label="Email" />);

  cy.contains("Email").should("be.visible");
  cy.get('label[for="email-field"]').should("exist");
});

test("it should render description when description prop is provided", () => {
  cy.mount(<TextField aria-label="Field" description="Helper text" />);

  cy.contains("Helper text").should("be.visible");
});

test("it should render error message when errorMessage prop is provided", () => {
  cy.mount(<TextField error aria-label="Field" errorMessage="Required" />);

  cy.contains("Required").should("be.visible");
  cy.get("input").should("have.attr", "aria-invalid", "true");
});

test("it should apply disabled attribute when disabled", () => {
  cy.mount(<TextField disabled aria-label="Field" />);

  cy.get("input").should("be.disabled");
});

test("it should render start icon when startIcon prop is set", () => {
  cy.mount(<TextField aria-label="Field" startIcon={CircleAlert} />);

  cy.get("svg").should("have.length.at.least", 1);
});

test("it should render start slot content", () => {
  cy.mount(
    <TextField
      aria-label="Field"
      slots={{ start: <span data-cy="start-slot">$</span> }}
    />,
  );

  cy.get("[data-cy=start-slot]").should("be.visible");
});

test("it should set aria-describedby when description is shown", () => {
  cy.mount(<TextField id="field-id" aria-label="Field" description="Helper" />);

  cy.get("input").should(
    "have.attr",
    "aria-describedby",
    "field-id-description",
  );
  cy.get("#field-id-description").should("exist");
});

test("it should forward native input attributes", () => {
  cy.mount(
    <TextField id="field-id" aria-label="Email" placeholder="Enter email" />,
  );

  cy.get("input")
    .should("have.attr", "id", "field-id")
    .and("have.attr", "placeholder", "Enter email");
});

test("it should merge className with root classes", () => {
  cy.mount(<TextField aria-label="Field" className="custom-field" />);

  cy.get(".w-full").should("have.class", "custom-field");
});

test("it should forward placeholder to the input", () => {
  cy.mount(<TextField aria-label="Field" placeholder="Enter email" />);

  cy.get("input").should("have.attr", "placeholder", "Enter email");
});

test("it should set data-invalid on the root when error is set", () => {
  cy.mount(<TextField error aria-label="Field" />);

  cy.get(".w-full").should("have.attr", "data-invalid", "true");
});
