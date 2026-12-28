// ** External Imports
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { Modal } from "@/Components/Modal";
import { Snackbar } from "@/Components/Snackbar";

afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();

  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount();
  }

  await flushPromises();
  resetLayerStackForTests();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

const mountedWrappers: Array<ReturnType<typeof mount<typeof Snackbar>>> = [];

function mountSnackbar(
  options: Parameters<typeof mount<typeof Snackbar>>[1] = {},
) {
  const wrapper = mount(Snackbar, {
    attachTo: document.body,
    ...options,
    props: {
      modelValue: false,
      transition: "none",
      ...(options.props ?? {}),
      "onUpdate:modelValue": (value: boolean) => {
        wrapper.setProps({ modelValue: value });
      },
    },
  });

  mountedWrappers.push(wrapper);

  return wrapper;
}

test("it should not render in the document when modelValue is false", () => {
  const wrapper = mountSnackbar({
    props: { title: "Hidden", duration: false, modelValue: false },
  });

  expect(
    document.body.querySelector('[data-snackbar-part="panel"]'),
  ).toBeNull();
  expect(wrapper.findComponent({ name: "Teleport" }).exists()).toBe(false);
});

test("it should teleport to body when modelValue is true", async () => {
  mountSnackbar({
    slots: { default: "Body" },
    props: {
      title: "Toast",
      duration: false,
      modelValue: true,
    },
  });

  await flushPromises();

  expect(document.body.textContent).toContain("Body");
  expect(document.body.textContent).toContain("Toast");
  expect(document.body.querySelector('[role="status"]')).not.toBeNull();
  expect(document.body.querySelector("[data-snackbar-layer]")).not.toBeNull();
});

test("it should not squeeze the avatar image into the icon width", async () => {
  mountSnackbar({
    props: {
      icon: "info",
      title: "Avatar",
      duration: false,
      modelValue: true,
      img: "/avatar.png",
    },
  });

  await flushPromises();

  const img = document.body.querySelector("img");

  expect(img?.className).toContain("w-10");
  expect(img?.parentElement?.className).not.toContain("w-6");
});

test("it should emit update:modelValue when the close button is clicked", async () => {
  const wrapper = mountSnackbar({
    props: {
      duration: false,
      modelValue: true,
      title: "Close me",
    },
  });

  await flushPromises();

  const closeButton = document.body.querySelector('button[aria-label="Close"]');

  await closeButton?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([false]);
});

test("it should emit close when the close button is clicked", async () => {
  const wrapper = mountSnackbar({
    props: {
      duration: false,
      modelValue: true,
      title: "Close me",
    },
  });

  await flushPromises();

  const closeButton = document.body.querySelector('button[aria-label="Close"]');

  await closeButton?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await flushPromises();

  expect(wrapper.emitted("close")).toHaveLength(1);
});

test("it should emit update:modelValue on escape keydown", async () => {
  const wrapper = mountSnackbar({
    props: {
      duration: false,
      modelValue: true,
      title: "Dismiss",
    },
  });

  await flushPromises();

  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  await flushPromises();

  expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([false]);
});

test("it should render title and description when modelValue is true", async () => {
  mountSnackbar({
    props: {
      title: "Hello",
      duration: false,
      modelValue: true,
      description: "World",
    },
  });

  await flushPromises();

  expect(document.body.textContent).toContain("Hello");
  expect(document.body.textContent).toContain("World");
});

test("it should apply top-center position classes on the portal layer", async () => {
  mountSnackbar({
    props: {
      title: "Top",
      duration: false,
      modelValue: true,
      position: "top-center",
    },
  });

  await flushPromises();

  const layer = document.body.querySelector("[data-snackbar-layer]");

  expect(layer?.className).toContain("items-start");
  expect(layer?.className).toContain("justify-center");
});

