// ** External Imports
import { useLayoutEffect, useReducer, useState } from "react";
import { flushSync } from "react-dom";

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
export function useListboxVirtual({
  rows,
  listboxId,
  highlightedIndex,
}: ListboxVirtualOptions) {
  const [, render] = useReducer((count: number) => count + 1, 0);
  const [virtual] = useState(() => {
    return createListboxVirtual({
      listboxId,
      onChange: (sync) => {
        if (sync) {
          flushSync(render);

          return;
        }

        render();
      },
    });
  });

  // Before the paint, so the scroll is corrected together with the new rows.
  useLayoutEffect(() => {
    virtual.sync();
  });

  useLayoutEffect(() => {
    return () => {
      virtual.destroy();
    };
  }, [virtual]);

  return virtual.getItems({ rows, highlightedIndex });
}
