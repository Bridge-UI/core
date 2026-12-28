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
import { Button } from "@/Components/Button";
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

type DialogApi = ReturnType<typeof useDialogAction>;

function mountDialogHost(onSetup: (dialog: DialogApi) => void) {
  const Consumer = defineHeadlessComponent(() => {
    onSetup(useDialogAction());
  });

  return mount(BridgeDialogHost, {
    attachTo: document.body,
    slots: { default: () => h(Consumer) },
    props: { modal: { transition: "none" } },
  });
}

function findLink(label: string) {
  return Array.from(document.body.querySelectorAll("a")).find(
    (link) => link.textContent?.trim() === label,
  );
}

function pressEscape() {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
}

test("it should resolve confirm by the action that closes it", async () => {
  let answer!: Promise<boolean>;

  mountDialogHost((dialog) => {
    answer = dialog.confirm({ title: "Delete item?" });
  });
  await flushPromises();

  const dialog = document.body.querySelector('[role="alertdialog"]');

  expect(dialog).not.toBeNull();
  expect(findButton("Cancel")).toBeDefined();

  findButton("Confirm")!.click();

  expect(await answer).toBe(true);
});

test("it should resolve confirm to false on Escape and on reject", async () => {
  let dialog!: DialogApi;

  mountDialogHost((api) => {
    dialog = api;
  });

  const escaped = dialog.confirm({ title: "Leave?" });

  await flushPromises();
  pressEscape();

  expect(await escaped).toBe(false);

  const rejected = dialog.confirm({
    title: "Leave?",
    actions: { reject: { label: "Stay" } },
  });

  await flushPromises();
  findButton("Stay")!.click();

  expect(await rejected).toBe(false);
});

test("it should settle a pending confirm when the host unmounts", async () => {
  let answer!: Promise<boolean>;

  const wrapper = mountDialogHost((dialog) => {
    answer = dialog.confirm({ title: "Delete item?" });
  });

  await flushPromises();
  wrapper.unmount();

  expect(await answer).toBe(false);
});

test("it should keep the dialog open while an async action runs", async () => {
  const action = Promise.withResolvers<void>();
  let answer!: Promise<boolean>;

  mountDialogHost((dialog) => {
    answer = dialog.confirm({
      title: "Delete item?",
      actions: { accept: { label: "Delete", onClick: () => action.promise } },
    });
  });
  await flushPromises();

  findButton("Delete")!.click();
  await nextTick();
  pressEscape();
  await nextTick();

  expect(findButton("Cancel")?.disabled).toBe(true);
  expect(findButton("Delete")?.getAttribute("aria-busy")).toBe("true");
  expect(document.body.querySelector('[role="alertdialog"]')).not.toBeNull();

  action.resolve();

  expect(await answer).toBe(true);
});

test("it should run a link action once and disable the other link while it runs", async () => {
  const action = Promise.withResolvers<void>();
  const onClick = vi.fn(() => action.promise);

  mountDialogHost((dialog) => {
    dialog.open({
      title: "Delete item?",
      actions: {
        reject: { link: {}, label: "Cancel" },
        accept: { onClick, link: {}, label: "Delete" },
      },
    });
  });
  await flushPromises();

  findLink("Delete")!.click();
  findLink("Delete")!.click();
  findLink("Cancel")!.click();
  await nextTick();

  expect(onClick).toHaveBeenCalledTimes(1);
  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
  expect(findLink("Cancel")?.getAttribute("aria-disabled")).toBe("true");
  expect(findLink("Delete")?.getAttribute("aria-disabled")).toBe("true");

  action.resolve();
  await flushPromises();

  expect(onClick).toHaveBeenCalledTimes(1);
});

test("it should keep the dialog open when the action returns false", async () => {
  const onClick = vi.fn(() => false);

  mountDialogHost((dialog) => {
    dialog.open({
      title: "Save?",
      actions: { accept: { onClick, label: "Save" } },
    });
  });
  await flushPromises();

  findButton("Save")!.click();
  await nextTick();

  expect(onClick).toHaveBeenCalledTimes(1);
  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
});

test("it should keep the dialog open and report a rejected action", async () => {
  const reportError = vi.fn();
  const error = new Error("delete failed");

  vi.stubGlobal("reportError", reportError);

  mountDialogHost((dialog) => {
    dialog.open({
      title: "Delete item?",
      actions: {
        accept: { label: "Delete", onClick: () => Promise.reject(error) },
      },
    });
  });
  await flushPromises();

  findButton("Delete")!.click();
  await flushPromises();

  expect(reportError).toHaveBeenCalledWith(error);
  expect(findButton("Delete")?.disabled).toBe(false);
  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();

  vi.unstubAllGlobals();
});

test("it should apply the variant from the action button props", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const dialog = useDialogAction();

    dialog.open({
      title: "Confirm",
      modal: { transition: "none" },
      actions: { accept: { label: "Undo", button: { variant: "solid" } } },
    });
  });

  const wrapper = mountWithDialogHost(Consumer);

  await flushPromises();
  await nextTick();

  const action = wrapper.findAllComponents(Button).find((button) => {
    return button.text() === "Undo";
  });

  expect(action?.props("variant")).toBe("solid");
});

test("it should not run an action again while the dialog leaves", async () => {
  const onClick = vi.fn(async () => {});

  mountDialogHost((dialog) => {
    dialog.open({
      title: "Delete item?",
      modal: { transition: "fade" },
      actions: { accept: { onClick, label: "Delete" } },
    });
  });
  await flushPromises();

  findButton("Delete")!.click();
  await flushPromises();

  expect(findButton("Delete")?.disabled).toBe(false);

  findButton("Delete")!.click();

  expect(onClick).toHaveBeenCalledTimes(1);
});

test("it should not run a link action again while the dialog leaves", async () => {
  const onClick = vi.fn();

  mountDialogHost((dialog) => {
    dialog.open({
      title: "Leave?",
      modal: { transition: "fade" },
      actions: { accept: { label: "Leave", link: { onClick } } },
    });
  });
  await flushPromises();

  findLink("Leave")!.click();
  await nextTick();
  findLink("Leave")!.click();

  expect(onClick).toHaveBeenCalledTimes(1);
});

test("it should focus the action again when it keeps the dialog open", async () => {
  const action = Promise.withResolvers<boolean>();

  mountDialogHost((dialog) => {
    dialog.open({
      title: "Save?",
      actions: { accept: { label: "Save", onClick: () => action.promise } },
    });
  });
  await flushPromises();

  findButton("Save")!.focus();
  findButton("Save")!.click();
  await nextTick();

  expect(findButton("Save")?.disabled).toBe(true);

  // The browser drops the focus of a disabled button, happy-dom keeps it.
  (document.activeElement as HTMLElement).blur();
  action.resolve(false);
  await flushPromises();

  expect(findButton("Save")?.disabled).toBe(false);
  expect(document.activeElement).toBe(findButton("Save"));
});