test("it should stack with increasing z-index", async () => {
  mountSnackbar({
    props: {
      title: "One",
      duration: false,
      modelValue: true,
    },
  });

  mountSnackbar({
    props: {
      title: "Two",
      duration: false,
      modelValue: true,
    },
  });

  await flushPromises();

  const layers = document.body.querySelectorAll("[data-snackbar-layer]");

  expect(layers.length).toBe(2);

  const firstZ = Number((layers[0] as HTMLElement).style.zIndex);
  const secondZ = Number((layers[1] as HTMLElement).style.zIndex);

  expect(secondZ).toBeGreaterThan(firstZ);
});

test("it should render the progress bar when progressbar is set", async () => {
  mountSnackbar({
    props: {
      title: "Toast",
      modelValue: true,
      progressbar: true,
    },
  });

  await flushPromises();

  const panel = document.body.querySelector('[data-snackbar-part="panel"]');
  const progress = panel?.querySelector(":scope > .h-0\\.5");

  expect(progress?.className).toContain("bg-primary-800");
});

test("it should auto-dismiss after the default duration", async () => {
  vi.useFakeTimers();

  const wrapper = mountSnackbar({
    props: {
      title: "Timed",
      modelValue: true,
    },
  });

  await flushPromises();

  expect(document.body.textContent).toContain("Timed");

  await vi.advanceTimersByTimeAsync(5000);
  await flushPromises();

  expect(wrapper.props("modelValue")).toBe(false);
});

test("it should apply rounded classes when rounded prop is set", async () => {
  mountSnackbar({
    props: {
      rounded: "xl",
      duration: false,
      title: "Rounded",
      modelValue: true,
    },
  });

  await flushPromises();

  const panel = document.body.querySelector('[data-snackbar-part="panel"]');

  expect(panel?.classList.contains("rounded-xl")).toBe(true);
});

test("it should not lock body scroll", async () => {
  mountSnackbar({
    props: {
      title: "Toast",
      duration: false,
      modelValue: true,
    },
  });

  await flushPromises();

  expect(document.body.style.overflow).not.toBe("hidden");
});

test("it should stay open when reopened before the leave transition ends", async () => {
  const onUpdate = vi.fn();

  const wrapper = mount(Snackbar, {
    attachTo: document.body,
    props: {
      title: "First",
      duration: false,
      modelValue: true,
      transition: "slide",
      "onUpdate:modelValue": onUpdate,
    },
  });

  mountedWrappers.push(wrapper);

  await flushPromises();

  await wrapper.setProps({ modelValue: false });
  await wrapper.setProps({ title: "Second", modelValue: true });
  await flushPromises();

  const panel = document.body.querySelector('[data-snackbar-part="panel"]');

  panel?.dispatchEvent(
    new TransitionEvent("transitionend", {
      bubbles: true,
      elapsedTime: 0.3,
      propertyName: "transform",
    }),
  );

  await flushPromises();

  expect(onUpdate).not.toHaveBeenCalledWith(false);
  expect(document.body.textContent).toContain("Second");
});

test("it should not reset shared state when a replaced snackbar finishes leaving", async () => {
  const active = ref<"a" | "b" | null>(null);

  const wrapper = mount(
    {
      components: { Snackbar },
      setup() {
        return { active };
      },
      template: `
        <button type="button" @click="active = 'a'">Open A</button>
        <button type="button" @click="active = 'b'">Open B</button>
        <Snackbar
          key="a"
          title="Snack A"
          transition="slide"
          :model-value="active === 'a'"
          @update:model-value="(open) => !open && (active = null)"
        />
        <Snackbar
          key="b"
          title="Snack B"
          transition="slide"
          :model-value="active === 'b'"
          @update:model-value="(open) => !open && (active = null)"
        />
      `,
    },
    { attachTo: document.body },
  );

  mountedWrappers.push(wrapper as ReturnType<typeof mount<typeof Snackbar>>);

  await wrapper.findAll("button")[0]!.trigger("click");
  await flushPromises();

  expect(document.body.textContent).toContain("Snack A");

  await wrapper.findAll("button")[1]!.trigger("click");
  await flushPromises();

  expect(document.body.textContent).toContain("Snack B");

  const panels = document.body.querySelectorAll('[data-snackbar-part="panel"]');

  panels[0]?.dispatchEvent(
    new TransitionEvent("transitionend", {
      bubbles: true,
      elapsedTime: 0.3,
      propertyName: "transform",
    }),
  );

  await flushPromises();

  expect(document.body.textContent).toContain("Snack B");
  expect(document.body.textContent).not.toContain("Snack A");
});

