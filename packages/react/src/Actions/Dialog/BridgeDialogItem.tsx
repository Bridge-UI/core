// ** External Imports
import { useState } from "react";

// ** Core Imports
import {
  completeLayerHide,
  invokeLayerDismiss,
  mergeLayerShellProps,
  runDialogAction,
} from "@bridge-ui/core/Layer";

// ** Local Imports
import type {
  BridgeDialogItemProps,
  DialogActionRole,
} from "@/Actions/Dialog/bridgeDialog.types";
import { resolveBridgeDialogFooter } from "@/Actions/Dialog/resolveBridgeDialogFooter";
import { Card } from "@/Components/Card";
import { Modal } from "@/Components/Modal";

/**
 * One dialog of `BridgeDialogHost`.
 */
export function BridgeDialogItem({
  api,
  entry,
  hostModal,
}: BridgeDialogItemProps) {
  const entryId = entry.id;

  const {
    card,
    role,
    title,
    actions,
    description,
    color = "primary",
  } = entry.props;

  const [pending, setPending] = useState<null | DialogActionRole>(null);

  function run(actionRole: DialogActionRole) {
    if (pending !== null) {
      return;
    }

    runDialogAction(actions?.[actionRole]?.onClick, {
      close: () => {
        api.close(entryId);
      },
      setPending: (isPending) => {
        setPending(isPending ? actionRole : null);
      },
    });
  }

  const titleId = card?.customProps?.title?.id ?? `${entryId}-title`;
  const descriptionId = `${entryId}-description`;

  const shell = mergeLayerShellProps(hostModal, entry.modal);

  // The dialog is named by its title and described by its description, and
  // takes the focus. Options passed by the app win. A running action blocks
  // Escape and the overlay.
  const modalProps = {
    autoFocus: true,
    ariaLabelledBy: titleId,
    ariaDescribedBy: description ? descriptionId : undefined,
    ...shell,
    persistent: pending !== null || shell.persistent,
    customProps: role
      ? {
          ...shell.customProps,
          panel: { role, ...shell.customProps?.panel },
        }
      : shell.customProps,
  };

  return (
    <Modal
      show={entry.show}
      stackId={entryId}
      {...modalProps}
      onClose={() => {
        shell.onClose?.();
        invokeLayerDismiss(api.entries, entryId);
      }}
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
            run,
            actions,
            pending,
            acceptColor: color,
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
}
