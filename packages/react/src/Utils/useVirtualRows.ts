// ** External Imports
import { useLayoutEffect, useReducer, useState } from "react";
import { flushSync } from "react-dom";

// ** Core Imports
import type { VirtualRow, VirtualRows } from "@bridge-ui/core/Domain";

/**
 * Entries to render for a virtual list: the rows near the visible area, with
 * spacers in the place of the others. `create` only runs once.
 */
export function useVirtualRows<State, Row extends VirtualRow>(
  create: (onChange: (sync: boolean) => void) => VirtualRows<State, Row>,
  state: State,
) {
  const [, render] = useReducer((count: number) => count + 1, 0);
  const [virtual] = useState(() => {
    return create((sync) => {
      if (sync) {
        flushSync(render);

        return;
      }

      render();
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

  return virtual.getItems(state);
}