test("it should not steal modal focus when a snackbar action is focused", async () => {
  const App = defineComponent({
    setup() {
      return () => [
        h(Modal, { modelValue: true, transition: "none" }, () =>
          h("button", { type: "button" }, "Modal action"),
        ),
        h(Snackbar, {
          title: "Toast",
          duration: false,
          modelValue: true,
          transition: "none",
        }),
      ];
    },
  });

  const wrapper = mount(App, { attachTo: document.body });

  mountedWrappers.push(wrapper as ReturnType<typeof mount<typeof Snackbar>>);
  await flushPromises();

  const snackbarClose = document.body.querySelector(
    '[data-snackbar-part="panel"] button',
  ) as HTMLButtonElement;

  snackbarClose.focus();

  expect(document.activeElement).toBe(snackbarClose);
});

test("it should size the title and description with the Text default size", async () => {
  mountSnackbar({
    props: {
      title: "Hello",
      duration: false,
      modelValue: true,
      description: "World",
      classes: { description: "text-xs" },
      customProps: {
        title: { id: "snackbar-title" },
        description: { id: "snackbar-description" },
      },
    },
  });

  await flushPromises();

  const title = document.body.querySelector("#snackbar-title");
  const description = document.body.querySelector("#snackbar-description");

  expect(title?.classList.contains("text-sm")).toBe(true);
  expect(description?.classList.contains("text-xs")).toBe(true);
  expect(description?.classList.contains("text-sm")).toBe(false);
});

function getPanel() {
  return document.body.querySelector<HTMLElement>(
    '[data-snackbar-part="panel"]',
  )!;
}

function getCloseButton() {
  return document.body.querySelector<HTMLElement>('[aria-label="Close"]')!;
}

function setDocumentHidden(hidden: boolean) {
  vi.spyOn(document, "hidden", "get").mockReturnValue(hidden);
  document.dispatchEvent(new Event("visibilitychange"));
}

test("it should announce errors as alerts", async () => {
  mountSnackbar({
    props: {
      color: "error",
      title: "Failed",
      duration: false,
      modelValue: true,
    },
  });

  await flushPromises();

  expect(getPanel().getAttribute("role")).toBe("alert");
  expect(getPanel().getAttribute("aria-live")).toBe("assertive");
});

test("it should keep the role set on an error", async () => {
  mountSnackbar({
    attrs: { role: "status", "aria-live": "polite" },
    props: {
      color: "error",
      title: "Failed",
      duration: false,
      modelValue: true,
    },
  });

  await flushPromises();

  expect(getPanel().getAttribute("role")).toBe("status");
  expect(getPanel().getAttribute("aria-live")).toBe("polite");
});

test("it should not dismiss while the focus is inside", async () => {
  vi.useFakeTimers();

  const onFocusin = vi.fn();
  const onFocusout = vi.fn();
  const wrapper = mountSnackbar({
    attrs: { onFocusin, onFocusout },
    props: { title: "Focus", duration: 1000, modelValue: true },
    slots: { actions: "<button type='button' id='undo'>Undo</button>" },
  });

  await nextTick();
  await vi.advanceTimersByTimeAsync(400);
  document.getElementById("undo")?.focus();
  await vi.advanceTimersByTimeAsync(5000);
  getCloseButton().focus();
  await vi.advanceTimersByTimeAsync(5000);

  expect(wrapper.emitted("close")).toBeUndefined();

  getCloseButton().blur();
  await vi.advanceTimersByTimeAsync(500);

  expect(wrapper.emitted("close")).toBeUndefined();

  await vi.advanceTimersByTimeAsync(100);

  expect(onFocusin).toHaveBeenCalled();
  expect(onFocusout).toHaveBeenCalled();
  expect(wrapper.emitted("close")).toHaveLength(1);
});

