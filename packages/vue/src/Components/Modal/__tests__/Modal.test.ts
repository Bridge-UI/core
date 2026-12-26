// ** External Imports
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vitest";
import { defineComponent, h, ref } from "vue";

// ** Core Imports
import {
  LAYER_STACK_BASE_Z_INDEX,
  resetLayerStackForTests,
} from "@bridge-ui/core/Layer";

// ** Local Imports
import { Card } from "@/Components/Card";
import { Drawer } from "@/Components/Drawer";
import { Menu } from "@/Components/Menu";
import { Modal, useModalClose } from "@/Components/Modal";
import { Select } from "@/Components/Select";

afterEach(async () => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount();
  }

  await flushPromises();
  resetLayerStackForTests();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

const mountedWrappers: Array<ReturnType<typeof mount<typeof Modal>>> = [];

function mountModal(options: Parameters<typeof mount<typeof Modal>>[1] = {}) {
  const wrapper = mount(Modal, {
    attachTo: document.body,
    ...options,
    props: {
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
  const wrapper = mountModal({ props: { modelValue: false } });

  expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  expect(wrapper.findComponent({ name: "Teleport" }).exists()).toBe(false);
});

test("it should teleport to body when modelValue is true", () => {
  mountModal({
    props: { modelValue: true },
    slots: { default: "Modal body" },
  });

  const dialog = document.body.querySelector('[role="dialog"]');

  expect(dialog).not.toBeNull();
  expect(document.body.textContent).toContain("Modal body");
});

test("it should support controlled modelValue without closing when persistent", async () => {
  const wrapper = mountModal({
    slots: { default: "Persistent" },
    props: {
      modelValue: true,
      persistent: true,
    },
  });

  const overlay = document.body.querySelector(".bg-black\\/50");

  await overlay?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

  expect(wrapper.emitted("update:modelValue")).toBeUndefined();
});

test("it should not close when clicking inside the panel", async () => {
  const wrapper = mountModal({
    props: { modelValue: true },
    slots: { default: '<button type="button">Inner</button>' },
  });

  const inner = [...document.body.querySelectorAll("button")].find((button) => {
    return button.textContent?.includes("Inner");
  });

  await inner?.click();

  expect(wrapper.emitted("update:modelValue")).toBeUndefined();
});

test("it should apply size classes on the panel from sm breakpoint", () => {
  mountModal({
    slots: { default: "Sized" },
    props: { size: "lg", modelValue: true },
  });

  const panel = document.body.querySelector('[role="dialog"]');

  expect(panel?.className).toContain("sm:max-w-lg");
});

test("it should apply blur classes on the overlay", () => {
  mountModal({
    slots: { default: "Blur" },
    props: { blur: "md", modelValue: true },
  });

  const overlay = document.body.querySelector(".bg-black\\/50");

  expect(overlay?.className).toContain("backdrop-blur-md");
});

test("it should apply align classes on the wrapper", () => {
  mountModal({
    slots: { default: "Align" },
    props: { modelValue: true, align: "top-start" },
  });

  const wrapper = document.body.querySelector(".flex.min-h-full.w-full");

  expect(wrapper?.className).toContain("items-start");
  expect(wrapper?.className).toContain("justify-start");
  expect(wrapper?.className).not.toContain("items-end");
});

test("it should apply middle-end align classes on the wrapper", () => {
  mountModal({
    slots: { default: "Align" },
    props: { modelValue: true, align: "middle-end" },
  });

  const wrapper = document.body.querySelector(".flex.min-h-full.w-full");

  expect(wrapper?.className).toContain("justify-end");
  expect(wrapper?.className).toContain("items-center");
});

test("it should render a Card inside the default slot", () => {
  mountModal({
    props: { modelValue: true },
    slots: {
      default: {
        components: { Card },
        template: '<Card title="In modal">Body</Card>',
      },
    },
  });

  expect(document.body.textContent).toContain("Body");
  expect(document.body.textContent).toContain("In modal");
});

test("it should close on overlay click", async () => {
  const wrapper = mountModal({
    props: { modelValue: true, transition: "none" },
  });

  const overlay = document.body.querySelector(".bg-black\\/50");

  await overlay?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

  expect(wrapper.emitted("update:modelValue")).toEqual([[false]]);
});

test("it should close on wrapper backdrop click", async () => {
  const wrapper = mountModal({
    slots: { default: "<div>content</div>" },
    props: { modelValue: true, transition: "none" },
  });

  const el = document.body.querySelector(".flex.min-h-full.w-full");

  const event = new MouseEvent("click", { bubbles: true });

  Object.defineProperty(event, "target", { value: el });
  Object.defineProperty(event, "currentTarget", { value: el });

  el?.dispatchEvent(event);

  expect(wrapper.emitted("update:modelValue")).toEqual([[false]]);
});

test("it should close on escape key", async () => {
  const wrapper = mountModal({
    props: { modelValue: true, transition: "none" },
  });

  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

  expect(wrapper.emitted("update:modelValue")).toEqual([[false]]);
});

test("it should emit close when closing", async () => {
  const wrapper = mountModal({
    props: { modelValue: true, transition: "none" },
  });

  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

  expect(wrapper.emitted("close")).toHaveLength(1);
});

test("it should not close on escape when closeOnEscape is false", async () => {
  const wrapper = mountModal({
    props: { modelValue: true, closeOnEscape: false },
  });

  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

  expect(wrapper.emitted("update:modelValue")).toBeUndefined();
});

test("it should not close on overlay when closeOnOverlay is false", async () => {
  const wrapper = mountModal({
    props: { modelValue: true, closeOnOverlay: false },
  });

  const overlay = document.body.querySelector(".bg-black\\/50");

  await overlay?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

  expect(wrapper.emitted("update:modelValue")).toBeUndefined();
});

test("it should render nested modals with separate dialog layers", () => {
  const App = defineComponent({
    setup() {
      const outer = ref(true);
      const inner = ref(true);

      return () =>
        h(
          Modal,
          {
            transition: "none",
            modelValue: outer.value,
            "onUpdate:modelValue": (value: boolean) => {
              outer.value = value;
            },
          },
          () =>
            h(
              Modal,
              {
                transition: "none",
                modelValue: inner.value,
                "onUpdate:modelValue": (value: boolean) => {
                  inner.value = value;
                },
              },
              () => h("div", "Inner"),
            ),
        );
    },
  });

  const wrapper = mount(App, { attachTo: document.body });

  mountedWrappers.push(wrapper);

  expect(document.body.querySelectorAll('[role="dialog"]')).toHaveLength(2);
});

test("it should close only the topmost nested modal on escape", async () => {
  const outer = ref(true);
  const inner = ref(true);

  const App = defineComponent({
    setup() {
      return () =>
        h(
          Modal,
          {
            transition: "none",
            modelValue: outer.value,
            "onUpdate:modelValue": (value: boolean) => {
              outer.value = value;
            },
          },
          () =>
            h(
              Modal,
              {
                transition: "none",
                modelValue: inner.value,
                "onUpdate:modelValue": (value: boolean) => {
                  inner.value = value;
                },
              },
              () => h("div", "Inner"),
            ),
        );
    },
  });

  const wrapper = mount(App, { attachTo: document.body });

  mountedWrappers.push(wrapper);

  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

  expect(outer.value).toBe(true);
  expect(inner.value).toBe(false);
});

test("it should keep body scroll locked when an inner modal closes", async () => {
  const outer = ref(true);
  const inner = ref(true);

  const App = defineComponent({
    setup() {
      return () =>
        h(
          Modal,
          {
            transition: "none",
            modelValue: outer.value,
            "onUpdate:modelValue": (value: boolean) => {
              outer.value = value;
            },
          },
          () =>
            h(
              Modal,
              {
                transition: "none",
                modelValue: inner.value,
                "onUpdate:modelValue": (value: boolean) => {
                  inner.value = value;
                },
              },
              () => h("div", "Inner"),
            ),
        );
    },
  });

  const wrapper = mount(App, { attachTo: document.body });

  mountedWrappers.push(wrapper);

  expect(document.body.style.overflow).toBe("hidden");

  inner.value = false;

  await flushPromises();

  expect(outer.value).toBe(true);
  expect(document.body.style.overflow).toBe("hidden");
});

test("it should assign incremental z-index to nested modals", () => {
  const App = defineComponent({
    setup() {
      const outer = ref(true);
      const inner = ref(true);

      return () =>
        h(
          Modal,
          {
            modelValue: outer.value,
            "onUpdate:modelValue": (value: boolean) => {
              outer.value = value;
            },
          },
          () =>
            h(
              Modal,
              {
                modelValue: inner.value,
                "onUpdate:modelValue": (value: boolean) => {
                  inner.value = value;
                },
              },
              () => h("div", "Inner"),
            ),
        );
    },
  });

  const wrapper = mount(App, { attachTo: document.body });

  mountedWrappers.push(wrapper);

  const roots = [
    ...document.body.querySelectorAll<HTMLElement>(
      ".fixed.inset-0.overflow-y-auto",
    ),
  ];

  expect(roots).toHaveLength(2);
  expect(Number(roots[0]?.style.zIndex)).toBeLessThan(
    Number(roots[1]?.style.zIndex),
  );
});

test("it should refresh z-index when a sibling modal unmounts", async () => {
  const outer = ref(true);
  const middle = ref(true);
  const inner = ref(true);

  const App = defineComponent({
    setup() {
      return () =>
        h("div", [
          h(
            Modal,
            {
              transition: "none",
              modelValue: outer.value,
              "onUpdate:modelValue": (value: boolean) => {
                outer.value = value;
              },
            },
            () => "Outer",
          ),
          h(
            Modal,
            {
              transition: "none",
              modelValue: middle.value,
              "onUpdate:modelValue": (value: boolean) => {
                middle.value = value;
              },
            },
            () => "Middle",
          ),
          h(
            Modal,
            {
              transition: "none",
              modelValue: inner.value,
              "onUpdate:modelValue": (value: boolean) => {
                inner.value = value;
              },
            },
            () => "Inner",
          ),
        ]);
    },
  });

  const wrapper = mount(App, { attachTo: document.body });

  mountedWrappers.push(wrapper);

  await flushPromises();

  expect(document.body.querySelectorAll('[role="dialog"]')).toHaveLength(3);

  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

  await flushPromises();

  expect(inner.value).toBe(false);

  await flushPromises();

  expect(document.body.querySelectorAll('[role="dialog"]')).toHaveLength(2);

  const zIndexes = [
    ...document.body.querySelectorAll<HTMLElement>('[role="dialog"]'),
  ]
    .map((panel) => {
      return Number(panel.parentElement?.parentElement?.style.zIndex);
    })
    .sort((left, right) => left - right);

  expect(zIndexes).toEqual([
    LAYER_STACK_BASE_Z_INDEX,
    LAYER_STACK_BASE_Z_INDEX + 1,
  ]);
});

test("it should not render backdrop when hideBackdrop is true", () => {
  const wrapper = mountModal({
    slots: { default: "No backdrop" },
    props: { modelValue: true, hideBackdrop: true },
  });

  expect(wrapper.props("hideBackdrop")).toBe(true);
  expect(document.body.querySelector('[data-modal-part="overlay"]')).toBeNull();
});

test("it should skip scroll lock when disableScrollLock is true", () => {
  mountModal({
    slots: { default: "Scrollable page" },
    props: { modelValue: true, disableScrollLock: true },
  });

  expect(document.body.style.overflow).not.toBe("hidden");
});

test("it should keep dialog mounted when keepMounted is true", async () => {
  const wrapper = mountModal({
    slots: { default: "Kept" },
    props: {
      modelValue: true,
      keepMounted: true,
      transition: "none",
    },
  });

  await wrapper.setProps({ modelValue: false });
  await flushPromises();

  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
});

test("it should keep overlay content mounted while the leave transition runs", async () => {
  const wrapper = mountModal({
    slots: { default: "Modal body" },
    props: { modelValue: true, transition: "fade" },
  });

  await flushPromises();
  await wrapper.setProps({ modelValue: false });
  await flushPromises();

  expect(document.body.textContent).toContain("Modal body");
  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
});

test("it should scroll inside panel when scroll is paper", () => {
  mountModal({
    slots: { default: "Paper scroll" },
    props: { scroll: "paper", modelValue: true },
  });

  const panel = document.body.querySelector('[role="dialog"]');

  expect(panel?.className).toContain("overflow-y-auto");
  expect(panel?.className).toContain("bridge-scroll-fade-y");
  expect(panel?.className).toContain("bridge-hide-scrollbar");
  expect(panel?.className).toContain("max-h-[calc(100dvh-2rem)]");
});

test("it should keep focus inside the inner nested modal", async () => {
  const App = defineComponent({
    setup() {
      return () =>
        h(Modal, { modelValue: true, transition: "none" }, () => [
          h("button", { type: "button", "aria-label": "Outer close" }, "X"),
          h(Modal, { modelValue: true, transition: "none" }, () =>
            h("button", { type: "button" }, "Inner action"),
          ),
        ]);
    },
  });

  const wrapper = mount(App, { attachTo: document.body });

  mountedWrappers.push(wrapper);
  await flushPromises();

  const inner = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "Inner action",
  ) as HTMLButtonElement;

  inner.focus();

  expect(document.activeElement).toBe(inner);
});

test("it should keep focus inside a nested menu overlay", async () => {
  const App = defineComponent({
    setup() {
      return () =>
        h(Modal, { modelValue: true, transition: "none" }, () => [
          h("button", { type: "button", "aria-label": "Close" }, "X"),
          h(Menu, { modelValue: true }, () =>
            h("button", { type: "button" }, "Pick"),
          ),
        ]);
    },
  });

  const wrapper = mount(App, { attachTo: document.body });

  mountedWrappers.push(wrapper);
  await flushPromises();

  const item = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "Pick",
  ) as HTMLButtonElement;

  item.focus();

  expect(document.activeElement).toBe(item);
});

