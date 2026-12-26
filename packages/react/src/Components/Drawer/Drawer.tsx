// ** External Imports
import { createPortal } from "react-dom";

// ** Core Imports
import {
  hasDocument,
  resolveModalPortalElement,
} from "@bridge-ui/core/Runtime";

// ** Local Imports
import type { DrawerProps } from "@/Components/Drawer/drawer.types";
import { useDrawer } from "@/Components/Drawer/hooks/useDrawer";
import { ModalCloseContext } from "@/Components/Modal/ModalCloseContext";

const drawerLibDefaults = {
  size: "md",
  blur: "none",
  scroll: "paper",
  autoFocus: false,
  placement: "left",
  stackEffect: "dim",
  teleportTo: "body",
  transition: "slide",
  closeOnEscape: true,
  closeOnOverlay: true,
} as const;

function DrawerShell({
  merged,
  children,
  rootBind,
  panelBind,
  overlayBind,
  wrapperBind,
  closeContext,
  handleOverlayClick,
  handleWrapperClick,
}: ReturnType<typeof useDrawer> & { children: DrawerProps["children"] }) {
  return (
    <div {...rootBind}>
      {!merged.hideBackdrop ? (
        <div
          {...overlayBind}
          aria-hidden="true"
          onClick={(event) => {
            merged.customProps?.overlay?.onClick?.(event);
            handleOverlayClick();
          }}
        />
      ) : null}

      <div
        {...wrapperBind}
        onClick={(event) => {
          merged.customProps?.wrapper?.onClick?.(event);
          handleWrapperClick(event);
        }}
      >
        <div {...panelBind}>
          <ModalCloseContext.Provider value={closeContext}>
            {children}
          </ModalCloseContext.Provider>
        </div>
      </div>
    </div>
  );
}

function Drawer({
  onClose,
  stackId,
  children,
  onShowChange,
  show = false,
  persistent = false,
  teleportTo = "body",
  closeOnEscape = true,
  closeOnOverlay = true,
  ...ownProps
}: DrawerProps) {
  const drawerState = useDrawer(
    {
      ...ownProps,
      stackId,
      children,
      persistent,
      teleportTo,
      closeOnEscape,
      closeOnOverlay,
    },
    drawerLibDefaults,
    {
      show,
      onClose,
      stackId,
      onShowChange,
    },
  );

  if (!drawerState.mounted) {
    return null;
  }

  const shell = <DrawerShell {...drawerState}>{children}</DrawerShell>;

  const portalElement = resolveModalPortalElement(
    drawerState.merged.teleportTo,
  );

  if (portalElement === null) {
    return shell;
  }

  if (!hasDocument()) {
    return null;
  }

  return createPortal(shell, portalElement);
}

export default Drawer;
