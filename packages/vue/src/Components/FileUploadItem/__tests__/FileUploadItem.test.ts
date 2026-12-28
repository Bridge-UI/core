// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test, vi } from "vitest";
import { h } from "vue";

// ** Core Imports
import { interpolateMessage, type I18nAdapter } from "@bridge-ui/core/Adapters";
import type { FileUploadRemote } from "@bridge-ui/core/Domain";

// ** Local Imports
import { FileUpload } from "@/Components/FileUpload";
import { FileUploadItem } from "@/Components/FileUploadItem";
import BridgeUIProvider from "@/Provider/BridgeUIProvider.vue";

const states: FileUploadRemote[] = [
  { state: "idle", name: "idle.pdf" },
  { state: "done", name: "done.pdf" },
  { state: "error", name: "error.pdf" },
  { state: "uploading", name: "uploading.pdf" },
  { state: "processing", name: "processing.pdf" },
  { progress: 64, state: "uploading", name: "progress.pdf" },
  { state: "done", name: "sized.pdf", size: 1.8 * 1024 * 1024 },
];

/**
 * Texts of the meta lines, one per card.
 */
function readMetaLines(wrapper: ReturnType<typeof mount>) {
  return wrapper.findAll("li p:nth-of-type(2)").map((line) => {
    return line.text();
  });
}

test("it should render the default card inside FileUpload", () => {
  const file = new File(["hello"], "note.txt", { type: "text/plain" });
  const wrapper = mount(FileUpload, { props: { modelValue: file } });

  expect(wrapper.text()).toContain("note.txt");
  expect(wrapper.find('[aria-label="Remove note.txt"]').exists()).toBe(true);
});

test("it should render an upload error with retry", async () => {
  const onRetry = vi.fn();
  const modelValue = { name: "report.pdf", state: "error" as const };
  const wrapper = mount(FileUpload, {
    props: { onRetry, modelValue },
  });

  await wrapper.get('[aria-label="Retry report.pdf"]').trigger("click");

  expect(onRetry).toHaveBeenCalledTimes(1);
  expect(wrapper.find("li").attributes("data-state")).toBe("error");
});

test("it should replace the state line from the item description", () => {
  const wrapper = mount(FileUpload, {
    props: {
      modelValue: { name: "report.pdf", state: "error" as const },
    },
    slots: {
      list: (slotProps: { items: Record<string, unknown>[] }) =>
        slotProps.items.map((item) =>
          h(FileUploadItem, {
            ...item,
            description: "Open preview dialog",
          }),
        ),
    },
  });

  expect(wrapper.text()).toContain("Open preview dialog");
  expect(wrapper.text()).not.toContain("Upload failed. Try again.");
});

test("it should render FileUploadItem from the list slot", () => {
  const file = new File(["hello"], "note.txt", { type: "text/plain" });
  const wrapper = mount(FileUpload, {
    props: { modelValue: file },
    slots: {
      list: (slotProps: { items: Record<string, unknown>[] }) =>
        slotProps.items.map((item) =>
          h(FileUploadItem, { ...item, "data-testid": "card" }),
        ),
    },
  });

  expect(wrapper.find('[data-testid="card"]').text()).toContain("note.txt");
});

test("it should color retry from the field and remove as an error", () => {
  const wrapper = mount(FileUpload, {
    props: {
      color: "success",
      onRetry: () => {},
      modelValue: { name: "report.pdf", state: "error" as const },
    },
  });

  const retry = wrapper.get('[aria-label="Retry report.pdf"]');
  const remove = wrapper.get('[aria-label="Remove report.pdf"]');

  expect(remove.classes().join(" ")).toContain("text-error-");
  expect(retry.classes().join(" ")).toContain("text-success-");
  expect(retry.classes().join(" ")).not.toContain("text-error-");
  expect(remove.classes().join(" ")).not.toContain("text-success-");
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

  const wrapper = mount(BridgeUIProvider, {
    props: { global: { i18n } },
    slots: {
      default: () =>
        h(FileUpload, {
          multiple: true,
          onRetry: () => {},
          modelValue: states,
        }),
    },
  });

  expect(readMetaLines(wrapper)).toEqual([
    "Pronto para enviar",
    "Enviado",
    "Falha no envio. Tente de novo.",
    "Enviando",
    "Processando documento",
    "Enviando · 64%",
    "Enviado · 1.8 MB",
  ]);
  expect(wrapper.find('[aria-label="Remover idle.pdf"]').exists()).toBe(true);
  expect(wrapper.find('[aria-label="Reenviar error.pdf"]').exists()).toBe(true);
});

test("it should keep the card labels and the upload states in English", () => {
  const wrapper = mount(FileUpload, {
    props: { multiple: true, onRetry: () => {}, modelValue: states },
  });

  expect(readMetaLines(wrapper)).toEqual([
    "Ready to upload",
    "Uploaded",
    "Upload failed. Try again.",
    "Uploading",
    "Processing document",
    "Uploading · 64%",
    "Uploaded · 1.8 MB",
  ]);
  expect(wrapper.find('[aria-label="Remove idle.pdf"]').exists()).toBe(true);
  expect(wrapper.find('[aria-label="Retry error.pdf"]').exists()).toBe(true);
});
