// ** External Imports
import { flushPromises, mount } from "@vue/test-utils";
import { isString } from "es-toolkit/compat";
import { afterEach, expect, test, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import {
  BridgeSnackbarHost,
  BridgeSnackbarHostMissingError,
  useSnackbarAction,
} from "@/Actions/Snackbar";
import { Button } from "@/Components/Button";
import { Menu } from "@/Components/Menu";
import { defineHeadlessComponent } from "@/Utils";

afterEach(() => {
  vi.useRealTimers();
  resetLayerStackForTests();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

function mountWithSnackbarHost(child: ReturnType<typeof defineComponent>) {
  return mount(BridgeSnackbarHost, {
    attachTo: document.body,
    slots: { default: () => h(child) },
  });
}

test("it should throw when BridgeSnackbarHost is missing", () => {
  const BadConsumer = defineComponent({
    template: "<div />",
    setup() {
      expect(() => useSnackbarAction()).toThrow(BridgeSnackbarHostMissingError);
    },
  });

  mount(BadConsumer);
});

test("it should return an id and render snackbar content", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      title: "Saved",
      duration: false,
      transition: "none",
      description: "Changes stored",
    });
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();
  await nextTick();

  expect(document.body.textContent).toContain("Saved");
  expect(document.body.textContent).toContain("Changes stored");
});

test("it should dismiss a snackbar", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    const id = snackbar.open({
      duration: false,
      transition: "none",
      title: "Dismiss me",
    });

    snackbar.close(id);
  });

  mount(BridgeSnackbarHost, {
    attachTo: document.body,
    slots: { default: () => h(Consumer) },
  });

  await flushPromises();
  await nextTick();

  expect(document.body.textContent).not.toContain("Dismiss me");
});

test("it should dismiss every snackbar", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      title: "One",
      duration: false,
      transition: "none",
    });
    snackbar.open({
      title: "Two",
      duration: false,
      transition: "none",
    });

    snackbar.closeAll();
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();
  await nextTick();

  expect(document.body.textContent).not.toContain("One");
  expect(document.body.textContent).not.toContain("Two");
});

test("it should use the snackbar color, not primary", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      title: "Saved",
      duration: false,
      color: "success",
      transition: "none",
      actions: { accept: { label: "Undo" } },
    });
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();
  await nextTick();

  const action = buttonByText("Undo");

  expect(action).toBeTruthy();
  expect(action?.className).toContain("text-success-600");
  expect(action?.className).not.toContain("text-primary-600");
});

function buttonByText(text: string) {
  return Array.from(document.body.querySelectorAll("button")).find(
    (button) => button.textContent?.trim() === text,
  );
}

function openWithPlacement(options: Record<string, unknown>) {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      title: "Saved",
      duration: false,
      color: "warning",
      transition: "none",
      actions: {
        accept: { label: "Retry" },
        reject: { label: "Cancel" },
      },
      ...options,
    });
  });

  mountWithSnackbarHost(Consumer);
}

test("it should render the reject action in the neutral dark color", async () => {
  openWithPlacement({});
  await flushPromises();
  await nextTick();

  expect(buttonByText("Cancel")?.className).toContain("text-dark-600");
  expect(buttonByText("Cancel")?.className).not.toContain("secondary");
});

test("it should render both actions below the content by default", async () => {
  openWithPlacement({});
  await flushPromises();
  await nextTick();

  expect(buttonByText("Retry")).toBeTruthy();
  expect(buttonByText("Cancel")).toBeTruthy();
  expect(document.body.querySelector('[aria-label="Close"]')).toBeTruthy();
});

test("it should render only the accept action when placement is trailing", async () => {
  openWithPlacement({ actionsPlacement: "trailing" });
  await flushPromises();
  await nextTick();

  expect(buttonByText("Retry")).toBeTruthy();
  expect(buttonByText("Cancel")).toBeUndefined();
});

test("it should hide the close button when placement is right", async () => {
  openWithPlacement({ actionsPlacement: "right" });
  await flushPromises();
  await nextTick();

  expect(buttonByText("Retry")).toBeTruthy();
  expect(buttonByText("Cancel")).toBeTruthy();
  expect(document.body.querySelector('[aria-label="Close"]')).toBeNull();
});

test("it should keep the close button when placement is right and closeButton is set", async () => {
  openWithPlacement({ closeButton: true, actionsPlacement: "right" });
  await flushPromises();
  await nextTick();

  expect(document.body.querySelector('[aria-label="Close"]')).toBeTruthy();
});