test("it should keep focus inside a nested drawer overlay", async () => {
  const App = defineComponent({
    setup() {
      return () =>
        h(Modal, { modelValue: true, transition: "none" }, () => [
          h("button", { type: "button", "aria-label": "Close" }, "X"),
          h(Drawer, { modelValue: true, transition: "none" }, () =>
            h("button", { type: "button" }, "Drawer action"),
          ),
        ]);
    },
  });

  const wrapper = mount(App, { attachTo: document.body });

  mountedWrappers.push(wrapper);
  await flushPromises();

  const inner = Array.from(document.body.querySelectorAll("button")).find(
    (node) => node.textContent === "Drawer action",
  ) as HTMLButtonElement;

  inner.focus();

  expect(document.activeElement).toBe(inner);
});

test("it should lock scroll again when reopened while leaving", async () => {
  const wrapper = mountModal({ props: { modelValue: true } });

  await flushPromises();

  expect(document.body.style.overflow).toBe("hidden");

  await wrapper.setProps({ modelValue: false });

  expect(document.body.style.overflow).not.toBe("hidden");

  await wrapper.setProps({ modelValue: true });

  expect(document.body.style.overflow).toBe("hidden");
});

test("it should close on Escape while focus is on a closed Select", async () => {
  const wrapper = mountModal({
    props: { modelValue: true, transition: "none" },
    slots: {
      default: () =>
        h(Select, {
          "aria-label": "Fruit",
          options: [{ label: "Apple", value: "apple" }],
        }),
    },
  });

  await flushPromises();

  const select = document.body.querySelector<HTMLElement>('[role="combobox"]');

  select?.focus();
  select?.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    }),
  );
  await flushPromises();

  expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([false]);
});

