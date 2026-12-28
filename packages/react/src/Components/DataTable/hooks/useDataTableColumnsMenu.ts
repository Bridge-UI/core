// ** External Imports
import { map } from "es-toolkit/compat";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

// ** Core Imports
import {
  getDataTableHiddenColumnIds,
  getDataTableResetHiddenColumnIds,
  getFieldOverlayControlSize,
  isFieldOverlayDialog,
  moveDataTableColumn,
  resolveDataTableColumnOrder,
  resolveFieldOverlay,
  resolveFieldShowFooter,
  toggleDataTableColumnVisibility,
  type DataTableVisibilityItem,
  type FieldOverlayMode,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { derived, useBreakpoint } from "@/Utils";

/**
 * Column visibility and order overlay state: draft when the footer is shown,
 * live otherwise. A drag shows the new order while it lasts and commits it
 * on drop.
 */
export function useDataTableColumnsMenu({
  items,
  onChange,
  showFooter,
  reorderable,
  defaultOrder,
  onOrderChange,
  overlay = "auto",
}: {
  defaultOrder: string[];
  items: DataTableVisibilityItem[];
  onChange: (hiddenIds: string[]) => void;
  onOrderChange?: (order: string[]) => void;
  overlay?: FieldOverlayMode;
  reorderable?: boolean;
  showFooter?: boolean;
}) {
  const breakpoint = useBreakpoint();
  const resolveMessage = useResolveMessage();

  const [show, setShow] = useState(false);
  const [, setDraftRevision] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const [dragOrder, setDragOrder] = useState<null | string[]>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);

  const draftOrder = useRef<string[]>([]);
  const draftHiddenIds = useRef<string[]>([]);
  const focusHandleRef = useRef<null | string>(null);

  const overlayResolved = derived(() => {
    return resolveFieldOverlay(overlay, breakpoint.mobile);
  });
  const showFooterResolved = derived(() => {
    return resolveFieldShowFooter(showFooter, overlayResolved);
  });
  const controlSize = derived(() => {
    return getFieldOverlayControlSize(overlayResolved);
  });

  const itemRole = derived(() => {
    return isFieldOverlayDialog(overlayResolved)
      ? "checkbox"
      : "menuitemcheckbox";
  });

  function setDraftHiddenIds(next: string[]) {
    draftHiddenIds.current = next;
    setDraftRevision((revision) => {
      return revision + 1;
    });
  }

  function snapshotHiddenIds() {
    draftOrder.current = map(items, "id");
    setDraftHiddenIds(getDataTableHiddenColumnIds(items));
  }

  function currentOrder() {
    if (dragOrder) {
      return dragOrder;
    }

    return showFooterResolved ? draftOrder.current : map(items, "id");
  }

  const orderedItems = derived(() => {
    if (!reorderable) {
      return items;
    }

    return resolveDataTableColumnOrder(items, currentOrder());
  });

  useEffect(() => {
    const id = focusHandleRef.current;

    if (id === null) {
      return;
    }

    focusHandleRef.current = null;
    listRef.current
      ?.querySelector<HTMLElement>(
        `[data-column-id="${CSS.escape(id)}"] [data-column-handle]`,
      )
      ?.focus();
  });

  function commitOrder(next: string[]) {
    if (showFooterResolved) {
      draftOrder.current = next;
      setDraftRevision((revision) => {
        return revision + 1;
      });

      return;
    }

    onOrderChange?.(next);
  }

  function announceMove(item: DataTableVisibilityItem, order: string[]) {
    setAnnouncement(
      resolveMessage(
        "{{column}} moved to position {{position}} of {{count}}.",
        {
          column: item.label,
          count: order.length,
          position: order.indexOf(item.id) + 1,
        },
      ),
    );
  }

  function onHandleKeyDown(
    event: KeyboardEvent<HTMLElement>,
    item: DataTableVisibilityItem,
  ) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
      return;
    }

    event.preventDefault();

    const order = currentOrder();
    const index = order.indexOf(item.id) + (event.key === "ArrowUp" ? -1 : 1);
    const next = moveDataTableColumn(items, order, item.id, index);

    focusHandleRef.current = item.id;
    commitOrder(next);
    announceMove(item, next);
  }

  /**
   * Index the dragged item takes at the pointer: the number of other items
   * whose middle is above it.
   */
  function getDropIndex(clientY: number, itemId: string) {
    const rows = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>("[data-column-id]") ?? [],
    );

    return rows.filter((row) => {
      const rect = row.getBoundingClientRect();

      return (
        row.dataset.columnId !== itemId && rect.top + rect.height / 2 < clientY
      );
    }).length;
  }

  function onHandlePointerDown(
    event: PointerEvent<HTMLElement>,
    item: DataTableVisibilityItem,
  ) {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();

    const base = currentOrder();
    let next = base;

    const onMove = (moveEvent: globalThis.PointerEvent) => {
      next = moveDataTableColumn(
        items,
        base,
        item.id,
        getDropIndex(moveEvent.clientY, item.id),
      );
      setDragOrder(next);
    };

    const onEnd = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      setDragOrder(null);

      if (next !== base) {
        commitOrder(next);
        announceMove(item, next);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
  }

  function hiddenIds() {
    if (showFooterResolved) {
      return draftHiddenIds.current;
    }

    return getDataTableHiddenColumnIds(items);
  }

  function isHidden(item: DataTableVisibilityItem) {
    return hiddenIds().includes(item.id);
  }

  function onToggleItem(item: DataTableVisibilityItem) {
    if (!item.hideable) {
      return;
    }

    const next = toggleDataTableColumnVisibility(
      hiddenIds(),
      item.id,
      !isHidden(item),
      items.map((column) => {
        return column.id;
      }),
    );

    if (showFooterResolved) {
      setDraftHiddenIds(next);

      return;
    }

    onChange(next);
  }

  function onItemKeyDown(
    event: KeyboardEvent<HTMLElement>,
    item: DataTableVisibilityItem,
  ) {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    onToggleItem(item);
  }

  function onToggleShow() {
    setShow((open) => {
      if (!open) {
        snapshotHiddenIds();
      }

      return !open;
    });
  }

  function onShowChange(next: boolean) {
    if (next) {
      snapshotHiddenIds();
    }

    setShow(next);
  }

  function onReset() {
    draftOrder.current = map(
      resolveDataTableColumnOrder(items, defaultOrder),
      "id",
    );
    setDraftHiddenIds(getDataTableResetHiddenColumnIds(items));
  }

  function onApply() {
    onChange(draftHiddenIds.current);

    if (reorderable && draftOrder.current.join() !== map(items, "id").join()) {
      onOrderChange?.(draftOrder.current);
    }

    setShow(false);
  }

  return {
    show,
    listRef,
    onApply,
    onReset,
    isHidden,
    itemRole,
    triggerRef,
    controlSize,
    onShowChange,
    announcement,
    onToggleItem,
    onToggleShow,
    orderedItems,
    onItemKeyDown,
    onHandleKeyDown,
    onHandlePointerDown,
    showFooter: showFooterResolved,
    overlayCustomProps: {
      menu: {
        anchorEl: triggerRef,
        placement: "bottom" as const,
      },
    },
  };
}
