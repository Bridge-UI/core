// ** External Imports
import type { MouseEvent } from "react";

// ** Core Imports
import type { LinkColor } from "@bridge-ui/core/Tokens";

// ** Local Imports
import type { BridgeDialogActionControlProps } from "@/Actions/Dialog/bridgeDialog.types";
import { Button } from "@/Components/Button";
import { Link } from "@/Components/Link";
import { mergeNestedComponentProps } from "@/Utils";

/**
 * One footer action of a dialog opened by `useDialogAction()`.
 */
export function BridgeDialogAction({
  role,
  onRun,
  action,
  closing,
  loading,
  disabled,
  acceptColor,
}: BridgeDialogActionControlProps) {
  const buttonColor = role === "accept" ? acceptColor : "secondary";

  function handleRun() {
    if (!closing) {
      onRun();
    }
  }

  if (action.link) {
    const { onClick: linkOnClick, ...linkProps } = action.link;
    const linkDisabled = loading || disabled || linkProps.disabled;

    return (
      <Link
        size="sm"
        underline="hover"
        color={buttonColor as keyof LinkColor}
        {...mergeNestedComponentProps(linkProps, {
          classes: { root: action.className },
        })}
        disabled={linkDisabled}
        onClick={(event: MouseEvent<HTMLAnchorElement>) => {
          event.preventDefault();

          if (closing || linkDisabled) {
            return;
          }

          linkOnClick?.(event);
          onRun();
        }}
      >
        {action.label}
      </Link>
    );
  }

  return (
    <Button
      size="sm"
      onClick={handleRun}
      color={buttonColor}
      variant={action.solid ? "outline" : "flat"}
      {...mergeNestedComponentProps(action.button, {
        classes: { root: action.className },
      })}
      loading={loading || action.button?.loading}
      disabled={disabled || action.button?.disabled}
    >
      {action.label}
    </Button>
  );
}