test("it should name and describe the dialog", () => {
  mountModal({
    props: {
      modelValue: true,
      ariaLabel: "Settings",
      ariaLabelledBy: "settings-title",
      ariaDescribedBy: "settings-description",
    },
  });

  const dialog = document.body.querySelector('[role="dialog"]')!;

  expect(dialog.getAttribute("aria-label")).toBe("Settings");
  expect(dialog.getAttribute("aria-labelledby")).toBe("settings-title");
  expect(dialog.getAttribute("aria-describedby")).toBe("settings-description");
});

const CancelButton = defineComponent({
  setup() {
    const { requestClose } = useModalClose();

    return () => h("button", { onClick: requestClose }, "Cancel");
  },
});

function pressEscape() {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
}

test("it should keep the modal open when beforeClose returns false", async () => {
  const beforeClose = vi.fn(() => false);

  const wrapper = mountModal({
    props: { beforeClose, modelValue: true, transition: "none" },
  });

  pressEscape();
  await flushPromises();

  expect(wrapper.emitted("close")).toBeUndefined();
  expect(beforeClose).toHaveBeenCalledWith({ reason: "escape" });
});

test("it should close after an async beforeClose allows it", async () => {
  const answer = Promise.withResolvers<boolean>();
  const beforeClose = vi.fn(() => answer.promise);

  const wrapper = mountModal({
    props: { beforeClose, modelValue: true, transition: "none" },
  });

  document.body
    .querySelector<HTMLElement>('[data-modal-part="overlay"]')!
    .click();
  pressEscape();

  expect(beforeClose).toHaveBeenCalledTimes(1);
  expect(beforeClose).toHaveBeenCalledWith({ reason: "overlay" });

  answer.resolve(true);
  await flushPromises();

  expect(wrapper.emitted("close")).toHaveLength(1);
});

