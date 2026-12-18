// ** External Imports
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import {
  BridgeDialogHost,
  BridgeDialogHostMissingError,
  useDialogAction,
} from "@/Actions/Dialog";
import { defineHeadlessComponent } from "@/Utils";

afterEach(() => {
  resetLayerStackForTests();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

function mountWithDialogHost(child: ReturnType<typeof defineComponent>) {
  return mount(BridgeDialogHost, {
    attachTo: document.body,
    slots: { default: () => h(child) },
  });
}

test("it should throw when BridgeDialogHost is missing", () => {
  const BadConsumer = defineComponent({
    template: "<div />",
    setup() {
      expect(() => useDialogAction()).toThrow(BridgeDialogHostMissingError);
    },
  });

  mount(BadConsumer);
});

test("it should render title and description", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const dialog = useDialogAction();

    dialog.open({
      title: "Delete item?",
      modal: { transition: "none" },
      description: "This cannot be undone.",
    });
  });

  mountWithDialogHost(Consumer);
  await flushPromises();
  await nextTick();

  expect(document.body.textContent).toContain("Delete item?");
  expect(document.body.textContent).toContain("This cannot be undone.");
});

test("it should render footer buttons and dismiss on accept", async () => {
  const onAccept = vi.fn();

  const Consumer = defineHeadlessComponent(() => {
    const dialog = useDialogAction();

    dialog.open({
      title: "Confirm",
      modal: { transition: "none" },
      actions: {
        reject: { label: "Cancel" },
        accept: { label: "Delete", onClick: onAccept },
      },
    });
  });

  mountWithDialogHost(Consumer);
  await flushPromises();
  await nextTick();

  const deleteButton = Array.from(
    document.body.querySelectorAll("button"),
  ).find((button) => button.textContent?.includes("Delete"));

  expect(deleteButton).toBeTruthy();

  deleteButton?.click();
  await flushPromises();
  await nextTick();
  await flushPromises();

  expect(onAccept).toHaveBeenCalledTimes(1);

  await vi.waitUntil(() => {
    return !document.body.textContent?.includes("Confirm");
  });
});

test("it should dismiss a dialog", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const dialog = useDialogAction();

    const id = dialog.open({
      title: "Dismiss me",
      modal: { transition: "none" },
    });

    dialog.close(id);
  });

  mountWithDialogHost(Consumer);
  await flushPromises();
  await nextTick();

  expect(document.body.textContent).not.toContain("Dismiss me");
});

test("it should merge into open options", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const dialog = useDialogAction();

    dialog.open({
      title: "Small dialog",
    });
  });

  mount(BridgeDialogHost, {
    attachTo: document.body,
    slots: { default: () => h(Consumer) },
    props: { modal: { size: "sm", transition: "none" } },
  });

  await flushPromises();
  await nextTick();

  const panel = document.body.querySelector('[data-modal-part="panel"]');

  expect(panel?.className).toContain("sm:max-w-sm");
});

function openDelete(modal = {}) {
  return defineHeadlessComponent(() => {
    useDialogAction().open({
      color: "error",
      title: "Delete item?",
      description: "This cannot be undone.",
      modal: { transition: "none", ...modal },
      actions: {
        reject: { label: "Cancel" },
        accept: { solid: true, label: "Delete" },
      },
    });
  });
}

function findButton(label: string) {
  return Array.from(document.body.querySelectorAll("button")).find(
    (button) => button.textContent?.trim() === label,
  );
}

test("it should name and describe the dialog by its title and description", async () => {
  mountWithDialogHost(openDelete());
  await flushPromises();

  const dialog = document.body.querySelector('[role="dialog"]')!;
  const label = dialog.getAttribute("aria-labelledby")!;
  const description = dialog.getAttribute("aria-describedby")!;

  expect(document.getElementById(label)?.textContent).toBe("Delete item?");
  expect(document.getElementById(description)?.textContent?.trim()).toBe(
    "This cannot be undone.",
  );
});

test("it should move the focus into the dialog when it opens", async () => {
  mountWithDialogHost(openDelete());

  await vi.waitUntil(() => document.activeElement === findButton("Cancel"), {
    timeout: 500,
  });
});

test("it should keep the focus on the page when autoFocus is off", async () => {
  mountWithDialogHost(openDelete({ autoFocus: false }));
  await flushPromises();
  await new Promise((resolve) => setTimeout(resolve, 50));

  expect(document.activeElement).toBe(document.body);
  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
});

test("it should render a solid action with the outline variant", async () => {
  mountWithDialogHost(openDelete());
  await flushPromises();

  expect(findButton("Cancel")?.className).toContain("secondary");
  expect(findButton("Delete")?.className).toContain("border-error-600");
});
