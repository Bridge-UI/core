// ** External Imports
import type { ReactNode } from "react";

// ** Local Imports
import { BridgeDialogAction } from "@/Actions/Dialog/BridgeDialogAction";
import type { ResolveBridgeDialogFooterOptions } from "@/Actions/Dialog/bridgeDialog.types";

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
        <BridgeDialogAction
          role="reject"
          action={actions.reject}
          acceptColor={acceptColor}
          onRun={() => {
            actions.reject?.onClick?.();
            dismiss();
          }}
        />
      )}

      {actions.accept?.label && (
        <BridgeDialogAction
          role="accept"
          action={actions.accept}
          acceptColor={acceptColor}
          onRun={() => {
            actions.accept?.onClick?.();
            dismiss();
          }}
        />
      )}
    </div>
  );
}
