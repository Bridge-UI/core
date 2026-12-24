// ** External Imports
import { mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { useModal, type ModalOwnProps } from "@/Components/Modal";

afterEach(() => {
  vi.unstubAllGlobals();
  resetLayerStackForTests();
  document.body.style.overflow = "";
});

function queueAnimationFrames() {
  const queue = new Map<number, FrameRequestCallback>();
  let nextId = 0;

  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    nextId += 1;
    queue.set(nextId, callback);

    return nextId;
  });

  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    queue.delete(id);
  });

  return () => {
    const pending = [...queue.values()];

    queue.clear();
    pending.forEach((callback) => {
      callback(0);
    });
  };
}

const libDefaults: Partial<ModalOwnProps> = {
  size: "md",
  blur: "none",
  autoFocus: false,
  teleportTo: "body",
  transition: "fade",
  closeOnEscape: true,
  closeOnOverlay: true,
  align: "middle-center",
};

function mountUseModal(
  props: Partial<ModalOwnProps> = {},
  show = ref(true),
  onShowChange?: (show: boolean) => void,
) {
  let result!: ReturnType<typeof useModal>;

  const Wrapper = defineComponent({
    setup() {
      result = useModal(props, libDefaults as Parameters<typeof useModal>[1], {
        show,
        onShowChange,
      });

      return () => h("div");
    },
  });

  const wrapper = mount(Wrapper);

  return { show, result, wrapper };
}

test("it should return default size as md", () => {
  const { result } = mountUseModal();

  expect(result.merged.value.size).toBe("md");
});

test("it should include max width class on panel bind", () => {
  const { result } = mountUseModal({ size: "sm" });

  expect(result.panelBind.value.class).toContain("sm:max-w-sm");
});

test("it should default closeOnOverlay and closeOnEscape to true", () => {
  const { result } = mountUseModal();

  expect(result.merged.value.closeOnEscape).toBe(true);
  expect(result.merged.value.closeOnOverlay).toBe(true);
});

test("it should set show to false when overlay is clicked", () => {
  const show = ref(true);

  const { result } = mountUseModal({ transition: "none" }, show);

  result.handleOverlayClick();

  expect(show.value).toBe(false);
});

test("it should finish closing when transitionend never fires", async () => {
  const show = ref(true);

  const { result } = mountUseModal({ transition: "fade" }, show);

  result.handleOverlayClick();

  expect(show.value).toBe(true);

  await vi.waitUntil(() => !show.value, { timeout: 1000 });

  expect(result.mounted.value).toBe(false);
});

test("it should wait for the first paint before entering", async () => {
  const flushFrame = queueAnimationFrames();

  const { result, wrapper } = mountUseModal({ transition: "fade" });

  await nextTick();
  flushFrame();
  await nextTick();

  expect(result.overlayBind.value["data-state"]).toBe("closed");

  flushFrame();
  await nextTick();

  expect(result.overlayBind.value["data-state"]).toBe("open");

  wrapper.unmount();
});

test("it should not reopen when closed before the enter frame fires", async () => {
  const flushFrame = queueAnimationFrames();

  const { result, wrapper } = mountUseModal({ transition: "fade" });

  await nextTick();
  result.handleOverlayClick();

  flushFrame();
  flushFrame();
  await nextTick();

  expect(result.overlayBind.value["data-state"]).toBe("closed");

  wrapper.unmount();
});

test("it should apply fade transition classes on overlay when transition is fade", () => {
  const { result } = mountUseModal({ transition: "fade" });

  expect(result.overlayBind.value.class).toContain(
    "data-[state=open]:opacity-100",
  );
  expect(result.overlayBind.value["data-state"]).toBeDefined();
});

test("it should disable fade transition when prefers-reduced-motion is set", () => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      matches: query.includes("reduce"),
    })),
  );

  const { result } = mountUseModal({ transition: "fade" });

  expect(result.overlayBind.value.class).not.toContain("duration-300");

  vi.unstubAllGlobals();
});

test("it should not close when persistent", () => {
  const show = ref(true);

  const { result } = mountUseModal({ persistent: true }, show);

  result.handleOverlayClick();

  expect(show.value).toBe(true);
});

test("it should close on escape keydown", () => {
  const show = ref(true);

  mountUseModal({ transition: "none" }, show);

  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

  expect(show.value).toBe(false);
});

test("it should call onShowChange once when the overlay closes the modal", async () => {
  const show = ref(true);
  const onShowChange = vi.fn();

  const { result } = mountUseModal({ transition: "none" }, show, onShowChange);

  result.handleOverlayClick();
  await nextTick();

  expect(show.value).toBe(false);
  expect(onShowChange).toHaveBeenCalledTimes(1);
});

test("it should call onShowChange once when a keepMounted modal leaves", async () => {
  vi.useFakeTimers();

  const show = ref(true);
  const onShowChange = vi.fn();

  const { result } = mountUseModal(
    { keepMounted: true, transition: "fade" },
    show,
    onShowChange,
  );

  result.handleOverlayClick();
  vi.advanceTimersByTime(1000);
  await nextTick();
  vi.advanceTimersByTime(1000);

  vi.useRealTimers();

  expect(show.value).toBe(false);
  expect(onShowChange).toHaveBeenCalledTimes(1);
});

test("it should stack a reopened keepMounted modal above a newer one", async () => {
  const firstShow = ref(true);

  const first = mountUseModal(
    { keepMounted: true, transition: "none" },
    firstShow,
  );

  firstShow.value = false;
  await nextTick();

  const second = mountUseModal({ transition: "none" }, ref(true));

  firstShow.value = true;
  await nextTick();

  const firstZIndex = Number(first.result.rootBind.value.style?.zIndex);
  const secondZIndex = Number(second.result.rootBind.value.style?.zIndex);

  expect(firstZIndex).toBeGreaterThan(secondZIndex);
});

test("it should close from the onClick of the overlay bind", () => {
  const onClick = vi.fn();

  const { show, result } = mountUseModal({
    transition: "none",
    customProps: { overlay: { onClick } },
  });

  result.overlayBind.value.onClick(new MouseEvent("click") as PointerEvent);

  expect(show.value).toBe(false);
  expect(onClick).toHaveBeenCalledTimes(1);
});
