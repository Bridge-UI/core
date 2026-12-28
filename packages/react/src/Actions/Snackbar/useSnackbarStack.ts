// ** External Imports
import { isEqual } from "es-toolkit/compat";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";

// ** Core Imports
import {
  getSnackbarStackLayout,
  type LayerId,
  type SnackbarStackState,
} from "@bridge-ui/core/Layer";
import { hasDocument } from "@bridge-ui/core/Runtime";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { BridgeSnackbarEntry } from "@/Actions/Snackbar/bridgeSnackbar.types";
import { derived } from "@/Utils";

export type SnackbarStackOptions = {
  /**
   * Entries of one position, oldest first.
   */
  entries: BridgeSnackbarEntry[];

  /**
   * Position of the stack on the viewport.
   */
  position: string;

  /**
   * Whether the snackbars stack behind the newest one.
   */
  stacked: boolean;
};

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
export function useSnackbarStack(options: SnackbarStackOptions) {
  const { entries, stacked, position } = options;

  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [touched, setTouched] = useState(false);
  const [heights, setHeights] = useState<Record<LayerId, number>>({});

  const stackRef = useRef<HTMLDivElement>(null);

  const itemsRef = useRef(new Map<LayerId, HTMLElement>());

  const hasVisible = derived(() => {
    return entries.some((entry) => entry.show);
  });

  // An empty stack starts collapsed, even if the pointer never left it.
  if (!hasVisible && (hovered || focused || touched)) {
    setHovered(false);
    setFocused(false);
    setTouched(false);
  }

  const expanded = derived(() => {
    return stacked && (hovered || focused || touched);
  });

  const stackState = derived((): undefined | SnackbarStackState => {
    if (!stacked) {
      return undefined;
    }

    return expanded ? "expanded" : "collapsed";
  });

  const layout = useMemo(() => {
    const items = entries.map((entry) => {
      return {
        id: entry.id,
        show: entry.show,
        height: heights[entry.id] ?? 0,
      };
    });

    return getSnackbarStackLayout(items, { expanded, position });
  }, [entries, heights, expanded, position]);

  /**
   * Front first, so the tab order starts at the newest snackbar.
   */
  const orderedEntries = useMemo(() => {
    return stacked ? [...entries].reverse() : entries;
  }, [entries, stacked]);

  const measure = useCallback(() => {
    const next: Record<LayerId, number> = {};

    itemsRef.current.forEach((item, id) => {
      next[id] = measurePanel(item);
    });

    setHeights((previous) => {
      return isEqual(previous, next) ? previous : next;
    });
  }, []);

  function handleFocus() {
    setFocused(true);
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setFocused(false);
    }
  }

  // A tap also enters the stack, and may never leave it: `touched` covers it.
  function handlePointerEnter(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch") {
      setHovered(true);
    }
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch") {
      setHovered(false);
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") {
      setTouched(true);
    }
  }

  useLayoutEffect(() => {
    if (!stacked) {
      return;
    }

    measure();

    // A closed snackbar takes the focus with it without a blur event.
    if (!stackRef.current?.contains(document.activeElement)) {
      setFocused(false);
    }
  }, [entries, stacked, measure]);

  useEffect(() => {
    if (!stacked || typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(measure);

    itemsRef.current.forEach((item) => {
      observer.observe(item);

      if (item.firstElementChild?.firstElementChild) {
        observer.observe(item.firstElementChild.firstElementChild);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, [entries, stacked, measure]);

  useEffect(() => {
    if (!touched || !hasDocument()) {
      return;
    }

    function collapseOutside(event: Event) {
      if (!stackRef.current?.contains(event.target as Node | null)) {
        setTouched(false);
      }
    }

    document.addEventListener("pointerdown", collapseOutside, true);

    return () => {
      document.removeEventListener("pointerdown", collapseOutside, true);
    };
  }, [touched]);

  const stackBind = derived(() => {
    if (!stacked) {
      return {
        className: cn({
          "flex w-full max-w-sm gap-y-2 pointer-events-auto": true,
          "flex-col": position.startsWith("top"),
          "flex-col-reverse": !position.startsWith("top"),
        }),
      };
    }

    return {
      ref: stackRef,
      onBlur: handleBlur,
      onFocus: handleFocus,
      "data-snackbar-stack": "",
      style: { height: layout.height },
      onPointerDown: handlePointerDown,
      onPointerEnter: handlePointerEnter,
      onPointerLeave: handlePointerLeave,
      "data-expanded": expanded ? "true" : "false",
      className: "relative w-full max-w-sm pointer-events-auto",
    };
  });

  function itemRef(id: LayerId) {
    return (element: null | HTMLDivElement) => {
      if (element) {
        itemsRef.current.set(id, element);

        return;
      }

      itemsRef.current.delete(id);
    };
  }

  function itemBind(id: LayerId) {
    const item = layout.items[id];

    if (!stacked || !item) {
      return { "data-snackbar-item": "" };
    }

    const collapsedBehind = !expanded && !item.front;

    return {
      ref: itemRef(id),
      style: item.style,
      "data-snackbar-item": "",
      inert: collapsedBehind ? true : undefined,
      "data-front": item.front ? "true" : "false",
      className: cn({
        "absolute inset-x-0 transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none": true,
        "[&>[data-snackbar-part=panel]>*]:transition-opacity": true,
        "[&>[data-snackbar-part=panel]>*]:opacity-0": collapsedBehind,
        "top-0": position.startsWith("top"),
        "bottom-0": !position.startsWith("top"),
      }),
    };
  }

  function panelHeight(id: LayerId) {
    return layout.items[id]?.panelHeight;
  }

  return {
    itemBind,
    stackBind,
    stackState,
    panelHeight,
    orderedEntries,
  };
}
