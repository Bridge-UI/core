// ** External Imports
import { isEqual } from "es-toolkit/compat";
import {
  computed,
  onBeforeUnmount,
  ref,
  watch,
  type ComponentPublicInstance,
} from "vue";

// ** Core Imports
import {
  getSnackbarStackLayout,
  type LayerId,
  type SnackbarStackState,
} from "@bridge-ui/core/Layer";
import { hasDocument } from "@bridge-ui/core/Runtime";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { BridgeSnackbarStackProps } from "@/Actions/Snackbar/bridgeSnackbar.types";
import { resolveVnodeRefElement } from "@/Utils";

/**
 * Natural height of a snackbar panel, even while it is clamped behind the
 * front one.
 */
function measurePanel(item: HTMLElement): number {
  const panel = item.firstElementChild;

  if (!(panel instanceof HTMLElement)) {
    return 0;
  }

  return panel.scrollHeight + panel.offsetHeight - panel.clientHeight;
}

/**
 * Lays out the snackbars of one host position. Stacked, the newest stays in
 * front and the stack expands while the pointer or the focus is inside, or
 * after a tap until the next tap outside.
 */
export function useSnackbarStack(props: BridgeSnackbarStackProps) {
  const focused = ref(false);
  const hovered = ref(false);
  const touched = ref(false);
  const heights = ref<Record<LayerId, number>>({});

  const stackRef = ref<null | HTMLElement>(null);

  let observer: null | ResizeObserver = null;
  const items = new Map<LayerId, HTMLElement>();

  const hasVisible = computed(() => {
    return props.entries.some((entry) => entry.show);
  });

  const expanded = computed(() => {
    return props.stacked && (hovered.value || focused.value || touched.value);
  });

  const stackState = computed((): undefined | SnackbarStackState => {
    if (!props.stacked) {
      return undefined;
    }

    return expanded.value ? "expanded" : "collapsed";
  });

  const top = computed(() => {
    return props.position.startsWith("top");
  });

  const layout = computed(() => {
    const entries = props.entries.map((entry) => {
      return {
        id: entry.id,
        show: entry.show,
        height: heights.value[entry.id] ?? 0,
      };
    });

    return getSnackbarStackLayout(entries, {
      expanded: expanded.value,
      position: props.position,
    });
  });

  /**
   * Front first, so the tab order starts at the newest snackbar.
   */
  const orderedEntries = computed(() => {
    return props.stacked ? [...props.entries].reverse() : props.entries;
  });

  function measure() {
    const next: Record<LayerId, number> = {};

    items.forEach((item, id) => {
      next[id] = measurePanel(item);
    });

    if (!isEqual(heights.value, next)) {
      heights.value = next;
    }
  }

  function observeItems() {
    observer?.disconnect();
    observer = null;

    if (!props.stacked || typeof ResizeObserver === "undefined") {
      return;
    }

    observer = new ResizeObserver(measure);

    items.forEach((item) => {
      observer?.observe(item);

      if (item.firstElementChild?.firstElementChild) {
        observer?.observe(item.firstElementChild.firstElementChild);
      }
    });
  }

  function setStackRef(element: null | Element | ComponentPublicInstance) {
    stackRef.value = resolveVnodeRefElement(element);
  }

  function setItemRef(
    id: LayerId,
    element: null | Element | ComponentPublicInstance,
  ) {
    const item = resolveVnodeRefElement(element);

    if (item) {
      items.set(id, item);

      return;
    }

    items.delete(id);
  }

  function handleFocusOut(event: FocusEvent) {
    if (!stackRef.value?.contains(event.relatedTarget as Node | null)) {
      focused.value = false;
    }
  }

  // A tap also enters the stack, and may never leave it: `touched` covers it.
  function handlePointerEnter(event: PointerEvent) {
    if (event.pointerType !== "touch") {
      hovered.value = true;
    }
  }

  function handlePointerLeave(event: PointerEvent) {
    if (event.pointerType !== "touch") {
      hovered.value = false;
    }
  }

  function handlePointerDown(event: PointerEvent) {
    if (event.pointerType === "touch") {
      touched.value = true;
    }
  }

  function collapseOutside(event: Event) {
    if (!stackRef.value?.contains(event.target as Node | null)) {
      touched.value = false;
    }
  }

  // An empty stack starts collapsed, even if the pointer never left it.
  watch(hasVisible, (visible) => {
    if (!visible) {
      focused.value = false;
      hovered.value = false;
      touched.value = false;
    }
  });

  watch(
    [() => props.entries, () => props.stacked],
    ([, stacked]) => {
      if (!stacked) {
        observeItems();

        return;
      }

      measure();
      observeItems();

      // A closed snackbar takes the focus with it without a focusout event.
      if (hasDocument() && !stackRef.value?.contains(document.activeElement)) {
        focused.value = false;
      }
    },
    { flush: "post", immediate: true },
  );

  watch(touched, (value, _previous, onCleanup) => {
    if (!value || !hasDocument()) {
      return;
    }

    document.addEventListener("pointerdown", collapseOutside, true);

    onCleanup(() => {
      document.removeEventListener("pointerdown", collapseOutside, true);
    });
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    observer = null;
  });

  const stackBind = computed(() => {
    if (!props.stacked) {
      return {
        class: cn({
          "flex w-full max-w-sm gap-y-2 pointer-events-auto": true,
          "flex-col": top.value,
          "flex-col-reverse": !top.value,
        }),
      };
    }

    return {
      "data-snackbar-stack": "",
      onFocusout: handleFocusOut,
      onPointerdown: handlePointerDown,
      onPointerenter: handlePointerEnter,
      onPointerleave: handlePointerLeave,
      style: { height: `${layout.value.height}px` },
      "data-expanded": expanded.value ? "true" : "false",
      class: "relative w-full max-w-sm pointer-events-auto",
      onFocusin: () => {
        focused.value = true;
      },
    };
  });

  function itemBind(id: LayerId) {
    const item = layout.value.items[id];

    if (!props.stacked || !item) {
      return { "data-snackbar-item": "" };
    }

    const collapsedBehind = !expanded.value && !item.front;

    return {
      style: item.style,
      "data-snackbar-item": "",
      inert: collapsedBehind ? true : undefined,
      "data-front": item.front ? "true" : "false",
      class: cn({
        "absolute inset-x-0 transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none": true,
        "[&>[data-snackbar-part=panel]>*]:transition-opacity": true,
        "[&>[data-snackbar-part=panel]>*]:opacity-0": collapsedBehind,
        "top-0": top.value,
        "bottom-0": !top.value,
      }),
    };
  }

  function panelHeight(id: LayerId) {
    return layout.value.items[id]?.panelHeight;
  }

  return {
    itemBind,
    stackBind,
    setItemRef,
    stackState,
    panelHeight,
    setStackRef,
    orderedEntries,
  };
}