test("it should not call beforeClose when persistent blocks Escape", async () => {
  const beforeClose = vi.fn(() => true);

  mountModal({
    props: {
      beforeClose,
      persistent: true,
      modelValue: true,
      transition: "none",
    },
  });

  pressEscape();
  await flushPromises();

  expect(beforeClose).not.toHaveBeenCalled();
});

test("it should request the close from the content through beforeClose", async () => {
  const beforeClose = vi.fn(() => true);

  const wrapper = mountModal({
    slots: { default: () => h(CancelButton) },
    props: {
      beforeClose,
      persistent: true,
      modelValue: true,
      transition: "none",
    },
  });

  await flushPromises();
  document.body.querySelector("button")!.click();
  await flushPromises();

  expect(wrapper.emitted("close")).toHaveLength(1);
  expect(beforeClose).toHaveBeenCalledWith({ reason: "request" });
});

test("it should do nothing when useModalClose is used outside a modal", () => {
  const wrapper = mount(CancelButton);

  expect(() => wrapper.find("button").element.click()).not.toThrow();
});

const StackedModals = defineComponent({
  props: {
    innerOpen: { type: Boolean, default: true },
    stackEffect: { type: String, default: undefined },
  },
  setup(props) {
    return () => [
      h(
        Modal,
        {
          modelValue: true,
          transition: "none",
          stackEffect: props.stackEffect,
        },
        () => "Below",
      ),
      h(
        Modal,
        { transition: "none", modelValue: props.innerOpen },
        () => "Above",
      ),
    ];
  },
});

