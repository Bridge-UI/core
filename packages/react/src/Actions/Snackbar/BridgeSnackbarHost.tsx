// ** External Imports
import { get } from "es-toolkit/compat";
import { useContext, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";

// ** Core Imports
import {
  completeLayerHide,
  groupSnackbarsByPosition,
  mergeLayerShellProps,
} from "@bridge-ui/core/Layer";
import {
  hasDocument,
  resolveModalPortalElement,
} from "@bridge-ui/core/Runtime";
import { snackbarPositionProps } from "@bridge-ui/core/Tokens";
import { cn, mergeBridgeUILayeredClasses } from "@bridge-ui/core/Utils";

// ** Local Imports
import {
  snackbarActionHosts,
  useRegisterActionHost,
} from "@/Actions/actionHostRegistry";
import type { BridgeSnackbarHostProps } from "@/Actions/Snackbar/bridgeSnackbar.types";
import { BridgeSnackbarContext } from "@/Actions/Snackbar/BridgeSnackbarContext";
import { useBridgeSnackbarController } from "@/Actions/Snackbar/createBridgeSnackbarController";
import { resolveBridgeSnackbarSlots } from "@/Actions/Snackbar/resolveBridgeSnackbarSlots";
import { Snackbar } from "@/Components/Snackbar";
import { useBridgeUI } from "@/Provider/useBridgeUI";
import { derived } from "@/Utils";

const NESTED_HOST_WARNING =
  "[Bridge UI] Nested <BridgeSnackbarHost /> detected. useSnackbarAction() will target the nearest host only. Remove the extra host.";

export function BridgeSnackbarHost({
  max,
  timeout,
  children,
  position,
  teleportTo = "body",
  snackbar: hostSnackbar,
}: BridgeSnackbarHostProps) {
  const parentApi = useContext(BridgeSnackbarContext);

  const api = useBridgeSnackbarController({ max, timeout });

  useRegisterActionHost(snackbarActionHosts, api);

  const bridge = useBridgeUI();

  useEffect(() => {
    if (parentApi && process.env.NODE_ENV !== "production") {
      console.warn(NESTED_HOST_WARNING);
    }
  }, [parentApi]);

  const snackbarEntry = bridge?.components?.Snackbar;

  const resolvedPosition = derived(() => {
    return (
      position ??
      hostSnackbar?.position ??
      snackbarEntry?.defaultProps?.position ??
      "bottom-center"
    );
  });

  const positionClasses = useMemo(() => {
    return mergeBridgeUILayeredClasses(
      snackbarPositionProps,
      snackbarEntry?.tokens?.position,
    );
  }, [snackbarEntry?.tokens?.position]);

  const positionGroups = useMemo(() => {
    return groupSnackbarsByPosition(api.entries, resolvedPosition);
  }, [api.entries, resolvedPosition]);

  const stacks = positionGroups.map((group) => (
    <div
      data-snackbar-host
      key={group.position}
      className={cn({
        "fixed inset-0 z-40 flex pointer-events-none px-4 py-6 sm:p-5 sm:pt-4": true,
        [get(positionClasses, group.position) ?? ""]: true,
      })}
    >
      <div
        className={cn({
          "flex w-full max-w-sm gap-y-2 pointer-events-auto": true,
          "flex-col": group.position.startsWith("top"),
          "flex-col-reverse": !group.position.startsWith("top"),
        })}
      >
        {group.entries.map((entry) => {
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
            if (hasRight && entrySnackbar.closeButton === undefined) {
              return { ...mergedProps, closeButton: false };
            }

            return mergedProps;
          });

          return (
            <Snackbar
              key={entryId}
              show={entry.show}
              stackId={entryId}
              {...snackbarProps}
              teleportTo={false}
              onClose={() => api.close(entryId)}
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
        })}
      </div>
    </div>
  ));

  const portalElement = derived(() => {
    if (teleportTo === false || !hasDocument()) {
      return null;
    }

    return resolveModalPortalElement(teleportTo);
  });

  return (
    <BridgeSnackbarContext.Provider value={api}>
      {children}
      {portalElement ? createPortal(stacks, portalElement) : stacks}
    </BridgeSnackbarContext.Provider>
  );
}
