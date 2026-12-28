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
    slots: { default: () => h(Consumer) },
    props: { stacked: false, position: "top-center" },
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
    slots: { default: () => h(Consumer) },
    props: { stacked: false, position: "bottom-center" },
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

test("it should keep the limit when a snackbar that is leaving opens again", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();
    const options = { duration: false, transition: "none" } as const;

    snackbar.open({ ...options, id: "one", title: "One" });
    snackbar.open({ ...options, title: "Two" });
    snackbar.open({ ...options, title: "Three" });
    snackbar.open({ ...options, id: "one", title: "One again" });
  });

  mount(BridgeSnackbarHost, {
    props: { max: 2 },
    attachTo: document.body,
    slots: { default: () => h(Consumer) },
  });

  await flushPromises();
  await nextTick();

  await vi.waitUntil(() => !document.body.textContent?.includes("Two"), {
    timeout: 500,
  });

  expect(document.body.textContent).toContain("Three");
  expect(document.body.textContent).toContain("One again");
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
  expect(hosts[1]?.textContent).toBe("Custom");
  expect(hosts[0]?.textContent).toBe("Default");
  expect(hosts[1]?.querySelector(".top-0")).toBeTruthy();
  expect(hosts[0]?.querySelector(".bottom-0")).toBeTruthy();
  expect(hosts[0]?.className).toContain("items-end justify-end");
  expect(hosts[1]?.className).toContain("items-start justify-start");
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

function openThree() {
  const snackbar = useSnackbarAction();

  ["First", "Second", "Third"].forEach((title) => {
    snackbar.open({ title, duration: 1000, transition: "none" });
  });
}

function getStack() {
  return document.body.querySelector<HTMLElement>("[data-snackbar-stack]")!;
}

function getItems() {
  return Array.from(
    document.body.querySelectorAll<HTMLElement>("[data-snackbar-item]"),
  );
}

test("it should stack the snackbars behind the newest one", async () => {
  mountWithSnackbarHost(defineHeadlessComponent(openThree));
  await flushPromises();

  const [front, second, third] = getItems();

  expect(third?.inert).toBe(true);
  expect(front?.inert).toBe(false);
  expect(second?.inert).toBe(true);
  expect(getItems()).toHaveLength(3);
  expect(front?.dataset.front).toBe("true");
  expect(second?.dataset.front).toBe("false");
  expect(front?.textContent).toContain("Third");
  expect(getStack().dataset.expanded).toBe("false");
  expect(third?.style.transform).toBe("translateY(-20px) scale(0.9)");
  expect(second?.style.transform).toBe("translateY(-10px) scale(0.95)");
});

test("it should expand the stack and pause every timer on hover", async () => {
  vi.useFakeTimers();

  mountWithSnackbarHost(defineHeadlessComponent(openThree));
  await flushPromises();

  getStack().dispatchEvent(new PointerEvent("pointerenter"));
  await vi.advanceTimersByTimeAsync(5000);

  expect(getItems()).toHaveLength(3);
  expect(getItems()[1]?.inert).toBe(false);
  expect(getStack().dataset.expanded).toBe("true");

  getStack().dispatchEvent(new PointerEvent("pointerleave"));
  await vi.advanceTimersByTimeAsync(2000);

  expect(document.body.textContent).not.toContain("First");
  expect(document.body.textContent).not.toContain("Third");
});

test("it should expand the stack while the focus is inside", async () => {
  mountWithSnackbarHost(defineHeadlessComponent(openThree));
  await flushPromises();

  const close = getItems()[0]!.querySelector("button")!;

  close.focus();
  await nextTick();

  expect(getStack().dataset.expanded).toBe("true");

  close.blur();
  await nextTick();

  expect(getStack().dataset.expanded).toBe("false");
});

test("it should expand the stack on a tap until a tap outside", async () => {
  mountWithSnackbarHost(defineHeadlessComponent(openThree));
  await flushPromises();

  const tap = (target: EventTarget, pointerType: string) => {
    const event = new Event("pointerdown", { bubbles: true });

    Object.assign(event, { pointerType });
    target.dispatchEvent(event);

    return nextTick();
  };

  await tap(getStack(), "mouse");

  expect(getStack().dataset.expanded).toBe("false");

  await tap(getStack(), "touch");

  expect(getStack().dataset.expanded).toBe("true");

  await tap(document.body, "touch");

  expect(getStack().dataset.expanded).toBe("false");
});

test("it should open another snackbar for an equal one", async () => {
  const ids: string[] = [];

  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    ids.push(snackbar.open({ title: "Saved", transition: "none" }));
    ids.push(snackbar.open({ title: "Saved", transition: "none" }));
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();

  expect(ids[1]).not.toBe(ids[0]);
  expect(getItems()).toHaveLength(2);
});

test("it should open a snackbar in the color of each shortcut", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.error("Failed", { duration: false, transition: "none" });
    snackbar.success("Saved", { duration: false, transition: "none" });
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();

  expect(getItems()).toHaveLength(2);
  expect(document.body.querySelector('[role="alert"]')?.textContent).toContain(
    "Failed",
  );
  expect(document.body.querySelector('[role="status"]')?.textContent).toContain(
    "Saved",
  );
});

