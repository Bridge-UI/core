// ** External Imports
import { useContext, useEffect, useRef } from "react";

// ** Local Imports
import {
  dialogActionHosts,
  useRegisterActionHost,
} from "@/Actions/actionHostRegistry";
import type { BridgeDialogHostProps } from "@/Actions/Dialog/bridgeDialog.types";
import { BridgeDialogContext } from "@/Actions/Dialog/BridgeDialogContext";
import { BridgeDialogItem } from "@/Actions/Dialog/BridgeDialogItem";
import { useBridgeDialogController } from "@/Actions/Dialog/createBridgeDialogController";

const NESTED_HOST_WARNING =
  "[Bridge UI] Nested <BridgeDialogHost /> detected. useDialogAction() will target the nearest host only. Remove the extra host.";

export function BridgeDialogHost({ modal, children }: BridgeDialogHostProps) {
  const parentApi = useContext(BridgeDialogContext);

  const api = useBridgeDialogController();

  const mountedRef = useRef(false);

  useRegisterActionHost(dialogActionHosts, api);

  useEffect(() => {
    if (parentApi && process.env.NODE_ENV !== "production") {
      console.warn(NESTED_HOST_WARNING);
    }
  }, [parentApi]);

  const { settlePending } = api;

  // Settles the pending `confirm()` and `alert()` when the host unmounts.
  // Deferred, so the remount of `StrictMode` keeps them.
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      queueMicrotask(() => {
        if (!mountedRef.current) {
          settlePending();
        }
      });
    };
  }, [settlePending]);

  return (
    <BridgeDialogContext.Provider value={api}>
      {children}

      {api.entries.map((entry) => {
        return (
          <BridgeDialogItem
            api={api}
            entry={entry}
            key={entry.id}
            hostModal={modal}
          />
        );
      })}
    </BridgeDialogContext.Provider>
  );
}
