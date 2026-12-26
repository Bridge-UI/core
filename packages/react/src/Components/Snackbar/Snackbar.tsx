// ** External Imports
import { isNil } from "es-toolkit/compat";
import { useState } from "react";
import { createPortal } from "react-dom";

// ** Core Imports
import {
  hasDocument,
  resolveModalPortalElement,
} from "@bridge-ui/core/Runtime";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { Icon } from "@/Components/Icon";
import { useSnackbar } from "@/Components/Snackbar/hooks/useSnackbar";
import type { SnackbarProps } from "@/Components/Snackbar/snackbar.types";
import { Spinner } from "@/Components/Spinner";
import { Text } from "@/Components/Text";
import { hasNamedSlot, hasSlotOrProp } from "@/Utils";

const snackbarLibDefaults = {
  rounded: "xl",
  duration: 5000,
  color: "primary",
  padding: "medium",
  closeButton: true,
  progressbar: true,
  teleportTo: "body",
  swipeToClose: true,
  transition: "slide",
  position: "bottom-center",
} as const;

function SnackbarPanel({
  slots,
  merged,
  children,
  iconBind,
  panelBind,
  titleBind,
  contentBind,
  showProgress,
  progressBind,
  resolvedIcon,
  requestClose,
  descriptionBind,
}: ReturnType<typeof useSnackbar> & { show: boolean }) {
  const hasRight = Boolean(slots?.right);

  const resolveMessage = useResolveMessage();

  const hasTitle = hasSlotOrProp(slots, "title", merged.title);

  const hasIcon = Boolean(
    slots?.icon || resolvedIcon || merged.img || merged.loading,
  );

  const hasDescription = hasSlotOrProp(
    slots,
    "description",
    merged.description,
  );

  return (
    <div
      {...panelBind}
      className={cn(panelBind.className, {
        flex: hasRight,
      })}
    >
      <div {...contentBind(hasRight)}>
        <div
          className={cn({
            "w-full flex": hasRight,
            "flex items-start": !hasRight && !slots?.trailing,
            "flex items-center": !hasRight && Boolean(slots?.trailing),
          })}
        >
          {hasIcon && (
            <div
              className={cn("shrink-0", {
                flex: Boolean(merged.loading),
                "pt-0.5": Boolean(merged.img) && !merged.loading,
                "w-6":
                  Boolean(slots?.icon) ||
                  Boolean(merged.loading) ||
                  (!merged.img && Boolean(resolvedIcon)),
              })}
            >
              {slots?.icon}

              {!slots?.icon && merged.loading && (
                <Spinner size="sm" aria-hidden="true" color={merged.color} />
              )}

              {!slots?.icon && !merged.loading && merged.img && (
                <img
                  alt=""
                  src={merged.img}
                  className="w-10 h-10 rounded-full object-cover"
                />
              )}

              {!merged.img &&
                !slots?.icon &&
                !merged.loading &&
                !isNil(resolvedIcon) && (
                  <Icon icon={resolvedIcon} {...iconBind} />
                )}
            </div>
          )}

          <div
            className={cn("w-0 flex-1 pt-0.5", {
              "ml-3": hasIcon,
            })}
          >
            {hasTitle && (
              <Text color="inherit" {...titleBind}>
                {hasNamedSlot(slots, "title") ? slots?.title : merged.title}
              </Text>
            )}

            {hasDescription && (
              <Text color="inherit" {...descriptionBind}>
                {hasNamedSlot(slots, "description")
                  ? slots?.description
                  : merged.description}
              </Text>
            )}

            {children}
          </div>

          <div className="flex items-center ml-4 shrink-0">
            {slots?.trailing}

            {merged.closeButton !== false && (
              <button
                type="button"
                onClick={requestClose}
                aria-label={resolveMessage("Close")}
                className="cursor-pointer inline-flex rounded-md text-dark-400 hover:text-dark-500 focus:outline-hidden"
              >
                <Icon size="lg" icon="clear" />
              </button>
            )}
          </div>
        </div>

        {slots?.actions && (
          <div className={cn("flex mt-3 gap-x-3", merged.classes?.actions)}>
            {slots.actions}
          </div>
        )}
      </div>

      {slots?.right}

      {showProgress && <div {...progressBind} />}
    </div>
  );
}

function Snackbar({
  onClose,
  stackId,
  onShowChange,
  show = false,
  onLeaveComplete,
  ...ownProps
}: SnackbarProps) {
  const isControlled = onShowChange != null;

  const [prevShow, setPrevShow] = useState(show);

  const [dismissed, setDismissed] = useState(false);

  if (!isControlled && show !== prevShow) {
    setPrevShow(show);

    if (show) {
      setDismissed(false);
    }
  }

  const resolvedShow = isControlled ? show : show && !dismissed;

  const handleShowChange = (next: boolean) => {
    if (!isControlled && !next) {
      setDismissed(true);
    }

    onShowChange?.(next);
  };

  const snackbarState = useSnackbar(
    {
      ...ownProps,
      onClose,
      stackId,
      show: resolvedShow,
      onShowChange: handleShowChange,
    },
    snackbarLibDefaults,
    {
      onClose,
      stackId,
      onLeaveComplete,
      show: resolvedShow,
      onShowChange: handleShowChange,
    },
  );

  if (!snackbarState.rendered) {
    return null;
  }

  const panel = <SnackbarPanel {...snackbarState} show={resolvedShow} />;

  if (!snackbarState.isPortaled) {
    return panel;
  }

  const shell = (
    <div {...snackbarState.portalBind}>
      <div className="w-full max-w-sm pointer-events-auto">{panel}</div>
    </div>
  );

  const { teleportTo } = snackbarState.merged;

  if (!hasDocument()) {
    return null;
  }

  const portalElement = resolveModalPortalElement(teleportTo);

  if (portalElement === null) {
    return shell;
  }

  return createPortal(shell, portalElement);
}

export default Snackbar;
