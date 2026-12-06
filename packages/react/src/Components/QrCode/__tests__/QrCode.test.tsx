// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Local Imports
import { QrCode } from "@/Components/QrCode";
import { BridgeUIProvider } from "@/Provider";

test("it should render the code as an image with the label", () => {
  render(<QrCode value="BRIDGE" label="Order QR code" />);

  const code = screen.getByRole("img", { name: "Order QR code" });

  expect(code.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  expect(code.querySelector("path")?.getAttribute("d")).toMatch(/^M\d/);
});

test("it should size the code and the quiet zone", () => {
  const { container } = render(
    <QrCode size={210} value="BRIDGE" label="Order QR code" />,
  );

  const root = container.firstElementChild as HTMLElement;
  const code = screen.getByRole("img");

  expect(code.style.width).toBe("210px");
  expect(root.style.padding).toBe("20px");
});

test("it should keep the svg grid at the module count", () => {
  render(<QrCode value="BRIDGE" label="Order QR code" />);

  const svg = screen.getByRole("img").querySelector("svg");

  expect(svg?.getAttribute("viewBox")).toBe("0 0 21 21");
  expect(svg?.getAttribute("shape-rendering")).toBe("crispEdges");
});

test("it should use a light frame and dark modules by default", () => {
  const { container } = render(<QrCode label="QR" value="BRIDGE" />);

  const root = container.firstElementChild as HTMLElement;

  expect(root.style.background).toBe("#fff");
  expect(container.querySelector("path")?.getAttribute("fill")).toBe("#000");
});

test("it should apply color and background", () => {
  const { container } = render(
    <QrCode label="QR" value="BRIDGE" color="#123456" background="#fafafa" />,
  );

  const root = container.firstElementChild as HTMLElement;

  expect(root.style.background).toBe("#fafafa");
  expect(container.querySelector("path")?.getAttribute("fill")).toBe("#123456");
});

test("it should show a skeleton while loading", () => {
  render(<QrCode label="QR" value="BRIDGE" status="loading" />);

  const code = screen.getByRole("img");

  expect(code.querySelector("svg")).toBeNull();
  expect(code.getAttribute("aria-busy")).toBe("true");
  expect(code.querySelector(".animate-pulse")).not.toBeNull();
});

test("it should load when value is null", () => {
  render(<QrCode label="QR" value={null} />);

  expect(screen.getByRole("img").getAttribute("aria-busy")).toBe("true");
});

test("it should render the loading slot", () => {
  render(
    <QrCode label="QR" value={null} slots={{ loading: <span>Wait</span> }} />,
  );

  expect(screen.getByText("Wait")).toBeTruthy();
  expect(screen.getByRole("img").querySelector(".animate-pulse")).toBeNull();
});

test("it should dim the code and announce when expired", () => {
  const { container } = render(
    <QrCode label="QR" value="BRIDGE" status="expired" />,
  );

  const overlay = container.querySelector("[aria-live='polite']");

  expect(screen.getByRole("img").className).toContain("opacity-15");
  expect(overlay?.textContent).toBe("Code expired");
});

test("it should keep an empty live region while active", () => {
  const { container } = render(<QrCode label="QR" value="BRIDGE" />);

  const overlay = container.querySelector("[aria-live='polite']");

  expect(overlay?.textContent).toBe("");
  expect(overlay?.className).toContain("pointer-events-none");
});

test("it should show the refresh button only with onRefresh", () => {
  const { rerender } = render(
    <QrCode label="QR" value="BRIDGE" status="expired" />,
  );

  expect(screen.queryByRole("button")).toBeNull();

  rerender(
    <QrCode value="A" label="QR" status="expired" onRefresh={() => {}} />,
  );

  expect(screen.getByRole("button", { name: "Refresh" })).toBeTruthy();
});

test("it should call onRefresh when refresh is pressed", () => {
  const onRefresh = vi.fn();

  render(
    <QrCode label="QR" value="BRIDGE" status="expired" onRefresh={onRefresh} />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Refresh" }));

  expect(onRefresh).toHaveBeenCalledTimes(1);
});

test("it should not show the refresh button while active", () => {
  render(<QrCode label="QR" value="BRIDGE" onRefresh={() => {}} />);

  expect(screen.queryByRole("button")).toBeNull();
});

test("it should render the expired slot", () => {
  render(
    <QrCode
      label="QR"
      value="BRIDGE"
      status="expired"
      onRefresh={() => {}}
      slots={{ expired: <span>Pay again</span> }}
    />,
  );

  expect(screen.getByText("Pay again")).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});

test("it should draw the icon in the center", () => {
  const { container } = render(
    <QrCode label="QR" value="BRIDGE" errorLevel="H" icon="/logo.svg" />,
  );

  const icon = container.querySelector("img");

  expect(icon?.getAttribute("alt")).toBe("");
  expect(icon?.style.width).toBe("32px");
  expect(icon?.getAttribute("src")).toBe("/logo.svg");
});

test("it should clear the modules under the icon", () => {
  const { container: plain } = render(<QrCode label="QR" value="BRIDGE" />);

  const plainPath = plain.querySelector("path")?.getAttribute("d");

  cleanup();

  const { container } = render(
    <QrCode label="QR" iconSize={64} value="BRIDGE" icon="/logo.svg" />,
  );

  expect(container.querySelector("path")?.getAttribute("d")).not.toBe(
    plainPath,
  );
});

test("it should draw the border only when bordered", () => {
  const { rerender, container } = render(<QrCode value="A" label="QR" />);

  const root = container.firstElementChild as HTMLElement;

  expect(root.className).toContain("border");
  expect(root.className).toContain("rounded-xl");

  rerender(<QrCode value="A" label="QR" bordered={false} />);

  expect(root.className).not.toContain("border-dark-200");
});

test("it should apply classes and customProps", () => {
  const { container } = render(
    <QrCode
      label="QR"
      value="BRIDGE"
      className="custom-root"
      classes={{ code: "custom-code" }}
      customProps={{ code: { "data-testid": "code" } as object }}
    />,
  );

  expect(container.firstElementChild?.className).toContain("custom-root");
  expect(screen.getByTestId("code").className).toContain("custom-code");
});

test("it should apply QrCode defaultProps from BridgeUIProvider", () => {
  const { container } = render(
    <BridgeUIProvider
      components={{ QrCode: { defaultProps: { size: 84, color: "#123456" } } }}
    >
      <QrCode label="QR" value="BRIDGE" />
    </BridgeUIProvider>,
  );

  expect(screen.getByRole("img").style.width).toBe("84px");
  expect(container.querySelector("path")?.getAttribute("fill")).toBe("#123456");
});

test("it should translate the expired text and the refresh label", () => {
  const messages: Record<string, string> = {
    Refresh: "Atualizar",
    "Code expired": "Código expirado",
  };

  render(
    <BridgeUIProvider
      global={{
        i18n: {
          t: (message) => {
            return messages[message] ?? message;
          },
        },
      }}
    >
      <QrCode value="A" label="QR" status="expired" onRefresh={() => {}} />
    </BridgeUIProvider>,
  );

  expect(screen.getByText("Código expirado")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Atualizar" })).toBeTruthy();
});
