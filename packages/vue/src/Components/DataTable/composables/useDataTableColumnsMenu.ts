// ** External Imports
import { map } from "es-toolkit/compat";
import { computed, nextTick, ref, watch } from "vue";

// ** Core Imports
import {
  type DataTableVisibilityItem,
  type FieldOverlayMode,
  getDataTableHiddenColumnIds,
  getDataTableResetHiddenColumnIds,
  getFieldOverlayControlSize,
  isFieldOverlayDialog,
  moveDataTableColumn,
  resolveDataTableColumnOrder,
  resolveFieldOverlay,
  resolveFieldShowFooter,
  toggleDataTableColumnVisibility,
} from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { useBreakpoint } from "@/Utils";

/**
 * Column visibility and order overlay state: draft when the footer is shown,
 * live otherwise. A drag shows the new order while it lasts and commits it
 * on drop.
 */
export function useDataTableColumnsMenu(
  props: {
    defaultOrder: string[];
    items: DataTableVisibilityItem[];
    overlay?: FieldOverlayMode;
    reorderable?: boolean;
    showFooter?: boolean;
  },
  onChange: (hiddenIds: string[]) => void,
  onOrderChange: (order: string[]) => void,
) {
  const breakpoint = useBreakpoint();
  const resolveMessage = useResolveMessage();

  const show = ref(false);
  const announcement = ref("");
  const draftOrder = ref<string[]>([]);
  const draftHiddenIds = ref<string[]>([]);
  const dragOrder = ref<null | string[]>(null);

  const listRef = ref<null | HTMLElement>(null);
  const triggerRef = ref<null | HTMLSpanElement>(null);

  const overlayResolved = computed(() => {
    return resolveFieldOverlay(props.overlay, breakpoint.mobile);
  });

  const showFooterResolved = computed(() => {
    return resolveFieldShowFooter(props.showFooter, overlayResolved.value);
  });

  const controlSize = computed(() => {
    return getFieldOverlayControlSize(overlayResolved.value);
  });

  const itemRole = computed(() => {
    return isFieldOverlayDialog(overlayResolved.value)
      ? "checkbox"
      : "menuitemcheckbox";
  });

  const overlayCustomProps = computed(() => {
    return {
      menu: {
        anchorEl: triggerRef.value,
        placement: "bottom" as const,
      },
    };
  });

  watch(
    show,
    (open) => {
      if (!open) {
        return;
      }

      snapshotHiddenIds();
    },
    { flush: "sync" },
  );

  function snapshotHiddenIds() {
    draftOrder.value = map(props.items, "id");
    draftHiddenIds.value = getDataTableHiddenColumnIds(props.items);
  }

  function currentOrder() {
    if (dragOrder.value) {
      return dragOrder.value;
    }

    return showFooterResolved.value ? draftOrder.value : map(props.items, "id");
  }

  const orderedItems = computed(() => {
    if (!props.reorderable) {
      return props.items;
    }

    return resolveDataTableColumnOrder(props.items, currentOrder());
  });

  function focusHandle(id: string) {
    void nextTick(() => {
      listRef.value
        ?.querySelector<HTMLElement>(
          `[data-column-id="${CSS.escape(id)}"] [data-column-handle]`,
        )
        ?.focus();
    });
  }

  function commitOrder(next: string[]) {
    if (showFooterResolved.value) {
      draftOrder.value = next;

      return;
    }

    onOrderChange(next);
  }

  function announceMove(item: DataTableVisibilityItem, order: string[]) {
    announcement.value = resolveMessage(
      "{{column}} moved to position {{position}} of {{count}}.",
      {
        column: item.label,
        count: order.length,
        position: order.indexOf(item.id) + 1,
      },
    );
  }

  function onHandleKeyDown(
    event: KeyboardEvent,
    item: DataTableVisibilityItem,
  ) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
      return;
    }

    event.preventDefault();

    const order = currentOrder();
    const index = order.indexOf(item.id) + (event.key === "ArrowUp" ? -1 : 1);
    const next = moveDataTableColumn(props.items, order, item.id, index);

    commitOrder(next);
    announceMove(item, next);
    focusHandle(item.id);
  }

  /**
   * Index the dragged item takes at the pointer: the number of other items
   * whose middle is above it.
   */
  function getDropIndex(clientY: number, itemId: string) {
    const rows = Array.from(
      listRef.value?.querySelectorAll<HTMLElement>("[data-column-id]") ?? [],
    );

    return rows.filter((row) => {
      const rect = row.getBoundingClientRect();

      return (
        row.dataset.columnId !== itemId && rect.top + rect.height / 2 < clientY
      );
    }).length;
  }

  function onHandlePointerDown(
    event: PointerEvent,
    item: DataTableVisibilityItem,
  ) {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();

    const base = currentOrder();
    let next = base;

    const onMove = (moveEvent: PointerEvent) => {
      next = moveDataTableColumn(
        props.items,
        base,
        item.id,
        getDropIndex(moveEvent.clientY, item.id),
      );
      dragOrder.value = next;
    };

    const onEnd = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      dragOrder.value = null;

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
    if (showFooterResolved.value) {
      return draftHiddenIds.value;
    }

    return getDataTableHiddenColumnIds(props.items);
  }

  function isHidden(item: DataTableVisibilityItem) {
    return hiddenIds().includes(item.id);
  }

  function onToggleShow() {
    show.value = !show.value;
  }

  function onToggleItem(item: DataTableVisibilityItem) {
    if (!item.hideable) {
      return;
    }

    const next = toggleDataTableColumnVisibility(
      hiddenIds(),
      item.id,
      !isHidden(item),
      props.items.map((column) => {
        return column.id;
      }),
    );

    if (showFooterResolved.value) {
      draftHiddenIds.value = next;

      return;
    }

    onChange(next);
  }

  function onItemKeyDown(event: KeyboardEvent, item: DataTableVisibilityItem) {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    onToggleItem(item);
  }

  function getItemBind(item: DataTableVisibilityItem) {
    const hidden = isHidden(item);

    return {
      primary: item.label,
      as: props.reorderable ? ("div" as const) : ("li" as const),
      classes: {
        start: cn({
          invisible: hidden,
          "opacity-50": !item.hideable,
        }),
        interactive: cn({
          "cursor-default hover:bg-transparent dark:hover:bg-transparent":
            !item.hideable,
        }),
      },
      customProps: {
        root: props.reorderable
          ? { role: "none", class: "min-w-0 flex-1" }
          : { role: "none", "data-column-id": item.id },
        interactive: {
          role: itemRole.value,
          "aria-checked": !hidden,
          "aria-disabled": !item.hideable || undefined,
          onClick: () => {
            onToggleItem(item);
          },
          onKeydown: (event: KeyboardEvent) => {
            onItemKeyDown(event, item);
          },
        },
      },
    };
  }

  function onReset() {
    draftOrder.value = map(
      resolveDataTableColumnOrder(props.items, props.defaultOrder),
      "id",
    );
    draftHiddenIds.value = getDataTableResetHiddenColumnIds(props.items);
  }

  function onApply() {
    onChange(draftHiddenIds.value);

    if (
      props.reorderable &&
      draftOrder.value.join() !== map(props.items, "id").join()
    ) {
      onOrderChange(draftOrder.value);
    }

    show.value = false;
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
    getItemBind,
    announcement,
    onToggleItem,
    onToggleShow,
    orderedItems,
    onItemKeyDown,
    onHandleKeyDown,
    overlayCustomProps,
    onHandlePointerDown,
    showFooter: showFooterResolved,
  };
}
