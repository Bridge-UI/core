// ** Local Imports
import { QrCode } from "@/Components/QrCode";

test("it should render the code inside a light frame", () => {
  cy.mount(QrCode, { props: { value: "BRIDGE", label: "Order QR code" } });

  cy.get("[role='img']")
    .should("have.attr", "aria-label", "Order QR code")
    .find("path")
    .should("have.attr", "d");

  cy.get("[role='img']")
    .parent()
    .should("have.class", "rounded-xl")
    .and("have.css", "background-color", "rgb(255, 255, 255)");
});

test("it should keep the frame size from loading to active", () => {
  cy.mount(QrCode, { props: { value: null, label: "QR" } });

  cy.get("[role='img']").should("have.attr", "aria-busy", "true");

  cy.get("[role='img']")
    .parent()
    .invoke("outerWidth")
    .then((loadingWidth) => {
      cy.mount(QrCode, { props: { label: "QR", value: "BRIDGE" } });

      cy.get("[role='img']")
        .parent()
        .invoke("outerWidth")
        .should("eq", loadingWidth);
    });
});

test("it should show the overlay and refresh when expired", () => {
  const onRefresh = cy.stub().as("refresh");

  cy.mount(QrCode, {
    props: { onRefresh, label: "QR", value: "BRIDGE", status: "expired" },
  });

  cy.contains("Code expired").should("be.visible");
  cy.get("[role='img']").should("have.css", "opacity", "0.15");

  cy.contains("button", "Refresh").should("be.visible").click();

  cy.get("@refresh").should("have.been.calledOnce");
});

test("it should draw the icon in the center", () => {
  cy.mount(QrCode, {
    props: {
      size: 200,
      label: "QR",
      value: "BRIDGE",
      errorLevel: "H",
      icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E",
    },
  });

  cy.get("[role='img'] img")
    .should("have.css", "width", "40px")
    .and("have.attr", "alt", "");
});
