// ** External Imports
import { useRef, useState, type KeyboardEvent } from "react";

// ** Core Imports
import {
  getDataTableHiddenColumnIds,
  getDataTableResetHiddenColumnIds,
  getFieldOverlayControlSize,
  isFieldOverlayDialog,
  resolveFieldOverlay,
  resolveFieldShowFooter,
  toggleDataTableColumnVisibility,
  type DataTableVisibilityItem,
  type FieldOverlayMode,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { derived, useBreakpoint } from "@/Utils";

/**
 * Column visibility overlay state: draft when the footer is shown, live
 * otherwise.
 */
export function useDataTableColumnsMenu({
  items,
  onChange,
  showFooter,
  overlay = "auto",
}: {
  items: DataTableVisibilityItem[];
  onChange: (hiddenIds: string[]) => void;
  overlay?: FieldOverlayMode;
  showFooter?: boolean;
}) {
  const breakpoint = useBreakpoint();
  const [show, setShow] = useState(false);
  const [, setDraftRevision] = useState(0);
  const draftHiddenIds = useRef<string[]>([]);
  const triggerRef = useRef<HTMLSpanElement>(null);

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
    setDraftHiddenIds(getDataTableHiddenColumnIds(items));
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
    setDraftHiddenIds(getDataTableResetHiddenColumnIds(items));
  }

  function onApply() {
    onChange(draftHiddenIds.current);
    setShow(false);
  }

  return {
    show,
    onApply,
    onReset,
    isHidden,
    itemRole,
    triggerRef,
    controlSize,
    onShowChange,
    onToggleItem,
    onToggleShow,
    onItemKeyDown,
    showFooter: showFooterResolved,
    overlayCustomProps: {
      menu: {
        anchorEl: triggerRef,
        placement: "bottom" as const,
      },
    },
  };
}