test("it should grow downward with newest below oldest", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      title: "Older",
      duration: false,
      transition: "none",
    });
    snackbar.open({
      title: "Newer",
      duration: false,
      transition: "none",
    });
  });

  mount(BridgeSnackbarHost, {
    attachTo: document.body,
    props: { position: "top-center" },
    slots: { default: () => h(Consumer) },
  });

  await flushPromises();
  await nextTick();

  const host = document.body.querySelector("[data-snackbar-host]");
  const panels = host?.querySelectorAll('[data-snackbar-part="panel"]');

  expect(panels?.length).toBe(2);
  expect(host?.className).toContain("items-start");
  expect(panels?.[0]?.textContent).toContain("Older");
  expect(panels?.[1]?.textContent).toContain("Newer");
  expect(host?.querySelector(".flex-col")).toBeTruthy();
  expect(host?.querySelector(".flex-col-reverse")).toBeFalsy();
});

test("it should stack upward from the viewport edge", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      title: "Older",
      duration: false,
      transition: "none",
    });
    snackbar.open({
      title: "Newer",
      duration: false,
      transition: "none",
    });
  });

  mount(BridgeSnackbarHost, {
    attachTo: document.body,
    props: { position: "bottom-center" },
    slots: { default: () => h(Consumer) },
  });

  await flushPromises();
  await nextTick();

  const host = document.body.querySelector("[data-snackbar-host]");
  const panels = host?.querySelectorAll('[data-snackbar-part="panel"]');

  expect(panels?.length).toBe(2);
  expect(host?.className).toContain("items-end");
  expect(panels?.[0]?.textContent).toContain("Older");
  expect(panels?.[1]?.textContent).toContain("Newer");
  expect(host?.querySelector(".flex-col")).toBeFalsy();
  expect(host?.querySelector(".flex-col-reverse")).toBeTruthy();
});

test("it should stack in a single notification column", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      title: "One",
      duration: false,
      transition: "none",
    });
    snackbar.open({
      title: "Two",
      duration: false,
      transition: "none",
    });
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();
  await nextTick();

  const host = document.body.querySelector("[data-snackbar-host]");
  const panels = host?.querySelectorAll('[data-snackbar-part="panel"]');

  expect(host).toBeTruthy();
  expect(panels?.length).toBe(2);
  expect(document.body.querySelectorAll("[data-snackbar-layer]").length).toBe(
    0,
  );
});

test("it should merge into open options", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      duration: false,
      transition: "none",
      title: "Dense default",
    });
  });

  mount(BridgeSnackbarHost, {
    attachTo: document.body,
    slots: { default: () => h(Consumer) },
    props: {
      snackbar: { padding: "small", classes: { root: "host-shell" } },
    },
  });

  await flushPromises();
  await nextTick();

  const snackbar = document.body.querySelector('[data-snackbar-part="panel"]');

  expect(snackbar?.className).toContain("host-shell");
});

test("it should auto-dismiss snackbars", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      title: "Timed out",
      transition: "none",
    });
  });

  mount(BridgeSnackbarHost, {
    props: { timeout: 50 },
    attachTo: document.body,
    slots: { default: () => h(Consumer) },
  });

  await flushPromises();
  await nextTick();

  expect(document.body.textContent).toContain("Timed out");

  await vi.waitUntil(() => !document.body.textContent?.includes("Timed out"), {
    timeout: 500,
  });
});

test("it should remove slide snackbars when transitionend never fires", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      title: "Timed out",
      transition: "slide",
    });
  });

  mount(BridgeSnackbarHost, {
    props: { timeout: 50 },
    attachTo: document.body,
    slots: { default: () => h(Consumer) },
  });

  await flushPromises();
  await nextTick();

  expect(document.body.textContent).toContain("Timed out");

  await vi.waitUntil(() => !document.body.textContent?.includes("Timed out"), {
    timeout: 1000,
  });
});

test("it should not revive dismissed snackbars when a menu opens", async () => {
  const menuOpen = ref(false);

  const Consumer = defineComponent({
    setup() {
      const snackbar = useSnackbarAction();

      snackbar.open({
        title: "Timed out",
        transition: "slide",
      });

      return () =>
        h(
          Menu,
          {
            modelValue: menuOpen.value,
            "onUpdate:modelValue": (value: boolean) => {
              menuOpen.value = value;
            },
          },
          {
            trigger: () => h("button", { type: "button" }, "Open menu"),
            default: () =>
              h("button", { type: "button", role: "menuitem" }, "Item"),
          },
        );
    },
  });

  mount(BridgeSnackbarHost, {
    props: { timeout: 50 },
    attachTo: document.body,
    slots: { default: () => h(Consumer) },
  });

  await flushPromises();
  await nextTick();

  expect(document.body.textContent).toContain("Timed out");

  await vi.waitUntil(() => !document.body.textContent?.includes("Timed out"), {
    timeout: 1000,
  });

  menuOpen.value = true;
  await flushPromises();
  await nextTick();

  menuOpen.value = false;
  await flushPromises();
  await nextTick();

  menuOpen.value = true;
  await flushPromises();
  await nextTick();

  expect(document.body.textContent).not.toContain("Timed out");
  expect(
    document.body.querySelectorAll('[data-snackbar-part="panel"]'),
  ).toHaveLength(0);
});

