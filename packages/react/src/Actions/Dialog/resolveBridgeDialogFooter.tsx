// ** External Imports
import type { ReactNode } from "react";

// ** Local Imports
import type {
  DialogAction,
  ResolveBridgeDialogFooterOptions,
} from "@/Actions/Dialog/bridgeDialog.types";
import type {
  SnackbarAction,
  SnackbarActionColor,
} from "@/Actions/Snackbar/bridgeSnackbar.types";
import { SnackbarActionControl } from "@/Actions/Snackbar/SnackbarActionControl";

function resolveDialogAction({
  solid,
  ...action
}: DialogAction): SnackbarAction {
  return { ...action, variant: solid ? "outline" : "flat" };
}

export function resolveBridgeDialogFooter({
  actions,
  dismiss,
  acceptColor,
}: ResolveBridgeDialogFooterOptions): ReactNode | undefined {
  if (!actions?.accept && !actions?.reject) {
    return undefined;
  }

  return (
    <div className="flex justify-end gap-2">
      {actions.reject?.label && (
        <SnackbarActionControl
          role="reject"
          layout="inline"
          action={resolveDialogAction(actions.reject)}
          snackbarColor={acceptColor as SnackbarActionColor}
          onRun={() => {
            actions.reject?.onClick?.();
            dismiss();
          }}
        />
      )}

      {actions.accept?.label && (
        <SnackbarActionControl
          role="accept"
          layout="inline"
          action={resolveDialogAction(actions.accept)}
          snackbarColor={acceptColor as SnackbarActionColor}
          onRun={() => {
            actions.accept?.onClick?.();
            dismiss();
          }}
        />
      )}
    </div>
  );
}
