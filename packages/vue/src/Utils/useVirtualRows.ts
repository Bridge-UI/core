// ** External Imports
import {
  computed,
  onActivated,
  onBeforeUnmount,
  onDeactivated,
  onMounted,
  onUpdated,
  shallowRef,
  triggerRef,
} from "vue";

// ** Core Imports
import type { VirtualRow, VirtualRows } from "@bridge-ui/core/Domain";

/**
 * Entries to render for a virtual list: the rows near the visible area, with
 * spacers in the place of the others. `create` only runs once.
 */
export function useVirtualRows<State, Row extends VirtualRow>(
  create: (onChange: () => void) => VirtualRows<State, Row>,
  getState: () => State,
) {
  const virtual = shallowRef(create(() => triggerRef(virtual)));

  /**
   * Whether the list is in the page. Inside `KeepAlive` it still updates while
   * it is out, and measuring it there would attach it to a hidden element.
   */
  let active = true;

  const items = computed(() => {
    return virtual.value.getItems(getState());
  });

  function sync() {
    if (active) {
      virtual.value.sync();
    }
  }

  onMounted(sync);

  onUpdated(sync);

  // The scroll goes back to the top while the list is out of the page, without
  // a scroll event, so the list has to be read again.
  onActivated(() => {
    active = true;
    sync();
  });

  onDeactivated(() => {
    active = false;
    virtual.value.destroy();
  });

  onBeforeUnmount(() => {
    virtual.value.destroy();
  });

  return { items };
}