test("it should not revive a snackbar when a menu opens during its leave", async () => {
  const menuOpen = ref(false);

  let close = () => {};

  const Consumer = defineComponent({
    setup() {
      const snackbar = useSnackbarAction();

      const id = snackbar.open({
        title: "Leaving",
        transition: "slide",
      });

      close = () => {
        snackbar.close(id);
      };

      return () =>
        h(
          Menu,
          {
            modelValue: menuOpen.value,
            "onUpdate:modelValue": (value: boolean) => {
              menuOpen.value = value;
            },
          },
          {
            trigger: () => h("button", { type: "button" }, "Open menu"),
            default: () =>
              h("button", { type: "button", role: "menuitem" }, "Item"),
          },
        );
    },
  });

  mount(BridgeSnackbarHost, {
    attachTo: document.body,
    props: { timeout: false },
    slots: { default: () => h(Consumer) },
  });

  await vi.waitUntil(() => {
    return document.body.querySelector(
      '[data-snackbar-part="panel"][data-state="open"]',
    );
  });

  close();
  await nextTick();

  menuOpen.value = true;
  await flushPromises();
  await nextTick();

  menuOpen.value = false;
  await flushPromises();
  await nextTick();

  await vi.waitUntil(
    () => {
      return (
        document.body.querySelectorAll('[data-snackbar-part="panel"]')
          .length === 0
      );
    },
    { timeout: 1000 },
  );

  expect(document.body.textContent).not.toContain("Leaving");
});

test("it should override host timeout", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      duration: false,
      transition: "none",
      title: "Persistent",
    });
  });

  mount(BridgeSnackbarHost, {
    props: { timeout: 50 },
    attachTo: document.body,
    slots: { default: () => h(Consumer) },
  });

  await flushPromises();
  await nextTick();
  await new Promise((resolve) => setTimeout(resolve, 150));
  await flushPromises();

  expect(document.body.textContent).toContain("Persistent");
});

test("it should reflect mounted entries", async () => {
  let bridgeSnackbar!: ReturnType<typeof useSnackbarAction>;
  let id = "";

  const Consumer = defineHeadlessComponent(() => {
    bridgeSnackbar = useSnackbarAction();
    id = bridgeSnackbar.open({
      duration: false,
      title: "Tracked",
      transition: "none",
    });
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();
  await nextTick();

  expect(isString(id)).toBe(true);
  expect(bridgeSnackbar.stackSize).toBe(1);
  expect(bridgeSnackbar.isOpen(id)).toBe(true);

  bridgeSnackbar.close(id);
  await flushPromises();
  await nextTick();

  expect(bridgeSnackbar.stackSize).toBe(0);
  expect(bridgeSnackbar.isOpen(id)).toBe(false);
});

test("it should close only the topmost snackbar", async () => {
  let bridgeSnackbar!: ReturnType<typeof useSnackbarAction>;
  let firstId = "";
  let secondId = "";

  const Consumer = defineHeadlessComponent(() => {
    bridgeSnackbar = useSnackbarAction();
    firstId = bridgeSnackbar.open({
      title: "First",
      duration: false,
      transition: "none",
    });
    secondId = bridgeSnackbar.open({
      title: "Second",
      duration: false,
      transition: "none",
    });
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();
  await nextTick();

  bridgeSnackbar.closeTop();
  await flushPromises();
  await nextTick();

  expect(bridgeSnackbar.stackSize).toBe(1);
  expect(bridgeSnackbar.isOpen(firstId)).toBe(true);
  expect(bridgeSnackbar.isOpen(secondId)).toBe(false);
  expect(document.body.textContent).toContain("First");
  expect(document.body.textContent).not.toContain("Second");
});

test("it should run before onClosed when close is called", async () => {
  const onClose = vi.fn();
  const onClosed = vi.fn();
  let bridgeSnackbar!: ReturnType<typeof useSnackbarAction>;
  let id = "";

  const Consumer = defineHeadlessComponent(() => {
    bridgeSnackbar = useSnackbarAction();
    id = bridgeSnackbar.open({
      onClose,
      onClosed,
      duration: false,
      title: "Lifecycle",
      transition: "none",
    });
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();
  await nextTick();

  bridgeSnackbar.close(id);
  await flushPromises();

  expect(onClose).toHaveBeenCalledOnce();
  expect(onClose.mock.invocationCallOrder[0]).toBeLessThan(
    onClosed.mock.invocationCallOrder[0] ?? Number.MAX_SAFE_INTEGER,
  );

  await vi.waitUntil(() => onClosed.mock.calls.length === 1, {
    timeout: 500,
  });
});

test("it should patch props on an open snackbar", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();
    const openedId = snackbar.open({
      title: "Before",
      duration: false,
      transition: "none",
    });

    snackbar.update(openedId, { props: { title: "After" } });
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();
  await nextTick();

  expect(document.body.textContent).toContain("After");
  expect(document.body.textContent).not.toContain("Before");
});

test("it should warn in development", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

  mount(BridgeSnackbarHost, {
    slots: {
      default: () =>
        h(BridgeSnackbarHost, null, {
          default: () => h("span", "nested"),
        }),
    },
  });

  expect(warn).toHaveBeenCalledWith(
    "[Bridge UI] Nested <BridgeSnackbarHost /> detected. useSnackbarAction() will target the nearest host only. Remove the extra host.",
  );

  warn.mockRestore();
});

test("it should close the oldest snackbar when the limit is exceeded", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      title: "One",
      duration: false,
      transition: "none",
    });
    snackbar.open({
      title: "Two",
      duration: false,
      transition: "none",
    });
    snackbar.open({
      title: "Three",
      duration: false,
      transition: "none",
    });
  });

  mount(BridgeSnackbarHost, {
    props: { max: 2 },
    attachTo: document.body,
    slots: { default: () => h(Consumer) },
  });

  await flushPromises();
  await nextTick();

  await vi.waitUntil(() => !document.body.textContent?.includes("One"), {
    timeout: 500,
  });

  expect(document.body.textContent).toContain("Two");
  expect(document.body.textContent).toContain("Three");
});