function getModalParts(label: string) {
  const panel = Array.from(
    document.body.querySelectorAll<HTMLElement>('[role="dialog"]'),
  ).find((element) => element.textContent?.trim() === label)!;

  const root = panel.parentElement!.parentElement!;

  return {
    wrapper: panel.parentElement!,
    overlay: root.querySelector('[data-modal-part="overlay"]')!,
  };
}

test("it should cascade the modal below while another one is open", async () => {
  const wrapper = mount(StackedModals, {
    attachTo: document.body,
    props: { stackEffect: "cascade" },
  });

  await flushPromises();

  const below = getModalParts("Below");

  expect(below.wrapper.className).toContain("scale-x-(--bridge-stack-scale-x)");
  expect(below.wrapper.style.getPropertyValue("--bridge-stack-y")).toBe(
    "-16px",
  );
  expect(getModalParts("Above").overlay.className).toContain("bg-transparent");

  await wrapper.setProps({ innerOpen: false });
  await flushPromises();

  expect(below.wrapper.className).not.toContain("scale-x-");
  expect(below.wrapper.className).toContain("transition-[opacity,scale");
  expect(below.wrapper.style.getPropertyValue("--bridge-stack-y")).toBe("");

  wrapper.unmount();
});

test("it should hide and blur the modal below", async () => {
  const wrapper = mount(StackedModals, {
    attachTo: document.body,
    props: { stackEffect: "hide" },
  });

  await flushPromises();

  expect(getModalParts("Below").wrapper.className).toContain("opacity-0");

  await wrapper.setProps({ stackEffect: "blur" });
  await flushPromises();

  expect(getModalParts("Below").wrapper.className).toContain("blur-xs");

  wrapper.unmount();
});

