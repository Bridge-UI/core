// ** External Imports
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// ** Core Imports
import { interpolateMessage, type I18nAdapter } from "@bridge-ui/core/Adapters";
import type { FileUploadRemote } from "@bridge-ui/core/Domain";

// ** Local Imports
import { FileUpload } from "@/Components/FileUpload";
import { FileUploadItem } from "@/Components/FileUploadItem";
import { BridgeUIProvider } from "@/Provider";

const states: FileUploadRemote[] = [
  { state: "idle", name: "idle.pdf" },
  { state: "done", name: "done.pdf" },
  { state: "error", name: "error.pdf" },
  { state: "uploading", name: "uploading.pdf" },
  { state: "processing", name: "processing.pdf" },
  { progress: 64, state: "uploading", name: "progress.pdf" },
  { state: "done", name: "sized.pdf", size: 1.8 * 1024 * 1024 },
];

test("it should render the default card inside FileUpload", () => {
  const file = new File(["hello"], "note.txt", { type: "text/plain" });

  render(<FileUpload value={file} />);

  expect(screen.getByText("note.txt")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Remove note.txt" })).toBeTruthy();
});

test("it should render an upload error with retry", () => {
  const onRetry = vi.fn();
  const value = { name: "report.pdf", state: "error" as const };

  render(<FileUpload value={value} onRetry={onRetry} />);

  fireEvent.click(screen.getByRole("button", { name: "Retry report.pdf" }));

  expect(onRetry).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("listitem").getAttribute("data-state")).toBe("error");
});

test("it should replace the state line from the item description", () => {
  render(
    <FileUpload
      value={{ state: "error", name: "report.pdf" }}
      slots={{
        list: ({ items }) => (
          <div>
            {items.map((item) => (
              <FileUploadItem
                {...item}
                key={item.index}
                description="Open preview dialog"
              />
            ))}
          </div>
        ),
      }}
    />,
  );

  expect(screen.getByText("Open preview dialog")).toBeTruthy();
  expect(screen.queryByText("Upload failed. Try again.")).toBeNull();
});

test("it should render FileUploadItem from the list slot", () => {
  const file = new File(["hello"], "note.txt", { type: "text/plain" });

  render(
    <FileUpload
      value={file}
      slots={{
        list: ({ items }) => (
          <div>
            {items.map((item) => (
              <FileUploadItem {...item} key={item.index} data-testid="card" />
            ))}
          </div>
        ),
      }}
    />,
  );

  expect(screen.getByTestId("card").textContent).toContain("note.txt");
});

test("it should color retry from the field and remove as an error", () => {
  render(
    <FileUpload
      color="success"
      onRetry={() => {}}
      value={{ state: "error", name: "report.pdf" }}
    />,
  );

  const retry = screen.getByRole("button", { name: "Retry report.pdf" });
  const remove = screen.getByRole("button", { name: "Remove report.pdf" });

  expect(remove.className).toContain("text-error-");
  expect(retry.className).toContain("text-success-");
  expect(retry.className).not.toContain("text-error-");
  expect(remove.className).not.toContain("text-success-");
});

test("it should translate the card labels and the upload states", () => {
  const messages: Record<string, string> = {
    Uploaded: "Enviado",
    Uploading: "Enviando",
    "Remove {{name}}": "Remover {{name}}",
    "Retry {{name}}": "Reenviar {{name}}",
    "Ready to upload": "Pronto para enviar",
    "Uploaded · {{size}}": "Enviado · {{size}}",
    "Processing document": "Processando documento",
    "Uploading · {{progress}}%": "Enviando · {{progress}}%",
    "Upload failed. Try again.": "Falha no envio. Tente de novo.",
  };

  const i18n: I18nAdapter = {
    t: (message, count, params) => {
      return interpolateMessage(messages[message] ?? message, params);
    },
  };

  render(
    <BridgeUIProvider global={{ i18n }}>
      <FileUpload multiple value={states} onRetry={() => {}} />
    </BridgeUIProvider>,
  );

  expect(screen.getByText("Enviado")).toBeTruthy();
  expect(screen.getByText("Enviando")).toBeTruthy();
  expect(screen.getByText("Enviando · 64%")).toBeTruthy();
  expect(screen.getByText("Enviado · 1.8 MB")).toBeTruthy();
  expect(screen.getByText("Pronto para enviar")).toBeTruthy();
  expect(screen.getByText("Processando documento")).toBeTruthy();
  expect(screen.getByText("Falha no envio. Tente de novo.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Remover idle.pdf" })).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Reenviar error.pdf" }),
  ).toBeTruthy();
});

test("it should keep the card labels and the upload states in English", () => {
  render(<FileUpload multiple value={states} onRetry={() => {}} />);

  expect(screen.getByText("Uploaded")).toBeTruthy();
  expect(screen.getByText("Uploading")).toBeTruthy();
  expect(screen.getByText("Uploading · 64%")).toBeTruthy();
  expect(screen.getByText("Ready to upload")).toBeTruthy();
  expect(screen.getByText("Uploaded · 1.8 MB")).toBeTruthy();
  expect(screen.getByText("Processing document")).toBeTruthy();
  expect(screen.getByText("Upload failed. Try again.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Remove idle.pdf" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Retry error.pdf" })).toBeTruthy();
});
