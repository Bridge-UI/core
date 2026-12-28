// ** External Imports
import { computed, ref } from "vue";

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

/**
 * Actions menu state: open state, disabled items, and running an action
 * with the state of the table.
 */
export function useDataTableActionsMenu(props: {
  getContext: () => DataTableActionContext;
  groups: DataTableActionGroup[];
  selectedCount: number;
}) {
  const show = ref(false);

  const triggerRef = ref<null | HTMLElement>(null);

  const showCount = computed(() => {
    return (
      props.selectedCount > 0 && hasDataTableSelectionActions(props.groups)
    );
  });

  function isDisabled(item: DataTableActionItem) {
    return isDataTableActionDisabled(item, props.selectedCount);
  }

  /**
   * Moves focus back to the button when the menu closes from inside it, so
   * Escape and an action leave the keyboard where it started.
   */
  function focusTrigger() {
    const trigger = triggerRef.value;
    const active = document.activeElement;

    if (trigger && active && !trigger.contains(active)) {
      trigger.querySelector("button")?.focus({ preventScroll: true });
    }
  }

  function onShowChange(next: boolean) {
    show.value = next;

    if (!next) {
      focusTrigger();
    }
  }

  function onToggleShow() {
    show.value = !show.value;
  }

  function onTriggerKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowDown" || show.value) {
      return;
    }

    event.preventDefault();
    show.value = true;
  }

  function onSelectItem(item: DataTableActionItem) {
    if (isDisabled(item)) {
      return;
    }

    show.value = false;
    focusTrigger();
    item.onSelect?.(props.getContext());
  }

  function onItemKeyDown(event: KeyboardEvent, item: DataTableActionItem) {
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
