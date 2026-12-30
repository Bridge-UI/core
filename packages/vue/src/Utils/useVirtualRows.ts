// ** External Imports
import {
  computed,
  onBeforeUnmount,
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

  const items = computed(() => {
    return virtual.value.getItems(getState());
  });

  onMounted(() => {
    virtual.value.sync();
  });

  onUpdated(() => {
    virtual.value.sync();
  });

  onBeforeUnmount(() => {
    virtual.value.destroy();
  });

  return { items };
}
