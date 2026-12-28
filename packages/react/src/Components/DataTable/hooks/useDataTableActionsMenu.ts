// ** External Imports
import { useRef, useState, type KeyboardEvent } from "react";

// ** Core Imports
import {
  hasDataTableSelectionActions,
  isDataTableActionDisabled,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import type {
  DataTableActionContext,
  DataTableActionGroup,
  DataTableActionItem,
} from "@/Components/DataTable/dataTable.types";
import { derived } from "@/Utils";

/**
 * Actions menu state: open state, disabled items, and running an action
 * with the state of the table.
 */
export function useDataTableActionsMenu({
  groups,
  getContext,
  selectedCount,
}: {
  getContext: () => DataTableActionContext;
  groups: DataTableActionGroup[];
  selectedCount: number;
}) {
  const [show, setShow] = useState(false);

  const triggerRef = useRef<HTMLSpanElement>(null);

  const showCount = derived(() => {
    return selectedCount > 0 && hasDataTableSelectionActions(groups);
  });

  function isDisabled(item: DataTableActionItem) {
    return isDataTableActionDisabled(item, selectedCount);
  }

  /**
   * Moves focus back to the button when the menu closes from inside it, so
   * Escape and an action leave the keyboard where it started.
   */
  function focusTrigger() {
    const trigger = triggerRef.current;
    const active = document.activeElement;

    if (trigger && active && !trigger.contains(active)) {
      trigger.querySelector("button")?.focus({ preventScroll: true });
    }
  }

  function onShowChange(next: boolean) {
    setShow(next);

    if (!next) {
      focusTrigger();
    }
  }

  function onToggleShow() {
    setShow((open) => {
      return !open;
    });
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "ArrowDown" || show) {
      return;
    }

    event.preventDefault();
    setShow(true);
  }

  function onSelectItem(item: DataTableActionItem) {
    if (isDisabled(item)) {
      return;
    }

    setShow(false);
    focusTrigger();
    item.onSelect?.(getContext());
  }

  function onItemKeyDown(
    event: KeyboardEvent<HTMLElement>,
    item: DataTableActionItem,
  ) {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    onSelectItem(item);
  }

  return {
    show,
    showCount,
    triggerRef,
    isDisabled,
    onShowChange,
    onSelectItem,
    onToggleShow,
    onItemKeyDown,
    onTriggerKeyDown,
  };
}
