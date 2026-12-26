// ** External Imports
import { isNumber } from "es-toolkit/compat";
import {
  useCallback,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

// ** Core Imports
import {
  clampDataTableColumnWidth,
  DATATABLE_MIN_WIDTH_VAR,
  DATATABLE_RESIZE_STEP_PX,
  getDataTableColumnReservedPx,
  setDataTableColumnWidth,
  type DataTableColumnWidths,
  type DataTableHeaderView,
} from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";

/**
 * Width of the header cell that holds `handle`, and whether the table runs
 * right to left.
 */
function measureHeader(handle: HTMLElement) {
  const cell = handle.closest<HTMLElement>("th");

  return {
    cell,
    width: cell?.getBoundingClientRect().width ?? 0,
    rtl: cell ? getComputedStyle(cell).direction === "rtl" : false,
  };
}

/**
 * Resize handles of the header cells. A drag writes the width straight to the
 * header cell, so the rows do not render on every move, and reports it when
 * it ends. The table grows along, so the other columns keep their space.
 * Double click or Enter go back to the original width; arrow keys
 * resize by {@link DATATABLE_RESIZE_STEP_PX}.
 */
export function useDataTableColumnResize({
  readWidths,
  applyWidths,
}: {
  applyWidths: (widths: DataTableColumnWidths) => void;
  readWidths: () => DataTableColumnWidths;
}) {
  const resolveMessage = useResolveMessage();

  /**
   * Set while a drag is in progress, so the header widths are not measured
   * on every move.
   */
  const resizingRef = useRef(false);

  const commitWidth = useCallback(
    (columnId: string, width: null | number) => {
      applyWidths(setDataTableColumnWidth(readWidths(), columnId, width));
    },
    [readWidths, applyWidths],
  );

  const getResizeHandleBind = useCallback(
    (header: DataTableHeaderView<unknown>) => {
      const width = isNumber(header.width) ? header.width : header.widthPx;

      return {
        tabIndex: 0,
        role: "separator",
        "aria-valuenow": width,
        "aria-valuemax": header.maxWidth,
        "aria-valuemin": header.minWidth,
        "aria-orientation": "vertical" as const,
        onDoubleClick: () => {
          commitWidth(header.id, null);
        },
        "aria-label": resolveMessage("Resize {{column}}", {
          column: header.label,
        }),
        className: cn({
          "absolute inset-y-0 z-3 w-3 cursor-col-resize touch-none select-none after:absolute after:inset-y-2.5 after:w-0.5 hover:after:bg-primary-500 active:after:bg-primary-500 focus-visible:outline-none focus-visible:after:bg-primary-500": true,
          "end-0 after:end-0": Boolean(header.stickyStyle),
          "-end-1.5 after:end-1.5": !header.stickyStyle,
        }),
        onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commitWidth(header.id, null);

            return;
          }

          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
            return;
          }

          event.preventDefault();

          const measured = measureHeader(event.currentTarget);
          const grow = (event.key === "ArrowRight") !== measured.rtl;
          const step = grow
            ? DATATABLE_RESIZE_STEP_PX
            : -DATATABLE_RESIZE_STEP_PX;

          commitWidth(
            header.id,
            clampDataTableColumnWidth((width ?? measured.width) + step, header),
          );
        },
        onPointerDown: (event: PointerEvent<HTMLElement>) => {
          if (event.button !== 0) {
            return;
          }

          event.preventDefault();
          event.stopPropagation();

          const {
            rtl,
            cell,
            width: measured,
          } = measureHeader(event.currentTarget);
          const startX = event.clientX;
          const start = measured || width || header.minWidth;
          let next = start;
          const table = cell?.closest<HTMLElement>("table");
          const minWidth = Number.parseFloat(
            table?.style.getPropertyValue(DATATABLE_MIN_WIDTH_VAR) ?? "",
          );
          const others = minWidth - getDataTableColumnReservedPx(header);

          resizingRef.current = true;

          const onMove = (moveEvent: globalThis.PointerEvent) => {
            const delta = (moveEvent.clientX - startX) * (rtl ? -1 : 1);

            next = clampDataTableColumnWidth(start + delta, header);

            if (cell) {
              cell.style.width = `${next}px`;
              cell.style.maxWidth = `${next}px`;
            }

            table?.style.setProperty(
              DATATABLE_MIN_WIDTH_VAR,
              `${next === start ? minWidth : others + next}px`,
            );
          };

          const onEnd = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onEnd);
            window.removeEventListener("pointercancel", onEnd);
            resizingRef.current = false;

            if (next !== start) {
              commitWidth(header.id, next);
            }
          };

          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onEnd);
          window.addEventListener("pointercancel", onEnd);
        },
      };
    },
    [commitWidth, resolveMessage],
  );

  return {
    resizingRef,
    getResizeHandleBind,
  };
}