test("it should keep the modal below in place with dim by default", async () => {
  const wrapper = mount(StackedModals, { attachTo: document.body });

  await flushPromises();

  const below = getModalParts("Below");

  expect(below.wrapper.className).not.toContain("transition-[opacity");
  expect(getModalParts("Above").overlay.className).toContain("bg-black/50");
  expect(getModalParts("Above").overlay.className).not.toContain(
    "bg-transparent",
  );

  wrapper.unmount();
});

test("it should cascade a modal below a drawer", async () => {
  const Mixed = defineComponent({
    setup() {
      return () => [
        h(
          Modal,
          { modelValue: true, transition: "none", stackEffect: "cascade" },
          () => "Below",
        ),
        h(Drawer, { modelValue: true, transition: "none" }, () => "Above"),
      ];
    },
  });

  const wrapper = mount(Mixed, { attachTo: document.body });

  await flushPromises();

  const { wrapper: element } = getModalParts("Below");

  expect(element.style.getPropertyValue("--bridge-stack-y")).toBe("-16px");

  wrapper.unmount();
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

function findDialog() {
  return document.body.querySelector('[role="dialog"]')!;
}

test("it should close a bottom modal swiped down with the swipe reason", async () => {
  const beforeClose = vi.fn(() => true);

  const wrapper = mountModal({
    props: {
      beforeClose,
      modelValue: true,
      transition: "none",
      swipeToClose: true,
      align: "bottom-center",
    },
  });

  await flushPromises();
  swipePanel(findDialog(), [{ y: 40 }, { y: 200 }]);
  await flushPromises();

  expect(wrapper.emitted("close")).toHaveLength(1);
  expect(beforeClose).toHaveBeenCalledWith({ reason: "swipe" });
});

test("it should ignore a swipe on a modal that is not at the bottom", async () => {
  const wrapper = mountModal({
    props: { modelValue: true, transition: "none", swipeToClose: true },
  });

  await flushPromises();
  swipePanel(findDialog(), [{ y: 40 }, { y: 200 }]);
  await flushPromises();

  expect(wrapper.emitted("close")).toBeUndefined();
});

test("it should ignore a swipe on a persistent modal", async () => {
  const wrapper = mountModal({
    props: {
      persistent: true,
      modelValue: true,
      transition: "none",
      swipeToClose: true,
      align: "bottom-center",
    },
  });

  await flushPromises();
  swipePanel(findDialog(), [{ y: 40 }, { y: 200 }]);
  await flushPromises();

  expect(wrapper.emitted("close")).toBeUndefined();
});

test.each([
  ["overlay", ".bg-black\\/50"],
  ["wrapper", ".flex.min-h-full.w-full"],
] as const)(
  "it should run the %s onClick from customProps and close",
  async (part, selector) => {
    const onClick = vi.fn();

    const wrapper = mountModal({
      slots: { default: "Closable" },
      props: {
        modelValue: true,
        transition: "none",
        customProps: { [part]: { onClick } },
      },
    });

    document.body
      .querySelector(selector)
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    await flushPromises();

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(wrapper.props("modelValue")).toBe(false);
  },
);
