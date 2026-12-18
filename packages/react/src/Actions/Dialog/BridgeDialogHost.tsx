// ** External Imports
import { useContext, useEffect } from "react";

// ** Core Imports
import {
  completeLayerHide,
  invokeLayerDismiss,
  mergeLayerShellProps,
} from "@bridge-ui/core/Layer";

// ** Local Imports
import {
  dialogActionHosts,
  useRegisterActionHost,
} from "@/Actions/actionHostRegistry";
import type { BridgeDialogHostProps } from "@/Actions/Dialog/bridgeDialog.types";
import { BridgeDialogContext } from "@/Actions/Dialog/BridgeDialogContext";
import { useBridgeDialogController } from "@/Actions/Dialog/createBridgeDialogController";
import { resolveBridgeDialogFooter } from "@/Actions/Dialog/resolveBridgeDialogFooter";
import { Card } from "@/Components/Card";
import { Modal } from "@/Components/Modal";

const NESTED_HOST_WARNING =
  "[Bridge UI] Nested <BridgeDialogHost /> detected. useDialogAction() will target the nearest host only. Remove the extra host.";

export function BridgeDialogHost({ modal, children }: BridgeDialogHostProps) {
  const parentApi = useContext(BridgeDialogContext);

  const api = useBridgeDialogController();

  useRegisterActionHost(dialogActionHosts, api);

  useEffect(() => {
    if (parentApi && process.env.NODE_ENV !== "production") {
      console.warn(NESTED_HOST_WARNING);
    }
  }, [parentApi]);

  return (
    <BridgeDialogContext.Provider value={api}>
      {children}

      {api.entries.map((entry) => {
        const entryId = entry.id;

        const {
          card,
          title,
          actions,
          description,
          color = "primary",
        } = entry.props;

        const dismissFromAction = () => {
          return api.close(entryId);
        };

        const dismissFromModal = () => {
          return invokeLayerDismiss(api.entries, entryId);
        };

        const titleId = card?.customProps?.title?.id ?? `${entryId}-title`;
        const descriptionId = `${entryId}-description`;

        // The dialog is named by its title and described by its description,
        // and takes the focus. Options passed by the app win.
        const modalProps = {
          autoFocus: true,
          ariaLabelledBy: titleId,
          ariaDescribedBy: description ? descriptionId : undefined,
          ...mergeLayerShellProps(modal, entry.modal),
        };

        return (
          <Modal
            key={entryId}
            show={entry.show}
            stackId={entryId}
            onClose={dismissFromModal}
            {...modalProps}
            onShowChange={(show) => {
              api.syncShow(entryId, show);
              completeLayerHide(api.entries, entryId, show, api.removeEntry);
            }}
          >
            <Card
              {...card}
              title={title}
              customProps={{
                ...card?.customProps,
                title: { ...card?.customProps?.title, id: titleId },
              }}
              slots={{
                footer: resolveBridgeDialogFooter({
                  actions: actions,
                  acceptColor: color,
                  dismiss: dismissFromAction,
                }),
              }}
            >
              {description && (
                <p
                  id={descriptionId}
                  className="text-sm text-dark-500 dark:text-dark-400"
                >
                  {description}
                </p>
              )}
            </Card>
          </Modal>
        );
      })}
    </BridgeDialogContext.Provider>
  );
}
