// ** External Imports
import { isEqual } from "es-toolkit/compat";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

// ** Core Imports
import { getDataTableHeaderCells } from "@bridge-ui/core/Domain";

const EMPTY_WIDTHS: Record<string, number> = {};

/**
 * Rendered width of each header cell (`th[data-column-id]`), in px, for the
 * sticky offsets and the resize handles. Columns sized with classes or with
 * no width get their real width this way. Paused while a resize drag runs,
 * and measured again on the first render after it.
 */
export function useDataTableHeaderWidths({
  el,
  enabled,
  columnIds,
  resizingRef,
}: {
  columnIds: string[];
  el: null | HTMLElement;
  enabled: boolean;
  resizingRef: RefObject<boolean>;
}) {
  const [widths, setWidths] = useState(EMPTY_WIDTHS);

  /**
   * Set when a size change came in during a drag.
   */
  const pendingRef = useRef(false);

  const columnKey = columnIds.join("\n");

  const measure = useCallback(() => {
    if (!el) {
      return;
    }

    if (resizingRef.current) {
      pendingRef.current = true;

      return;
    }

    const next: Record<string, number> = {};

    getDataTableHeaderCells(el).forEach((cell) => {
      next[cell.dataset.columnId ?? ""] = Math.round(cell.offsetWidth);
    });

    setWidths((current) => {
      return isEqual(current, next) ? current : next;
    });
  }, [el, resizingRef]);

  useEffect(() => {
    if (!el || !enabled || typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(measure);

    getDataTableHeaderCells(el).forEach((cell) => {
      observer.observe(cell);
    });

    return () => {
      observer.disconnect();
    };
  }, [el, enabled, measure, columnKey]);

  useEffect(() => {
    if (pendingRef.current && !resizingRef.current) {
      pendingRef.current = false;
      measure();
    }
  });

  return enabled ? widths : EMPTY_WIDTHS;
}
