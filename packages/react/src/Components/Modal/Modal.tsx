// ** External Imports
import { createPortal } from "react-dom";

// ** Core Imports
import {
  hasDocument,
  resolveModalPortalElement,
} from "@bridge-ui/core/Runtime";

// ** Local Imports
import { useModal } from "@/Components/Modal/hooks/useModal";
import type { ModalProps } from "@/Components/Modal/modal.types";
import { ModalCloseContext } from "@/Components/Modal/ModalCloseContext";

const modalLibDefaults = {
  size: "md",
  blur: "none",
  scroll: "body",
  autoFocus: false,
  stackEffect: "dim",
  teleportTo: "body",
  transition: "fade",
  closeOnEscape: true,
  closeOnOverlay: true,
  align: "middle-center",
} as const;

function ModalShell({
  merged,
  children,
  rootBind,
  panelBind,
  overlayBind,
  wrapperBind,
  closeContext,
  handleOverlayClick,
  handleWrapperClick,
}: ReturnType<typeof useModal> & { children: ModalProps["children"] }) {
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

function Modal({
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
}: ModalProps) {
  const modalState = useModal(
    {
      ...ownProps,
      stackId,
      children,
      persistent,
      teleportTo,
      closeOnEscape,
      closeOnOverlay,
    },
    modalLibDefaults,
    {
      show,
      onClose,
      stackId,
      onShowChange,
    },
  );

  if (!modalState.mounted) {
    return null;
  }

  const shell = <ModalShell {...modalState}>{children}</ModalShell>;

  const portalElement = resolveModalPortalElement(modalState.merged.teleportTo);

  if (portalElement === null) {
    return shell;
  }

  if (!hasDocument()) {
    return null;
  }

  return createPortal(shell, portalElement);
}

export default Modal;