test("it should follow a promise in one snackbar", async () => {
  vi.useFakeTimers();

  let resolve!: (value: number) => void;
  let result: undefined | Promise<number>;

  const task = new Promise<number>((done) => {
    resolve = done;
  });

  const Consumer = defineHeadlessComponent(() => {
    result = useSnackbarAction().promise(task, {
      loading: { title: "Saving", transition: "none" },
      success: (value) => ({
        transition: "none",
        title: `Order ${value} saved`,
      }),
    });
  });

  mount(BridgeSnackbarHost, {
    attachTo: document.body,
    props: { timeout: 1000 },
    slots: { default: () => h(Consumer) },
  });
  await vi.advanceTimersByTimeAsync(5000);

  const status = () => document.body.querySelector('[role="status"]');

  expect(result).toBe(task);
  expect(status()?.textContent).toContain("Saving");
  expect(status()?.getAttribute("aria-busy")).toBe("true");

  resolve(7);
  await vi.advanceTimersByTimeAsync(0);

  expect(getItems()).toHaveLength(1);
  expect(status()?.getAttribute("aria-busy")).toBeNull();
  expect(status()?.textContent).toContain("Order 7 saved");

  await vi.advanceTimersByTimeAsync(1100);

  expect(document.body.textContent).not.toContain("Order 7 saved");
});

test("it should open the result of a promise closed while loading", async () => {
  let api!: ReturnType<typeof useSnackbarAction>;
  let reject!: (reason: Error) => void;

  const task = new Promise<number>((_done, fail) => {
    reject = fail;
  });

  const Consumer = defineHeadlessComponent(() => {
    api = useSnackbarAction();
    api
      .promise(task, {
        loading: { title: "Saving", transition: "none" },
        error: (reason) => ({
          transition: "none",
          title: (reason as Error).message,
        }),
      })
      .catch(() => {});
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();

  api.closeAll();
  await flushPromises();

  expect(getItems()).toHaveLength(0);

  reject(new Error("Offline"));
  await flushPromises();

  expect(document.body.querySelector('[role="alert"]')?.textContent).toContain(
    "Offline",
  );
});

test("it should reuse the snackbar of a stable id and restart its timer", async () => {
  vi.useFakeTimers();

  let api!: ReturnType<typeof useSnackbarAction>;
  const ids: string[] = [];

  const Consumer = defineHeadlessComponent(() => {
    api = useSnackbarAction();
    ids.push(
      api.open({
        id: "offline",
        duration: 1000,
        transition: "none",
        title: "You are offline",
      }),
    );
  });

  mountWithSnackbarHost(Consumer);
  await vi.advanceTimersByTimeAsync(800);

  ids.push(
    api.open({
      id: "offline",
      duration: 1000,
      transition: "none",
      title: "Still offline",
    }),
  );
  await vi.advanceTimersByTimeAsync(800);

  expect(getItems()).toHaveLength(1);
  expect(ids).toEqual(["offline", "offline"]);
  expect(document.body.textContent).toContain("Still offline");

  await vi.advanceTimersByTimeAsync(300);

  expect(document.body.textContent).not.toContain("Still offline");
});

test("it should not stay expanded after a tap enters the stack", async () => {
  mountWithSnackbarHost(defineHeadlessComponent(openThree));
  await flushPromises();

  const touch = { bubbles: true, pointerType: "touch" };

  getStack().dispatchEvent(new PointerEvent("pointerenter", touch));
  getStack().dispatchEvent(new PointerEvent("pointerdown", touch));
  getStack().dispatchEvent(new MouseEvent("mouseenter"));
  await nextTick();

  expect(getStack().dataset.expanded).toBe("true");

  document.body.dispatchEvent(new PointerEvent("pointerdown", touch));
  await nextTick();

  expect(getStack().dataset.expanded).toBe("false");
});

test("it should show a snackbar swiped away and opened again by its onClose", async () => {
  const Consumer = defineHeadlessComponent(() => {
    const snackbar = useSnackbarAction();

    snackbar.open({
      id: "sync",
      duration: false,
      title: "Syncing",
      onClose: () => {
        snackbar.open({
          id: "sync",
          duration: false,
          title: "Still syncing",
        });
      },
    });
  });

  mountWithSnackbarHost(Consumer);
  await flushPromises();

  const panel = document.querySelector<HTMLElement>(
    '[data-snackbar-part="panel"]',
  )!;

  const send = (type: string, x?: number) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    const touches = x === undefined ? [] : [{ clientX: x, clientY: 0 }];

    Object.defineProperty(event, "touches", { value: touches });
    panel.dispatchEvent(event);
  };

  send("touchstart", 0);
  send("touchmove", -120);
  send("touchend");
  await flushPromises();

  expect(panel.isConnected).toBe(true);
  expect(panel.style.opacity).toBe("");
  expect(panel.style.transform).toBe("");
  expect(document.body.textContent).toContain("Still syncing");
});
