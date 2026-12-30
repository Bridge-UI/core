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
import {
  createListboxVirtual,
  type ListboxVirtualState,
} from "@bridge-ui/core/Domain";

/**
 * Options for {@link useListboxVirtual}.
 */
export type ListboxVirtualOptions = ListboxVirtualState & {
  /**
   * Id of the list element. Its parent must be the scroll area.
   */
  listboxId: string;
};

/**
 * Entries to render for a virtual listbox: the rows near the visible area, with
 * spacers in the place of the others.
 */
export function useListboxVirtual(options: ListboxVirtualOptions) {
  const virtual = shallowRef(
    createListboxVirtual({
      listboxId: options.listboxId,
      onChange: () => triggerRef(virtual),
    }),
  );

  const items = computed(() => {
    return virtual.value.getItems({
      rows: options.rows,
      highlightedIndex: options.highlightedIndex,
    });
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
