// ** External Imports
import { isUndefined } from "es-toolkit/compat";

// ** Core Imports
import { completeLayerHide, mergeLayerShellProps } from "@bridge-ui/core/Layer";

// ** Local Imports
import type { BridgeSnackbarItemProps } from "@/Actions/Snackbar/bridgeSnackbar.types";
import { resolveBridgeSnackbarSlots } from "@/Actions/Snackbar/resolveBridgeSnackbarSlots";
import { Snackbar } from "@/Components/Snackbar";
import { derived } from "@/Utils";

/**
 * One snackbar of `BridgeSnackbarHost`, with the host defaults and the preset
 * actions of its entry.
 */
export function BridgeSnackbarItem({
  api,
  entry,
  stackState,
  panelHeight,
  hostSnackbar,
}: BridgeSnackbarItemProps) {
  const entryId = entry.id;
  const { actions, actionsPlacement, ...entrySnackbar } = entry.props;

  const mergedProps = mergeLayerShellProps(hostSnackbar, entrySnackbar);

  // Right-column actions already dismiss the snackbar, so the close
  // button is hidden unless the entry asks for it explicitly.
  const hasRight = derived(() => {
    return (
      actionsPlacement === "right" &&
      Boolean(actions?.accept?.label || actions?.reject?.label)
    );
  });

  const snackbarProps = derived(() => {
    if (hasRight && isUndefined(entrySnackbar.closeButton)) {
      return { ...mergedProps, closeButton: false };
    }

    return mergedProps;
  });

  return (
    <Snackbar
      show={entry.show}
      stackId={entryId}
      {...snackbarProps}
      teleportTo={false}
      stackState={stackState}
      timerKey={entry.revision}
      onClose={() => api.close(entryId)}
      style={panelHeight ? { height: panelHeight } : undefined}
      onShowChange={(show) => {
        api.syncShow(entryId, show);
      }}
      onLeaveComplete={() => {
        completeLayerHide(api.entries, entryId, false, api.removeEntry);
      }}
      slots={resolveBridgeSnackbarSlots(
        {
          actions,
          actionsPlacement,
          color: snackbarProps.color,
          rounded: snackbarProps.rounded,
        },
        () => api.close(entryId),
      )}
    />
  );
}