test("it should wait for both the pointer and the focus to leave", async () => {
  vi.useFakeTimers();

  const wrapper = mountSnackbar({
    props: { title: "Both", duration: 1000, modelValue: true },
  });

  await nextTick();
  getPanel().dispatchEvent(new PointerEvent("pointerenter"));
  getCloseButton().focus();
  getPanel().dispatchEvent(new PointerEvent("pointerleave"));
  await vi.advanceTimersByTimeAsync(5000);

  expect(wrapper.emitted("close")).toBeUndefined();

  getCloseButton().blur();
  await vi.advanceTimersByTimeAsync(1000);

  expect(wrapper.emitted("close")).toHaveLength(1);
});

test("it should not dismiss while the browser tab is hidden", async () => {
  vi.useFakeTimers();

  const wrapper = mountSnackbar({
    props: { duration: 1000, modelValue: true, title: "Hidden tab" },
  });

  await nextTick();
  await vi.advanceTimersByTimeAsync(400);
  setDocumentHidden(true);
  await vi.advanceTimersByTimeAsync(5000);

  expect(wrapper.emitted("close")).toBeUndefined();

  setDocumentHidden(false);
  await vi.advanceTimersByTimeAsync(500);

  expect(wrapper.emitted("close")).toBeUndefined();

  await vi.advanceTimersByTimeAsync(100);

  expect(wrapper.emitted("close")).toHaveLength(1);
});

test("it should start the timer when a tab opened in the background is shown", async () => {
  vi.useFakeTimers();
  setDocumentHidden(true);

  const wrapper = mountSnackbar({
    props: { duration: 1000, modelValue: true, title: "Background" },
  });

  await nextTick();
  await vi.advanceTimersByTimeAsync(5000);

  expect(wrapper.emitted("close")).toBeUndefined();

  setDocumentHidden(false);
  await vi.advanceTimersByTimeAsync(1000);

  expect(wrapper.emitted("close")).toHaveLength(1);
});

test("it should use a neutral title and the new panel look", async () => {
  mountSnackbar({
    props: { color: "error", title: "Failed", modelValue: true },
  });

  await nextTick();

  const title = Array.from(document.body.querySelectorAll("p, span")).find(
    (element) => element.textContent === "Failed",
  );

  expect(title?.className).toContain("text-dark-900");
  expect(getPanel()?.className).toContain("rounded-xl");
  expect(getPanel()?.className).not.toContain("ring-1");
  expect(getPanel()?.className).toContain("border-dark-200");
});

test("it should show the progress bar unless it is turned off", async () => {
  const progress = () => document.body.querySelector(".h-0\\.5");

  const wrapper = mountSnackbar({
    props: {
      duration: 1000,
      title: "Saved",
      modelValue: true,
      stackState: "collapsed",
    },
  });

  await nextTick();

  expect(progress()).not.toBeNull();

  await wrapper.setProps({ progressbar: false });

  expect(progress()).toBeNull();
});

test("it should not dismiss while its stack is expanded", async () => {
  vi.useFakeTimers();

  const wrapper = mountSnackbar({
    props: {
      duration: 1000,
      title: "Stack",
      modelValue: true,
      stackState: "collapsed",
    },
  });

  await nextTick();
  await vi.advanceTimersByTimeAsync(400);
  await wrapper.setProps({ stackState: "expanded" });
  await vi.advanceTimersByTimeAsync(5000);

  expect(wrapper.emitted("close")).toBeUndefined();

  await wrapper.setProps({ stackState: "collapsed" });
  await vi.advanceTimersByTimeAsync(500);

  expect(wrapper.emitted("close")).toBeUndefined();

  await vi.advanceTimersByTimeAsync(100);

  expect(wrapper.emitted("close")).toHaveLength(1);
});

