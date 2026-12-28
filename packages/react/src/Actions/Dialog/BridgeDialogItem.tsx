// ** External Imports
import { useEffect, useState } from "react";

// ** Core Imports
import {
  completeLayerHide,
  invokeLayerDismiss,
  mergeLayerShellProps,
  runDialogAction,
} from "@bridge-ui/core/Layer";
import { restoreLostFocus } from "@bridge-ui/core/Runtime";

// ** Local Imports
import type {
  BridgeDialogItemProps,
  DialogActionRole,
} from "@/Actions/Dialog/bridgeDialog.types";
import { resolveBridgeDialogFooter } from "@/Actions/Dialog/resolveBridgeDialogFooter";
import { Card } from "@/Components/Card";
import { Modal } from "@/Components/Modal";

/**
 * An async action in progress, with what had the focus when it started.
 */
type RunningAction = {
  focused: null | Element;
  role: DialogActionRole;
};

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

  const [running, setRunning] = useState<null | RunningAction>(null);

  const pending = running?.role ?? null;

  // The button of a running action is disabled and loses the focus: it gets it
  // back when the action ends.
  useEffect(() => {
    if (running === null) {
      return;
    }

    return () => {
      restoreLostFocus(running.focused);
    };
  }, [running]);

  function run(actionRole: DialogActionRole) {
    if (pending !== null) {
      return;
    }

    runDialogAction(actions?.[actionRole]?.onClick, {
      close: () => {
        api.close(entryId);
      },
      setPending: (isPending) => {
        setRunning(
          isPending
            ? { role: actionRole, focused: document.activeElement }
            : null,
        );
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
            closing: !entry.show,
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
