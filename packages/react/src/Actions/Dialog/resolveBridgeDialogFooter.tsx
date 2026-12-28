// ** External Imports
import type { ReactNode } from "react";

// ** Local Imports
import { BridgeDialogAction } from "@/Actions/Dialog/BridgeDialogAction";
import type { ResolveBridgeDialogFooterOptions } from "@/Actions/Dialog/bridgeDialog.types";

export function resolveBridgeDialogFooter({
  run,
  actions,
  closing,
  pending,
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
          closing={closing}
          action={actions.reject}
          acceptColor={acceptColor}
          onRun={() => run("reject")}
          loading={pending === "reject"}
          disabled={pending === "accept"}
        />
      )}

      {actions.accept?.label && (
        <BridgeDialogAction
          role="accept"
          closing={closing}
          action={actions.accept}
          acceptColor={acceptColor}
          onRun={() => run("accept")}
          loading={pending === "accept"}
          disabled={pending === "reject"}
        />
      )}
    </div>
  );
}
