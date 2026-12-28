// ** External Imports
import { isEqual } from "es-toolkit/compat";
import {
  computed,
  onBeforeUnmount,
  onUpdated,
  shallowRef,
  watch,
  type Ref,
} from "vue";

// ** Core Imports
import { getDataTableHeaderCells } from "@bridge-ui/core/Domain";

const EMPTY_WIDTHS: Record<string, number> = {};

/**
 * Rendered width of each header cell (`th[data-column-id]`), in px, for the
 * sticky offsets and the resize handles. Columns sized with classes or with
 * no width get their real width this way. Paused while a resize drag runs,
 * and measured again on the first update after it.
 */
export function useDataTableHeaderWidths({
  el,
  enabled,
  resizing,
  columnIds,
}: {
  columnIds: () => string[];
  el: Ref<null | HTMLElement>;
  enabled: () => boolean;
  resizing: { active: boolean };
}) {
  const widths = shallowRef(EMPTY_WIDTHS);

  let pending = false;
  let observer: undefined | ResizeObserver;

  function measure() {
    if (!el.value) {
      return;
    }

    if (resizing.active) {
      pending = true;

      return;
    }

    const next: Record<string, number> = {};

    getDataTableHeaderCells(el.value).forEach((cell) => {
      next[cell.dataset.columnId ?? ""] = Math.round(cell.offsetWidth);
    });

    if (!isEqual(widths.value, next)) {
      widths.value = next;
    }
  }

  watch(
    () => {
      return [el.value, enabled(), columnIds().join("\n")] as const;
    },
    ([root, on]) => {
      observer?.disconnect();
      observer = undefined;

      if (!root || !on || typeof ResizeObserver === "undefined") {
        return;
      }

      observer = new ResizeObserver(measure);
      getDataTableHeaderCells(root).forEach((cell) => {
        observer?.observe(cell);
      });
    },
    { flush: "post", immediate: true },
  );

  onUpdated(() => {
    if (pending && !resizing.active) {
      pending = false;
      measure();
    }
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
  });

  return computed(() => {
    return enabled() ? widths.value : EMPTY_WIDTHS;
  });
}