test("it should show a spinner in place of the icon while loading", async () => {
  mountSnackbar({
    props: {
      icon: "info",
      loading: true,
      duration: false,
      title: "Saving",
      modelValue: true,
    },
  });

  await nextTick();

  expect(getPanel().getAttribute("aria-busy")).toBe("true");
  expect(getPanel().querySelector('[role="progressbar"]')).not.toBeNull();
});

test("it should resume when an update removes the focused button", async () => {
  vi.useFakeTimers();

  const showAction = ref(true);

  const wrapper = mountSnackbar({
    slots: {
      actions: () => (showAction.value ? h("button", "Undo") : null),
    },
    props: {
      title: "Focus",
      duration: 1000,
      modelValue: true,
      closeButton: false,
    },
  });

  await nextTick();
  getPanel().querySelector("button")!.focus();
  await vi.advanceTimersByTimeAsync(5000);

  expect(wrapper.emitted("close")).toBeUndefined();

  showAction.value = false;
  await nextTick();
  await vi.advanceTimersByTimeAsync(1000);

  expect(wrapper.emitted("close")).toHaveLength(1);
});

function swipePanel(panel: Element, points: { x?: number; y?: number }[]) {
  const send = (
    type: string,
    touches: { clientX: number; clientY: number }[],
  ) => {
    const event = new Event(type, { bubbles: true, cancelable: true });

    Object.defineProperty(event, "touches", { value: touches });
    panel.dispatchEvent(event);
  };

  send("touchstart", [{ clientX: 0, clientY: 0 }]);

  points.forEach((point) => {
    send("touchmove", [{ clientX: point.x ?? 0, clientY: point.y ?? 0 }]);
  });

  send("touchend", []);
}

test("it should close when swiped sideways", async () => {
  const wrapper = mountSnackbar({
    props: { title: "Saved", duration: false, modelValue: true },
  });

  await flushPromises();

  const panel = document.querySelector('[data-snackbar-part="panel"]')!;

  swipePanel(panel, [{ x: -40 }, { x: -120 }]);

  expect(panel.className).toContain("touch-pan-y");
  expect(wrapper.emitted("close")).toHaveLength(1);
});

test("it should not close on a swipe when swipeToClose is false", async () => {
  const wrapper = mountSnackbar({
    props: {
      title: "Saved",
      duration: false,
      modelValue: true,
      swipeToClose: false,
    },
  });

  await flushPromises();

  const panel = document.querySelector('[data-snackbar-part="panel"]')!;

  swipePanel(panel, [{ x: 40 }, { x: 120 }]);

  expect(wrapper.emitted("close")).toBeUndefined();
  expect(panel.className).not.toContain("touch-pan-y");
});

test("it should come back into view when the parent ignores a swipe", async () => {
  const wrapper = mount(Snackbar, {
    attachTo: document.body,
    props: {
      title: "Saved",
      duration: false,
      modelValue: true,
      "onUpdate:modelValue": () => {},
    },
  });

  mountedWrappers.push(wrapper);
  await flushPromises();

  swipePanel(getPanel(), [{ x: -40 }, { x: -120 }]);
  await flushPromises();

  expect(getPanel().style.opacity).toBe("");
  expect(getPanel().style.transform).toBe("");
  expect(wrapper.emitted("close")).toHaveLength(1);
});

test("it should not pause the timer on a tap", async () => {
  vi.useFakeTimers();

  const wrapper = mountSnackbar({
    props: { title: "Tap", duration: 1000, modelValue: true },
  });

  await nextTick();
  getPanel().dispatchEvent(
    new PointerEvent("pointerenter", { pointerType: "touch" }),
  );
  await vi.advanceTimersByTimeAsync(1000);

  expect(wrapper.emitted("close")).toHaveLength(1);
});