test("it should apply the variant from the action button props", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      title: "Saved",
      duration: false,
      transition: "none",
      actions: { accept: { label: "Undo", button: { variant: "solid" } } },
    });
  });

  const wrapper = mountWithSnackbarHost(Consumer);

  await flushPromises();
  await nextTick();

  const action = wrapper.findAllComponents(Button).find((button) => {
    return button.text() === "Undo";
  });

  expect(action?.props("variant")).toBe("solid");
});

test("it should render each snackbar at its own position", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({ duration: false, title: "Default", transition: "none" });
    snackbar.open({
      title: "Custom",
      duration: false,
      transition: "none",
      position: "top-start",
    });
  });

  mount(BridgeSnackbarHost, {
    attachTo: document.body,
    props: { position: "bottom-end" },
    slots: { default: () => h(Consumer) },
  });
  await flushPromises();

  const hosts = document.body.querySelectorAll("[data-snackbar-host]");

  expect(hosts).toHaveLength(2);
  expect(hosts[0]?.textContent).toBe("Default");
  expect(hosts[1]?.textContent).toBe("Custom");
  expect(hosts[1]?.className).toContain("items-start justify-start");
  expect(hosts[0]?.className).toContain("items-end justify-end");
  expect(hosts[1]?.querySelector(".flex-col")).toBeTruthy();
  expect(hosts[0]?.querySelector(".flex-col-reverse")).toBeTruthy();
});

test("it should patch props and actions after mount", async () => {
  let api!: ReturnType<typeof useSnackbarAction>;
  let id = "";

  const Consumer = defineHeadlessComponent(() => {
    api = useSnackbarAction();
    id = api.open({ title: "Before", duration: false, transition: "none" });
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();

  api.update(id, {
    props: { title: "After", actions: { accept: { label: "Undo" } } },
  });
  await flushPromises();

  expect(document.body.textContent).toContain("Undo");
  expect(document.body.textContent).toContain("After");
  expect(document.body.textContent).not.toContain("Before");
});

test("it should close another snackbar from onClose", async () => {
  let api!: ReturnType<typeof useSnackbarAction>;
  let second = "";

  const Consumer = defineHeadlessComponent(() => {
    api = useSnackbarAction();

    const first = api.open({
      title: "First",
      duration: false,
      transition: "none",
    });

    second = api.open({
      title: "Second",
      duration: false,
      transition: "none",
      onClose: () => api.close(first),
    });
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();

  api.close(second);
  await flushPromises();

  expect(document.body.textContent).not.toContain("First");
  expect(document.body.textContent).not.toContain("Second");
});
