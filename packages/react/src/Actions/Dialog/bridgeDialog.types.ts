// ** External Imports
import type { LayerId } from "@bridge-ui/core/Layer";
import type { ButtonColor } from "@bridge-ui/core/Tokens";
import type { ReactNode } from "react";

// ** Local Imports
import type { ButtonOwnProps } from "@/Components/Button/button.types";
import type { CardOwnProps } from "@/Components/Card/card.types";
import type { LinkProps } from "@/Components/Link/link.types";
import type { ModalOwnProps } from "@/Components/Modal/modal.types";

export interface DialogAction {
  /**
   * Props merged into the default `Button` (ignored when `link` is set).
   */
  button?: Partial<Omit<ButtonOwnProps, "children">>;

  /**
   * Extra Tailwind classes merged into the action root (`classes.root`).
   */
  className?: string;

  /**
   * Footer button or link label.
   */
  label: string;

  /**
   * When set, renders a `Link` instead of a `Button`.
   */
  link?: Partial<Omit<LinkProps, "children">>;

  /**
   * Called when the action is activated. Returning `false` keeps the dialog
   * open. Returning a promise shows `loading` on this action, disables the
   * other one and ignores Escape and the overlay until it settles: it then
   * follows the resolved value, or stays open when it rejects.
   */
  onClick?: () => unknown;

  /**
   * When `true`, renders the button with the `outline` variant instead of `flat`.
   */
  solid?: boolean;
}

export interface DialogActions {
  /**
   * Primary footer action (e.g. Confirm, Save). Uses the dialog `color` by default.
   */
  accept?: DialogAction;

  /**
   * Secondary footer action (e.g. Cancel, Dismiss). Uses `secondary` by default.
   */
  reject?: DialogAction;
}

/**
 * A footer action of a dialog.
 */
export type DialogActionRole = "accept" | "reject";

export type ResolveBridgeDialogFooterOptions = {
  acceptColor: keyof ButtonColor;
  actions?: DialogActions;
  pending: null | DialogActionRole;
  run: (role: DialogActionRole) => void;
};

export type BridgeDialogActionProps = {
  /**
   * Color for the accept action. Reject always uses `secondary`.
   */
  acceptColor: keyof ButtonColor;

  /**
   * Footer action configuration (label, button/link, handlers).
   */
  action: DialogAction;

  /**
   * Disables the action while the other one runs.
   */
  disabled?: boolean;

  /**
   * Shows the action as loading while its `onClick` promise runs.
   */
  loading?: boolean;

  /**
   * Whether this control renders the primary or secondary footer action.
   */
  role: DialogActionRole;
};

export type BridgeDialogActionControlProps = BridgeDialogActionProps & {
  /**
   * Runs the action.
   */
  onRun: () => void;
};

export type BridgeDialogHostProps = {
  /**
   * The children to apply to the host.
   */
  children?: ReactNode;

  /**
   * Default Modal shell options merged into every dialog opened via `useDialogAction()`.
   * Per-call `open({ modal })` overrides these.
   */
  modal?: BridgeDialogShellProps;
};

export type BridgeDialogItemProps = {
  api: BridgeDialogController;
  entry: BridgeDialogEntry;
  hostModal?: BridgeDialogShellProps;
};

export type BridgeDialogShellProps = Partial<
  Omit<ModalOwnProps, "show" | "stackId">
>;

export type BridgeDialogContentProps = {
  /**
   * Footer actions (accept = primary, reject = secondary by default).
   */
  actions?: DialogActions;

  /**
   * Extra Card shell options (padding, variant, classes, etc.).
   */
  card?: Partial<Omit<CardOwnProps, "slots" | "title" | "children">>;

  /**
   * Color for the accept action button.
   *
   * @default "primary"
   */
  color?: keyof ButtonColor;

  /**
   * Optional body text below the title.
   */
  description?: string;

  /**
   * ARIA role of the dialog. `confirm()` and `alert()` use `"alertdialog"`.
   *
   * @default "dialog"
   */
  role?: "dialog" | "alertdialog";

  /**
   * Dialog title (rendered in the Card header).
   */
  title: string;
};

export type BridgeDialogEntry = {
  id: LayerId;
  modal?: BridgeDialogShellProps;
  onClose?: () => void;
  onClosed?: () => void;
  props: BridgeDialogContentProps;
  show: boolean;
};

export type BridgeDialogOpenOptions = BridgeDialogContentProps & {
  modal?: BridgeDialogShellProps;
  onClose?: () => void;
  onClosed?: () => void;
};

/**
 * Options of `confirm()`: those of `open()`, with optional labels. They
 * default to "Cancel" and "Confirm", through the i18n adapter.
 */
export type BridgeDialogConfirmOptions = Omit<
  BridgeDialogOpenOptions,
  "actions"
> & {
  actions?: {
    accept?: Partial<DialogAction>;
    reject?: Partial<DialogAction>;
  };
};

/**
 * Options of `alert()`: those of `open()`, with a single action whose label
 * defaults to "OK", through the i18n adapter.
 */
export type BridgeDialogAlertOptions = Omit<
  BridgeDialogOpenOptions,
  "actions"
> & {
  actions?: {
    accept?: Partial<DialogAction>;
  };
};

export type BridgeDialogUpdateOptions = {
  modal?: BridgeDialogShellProps;
  props?: Partial<BridgeDialogContentProps>;
};

export type BridgeDialogController = {
  alert: (options: BridgeDialogAlertOptions) => Promise<void>;
  close: (id: LayerId) => void;
  closeTop: () => void;
  confirm: (options: BridgeDialogConfirmOptions) => Promise<boolean>;
  entries: BridgeDialogEntry[];
  isOpen: (id: LayerId) => boolean;
  open: (options: BridgeDialogOpenOptions) => LayerId;
  removeEntry: (id: LayerId) => void;
  settlePending: () => void;
  syncShow: (id: LayerId, show: boolean) => void;
  update: (id: LayerId, options: BridgeDialogUpdateOptions) => void;
};

export type BridgeDialogApi = Omit<
  BridgeDialogController,
  "entries" | "syncShow" | "removeEntry" | "settlePending"
> & {
  stackSize: number;
};
