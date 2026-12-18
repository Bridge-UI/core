// ** Local Imports
import type { BridgeSnackbarStackProps } from "@/Actions/Snackbar/bridgeSnackbar.types";
import { BridgeSnackbarItem } from "@/Actions/Snackbar/BridgeSnackbarItem";
import { useSnackbarStack } from "@/Actions/Snackbar/useSnackbarStack";

/**
 * The snackbars of one host position, stacked or listed.
 */
export function BridgeSnackbarStack({
  api,
  entries,
  stacked,
  position,
  hostSnackbar,
}: BridgeSnackbarStackProps) {
  const { itemBind, stackBind, stackState, panelHeight, orderedEntries } =
    useSnackbarStack({ entries, stacked, position });

  return (
    <div {...stackBind}>
      {orderedEntries.map((entry) => (
        <div key={entry.id} {...itemBind(entry.id)}>
          <BridgeSnackbarItem
            api={api}
            entry={entry}
            stackState={stackState}
            hostSnackbar={hostSnackbar}
            panelHeight={panelHeight(entry.id)}
          />
        </div>
      ))}
    </div>
  );
}
