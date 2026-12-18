// ** External Imports
import { get } from "es-toolkit/compat";
import { useContext, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";

// ** Core Imports
import { groupSnackbarsByPosition } from "@bridge-ui/core/Layer";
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
import { BridgeSnackbarStack } from "@/Actions/Snackbar/BridgeSnackbarStack";
import { useBridgeSnackbarController } from "@/Actions/Snackbar/createBridgeSnackbarController";
import { useBridgeUI } from "@/Provider/useBridgeUI";
import { derived } from "@/Utils";

const NESTED_HOST_WARNING =
  "[Bridge UI] Nested <BridgeSnackbarHost /> detected. useSnackbarAction() will target the nearest host only. Remove the extra host.";

export function BridgeSnackbarHost({
  max,
  timeout,
  children,
  position,
  stacked = true,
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
      <BridgeSnackbarStack
        api={api}
        stacked={stacked}
        entries={group.entries}
        position={group.position}
        hostSnackbar={hostSnackbar}
      />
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
