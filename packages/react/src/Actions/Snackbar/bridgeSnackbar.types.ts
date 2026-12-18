// ** External Imports
import type { ReactNode } from "react";

// ** Core Imports
import type {
  LayerId,
  SnackbarPromiseStates,
  SnackbarStackState,
} from "@bridge-ui/core/Layer";
import {
  snackbarPositionProps,
  type SnackbarColor,
  type SnackbarRounded,
} from "@bridge-ui/core/Tokens";

// ** Local Imports
import type { ButtonOwnProps } from "@/Components/Button/button.types";
import type { LinkProps } from "@/Components/Link/link.types";
import type { SnackbarOwnProps } from "@/Components/Snackbar/snackbar.types";

export interface SnackbarAction {
  /**
   * Props merged into the default `Button` (ignored when `link` is set).
   */
  button?: Partial<Omit<ButtonOwnProps, "children">>;

  /**
   * Extra Tailwind classes for the action control (`classes.root`).
   */
  className?: string;

  /**
   * Button label.
   */
  label: string;

  /**
   * When set, renders a `Link` instead of a `Button`.
   */
  link?: Partial<Omit<LinkProps, "children">>;

  /**
   * Called when the action is clicked.
   */
  onClick?: () => void;

  /**
   * Button variant (ignored when `link` is set).
   *
   * @default "flat"
   */
  variant?: ButtonOwnProps["variant"];
}

export interface SnackbarActions {
  /**
   * Primary action (e.g. Undo, Confirm). Uses the snackbar `color` by default.
   */
  accept?: SnackbarAction;

  /**
   * Secondary action (e.g. Dismiss, Cancel). Uses the neutral `dark` color by default.
   */
  reject?: SnackbarAction;
}

export type BridgeSnackbarShellProps = Partial<
  Omit<
    SnackbarOwnProps,
    "show" | "slots" | "stackId" | "timerKey" | "stackState"
  >
>;

export type SnackbarActionsPlacement = "right" | "bottom" | "trailing";

export type SnackbarActionLayout =
  "inline" | "trailing" | "right-accept" | "right-reject";

export type SnackbarActionColor = keyof SnackbarColor;

export type SnackbarActionRounded = keyof SnackbarRounded;

export type BridgeSnackbarActionProps = {
  action: SnackbarAction;
  hasAccept?: boolean;
  hasReject?: boolean;
  layout: SnackbarActionLayout;
  role: "accept" | "reject";
  snackbarColor: SnackbarActionColor;
  snackbarRounded?: SnackbarActionRounded;
};

export type SnackbarActionControlProps = BridgeSnackbarActionProps & {
  onRun: () => void;
};

export type BridgeSnackbarHostProps = {
  /**
   * The children to apply to the host.
   */
  children?: ReactNode;

  /**
   * Maximum open snackbars. When exceeded, the oldest closes before opening the new one.
   */
  max?: number;

  /**
   * Default position of the snackbars on the viewport. Per-call
   * `open({ position })` overrides it.
   *
   * @default "bottom-center"
   */
  position?: keyof typeof snackbarPositionProps;

  /**
   * Default shell options merged into every snackbar opened via `useSnackbarAction()`.
   * Per-call `open()` options override these.
   */
  snackbar?: BridgeSnackbarShellProps;

  /**
   * Whether the snackbars of each position stack behind the newest one, and
   * spread out while the pointer or the focus is inside, or after a tap. `false`
   * lists them one after another.
   *
   * @default true
   */
  stacked?: boolean;

  /**
   * Portal target for the notification stack. `false` renders inline.
   *
   * @default "body"
   */
  teleportTo?: false | string;

  /**
   * Default auto-dismiss delay (ms). `false` keeps snackbars open until dismissed.
   * Per-call `open({ duration })` overrides this.
   */
  timeout?: false | number;
};

export type BridgeSnackbarItemProps = {
  api: BridgeSnackbarController;
  entry: BridgeSnackbarEntry;
  hostSnackbar?: BridgeSnackbarShellProps;
  panelHeight?: number;
  stackState?: SnackbarStackState;
};

export type BridgeSnackbarStackProps = {
  api: BridgeSnackbarController;
  entries: BridgeSnackbarEntry[];
  hostSnackbar?: BridgeSnackbarShellProps;
  position: keyof typeof snackbarPositionProps;
  stacked: boolean;
};

export type BridgeSnackbarContentProps = BridgeSnackbarShellProps & {
  /**
   * Preset actions (mapped to slots by the host according to `actionsPlacement`).
   */
  actions?: SnackbarActions;

  /**
   * Where `actions` render:
   * - `bottom`: a row below the title / description.
   * - `trailing`: the accept action next to the close button (`reject` is ignored).
   * - `right`: a vertical column on the right edge (hides the close button
   *   unless `closeButton` is set explicitly).
   *
   * @default "bottom"
   */
  actionsPlacement?: SnackbarActionsPlacement;
};

export type BridgeSnackbarEntry = {
  id: LayerId;
  onClose?: () => void;
  onClosed?: () => void;
  props: BridgeSnackbarContentProps;

  /**
   * Bumped when `open({ id })` reuses the entry, so its timer restarts.
   */
  revision?: number;
  show: boolean;
};

export type BridgeSnackbarOpenOptions = BridgeSnackbarContentProps & {
  /**
   * Stable id. Opening an id that is still open replaces its content and
   * restarts its timer instead of adding another snackbar, and one that is
   * leaving opens again.
   */
  id?: LayerId;
  onClose?: () => void;
  onClosed?: () => void;
};

/**
 * Options of the color shortcuts (`success()`, `error()`, …), which set the
 * title and the color themselves.
 */
export type BridgeSnackbarShortcutOptions = Omit<
  BridgeSnackbarOpenOptions,
  "color" | "title"
>;

/**
 * Options of one `promise()` state. The id is the one of the promise snackbar.
 */
export type BridgeSnackbarStateOptions = Omit<BridgeSnackbarOpenOptions, "id">;

/**
 * States of `promise()`. Each takes a title, options, or a function that
 * returns one of them. Without `success` or `error`, the snackbar closes when
 * the promise settles that way.
 */
export type BridgeSnackbarPromiseStates<T> = SnackbarPromiseStates<
  T,
  BridgeSnackbarStateOptions
>;

export type BridgeSnackbarUpdateOptions = {
  props?: Partial<BridgeSnackbarContentProps>;
};

export type BridgeSnackbarController = {
  close: (id: LayerId) => void;
  closeAll: () => void;
  closeTop: () => void;
  entries: BridgeSnackbarEntry[];
  error: (title: string, options?: BridgeSnackbarShortcutOptions) => LayerId;
  info: (title: string, options?: BridgeSnackbarShortcutOptions) => LayerId;
  isOpen: (id: LayerId) => boolean;
  open: (options: BridgeSnackbarOpenOptions) => LayerId;
  promise: <T>(
    promise: Promise<T>,
    states: BridgeSnackbarPromiseStates<T>,
  ) => Promise<T>;
  removeEntry: (id: LayerId) => void;
  success: (title: string, options?: BridgeSnackbarShortcutOptions) => LayerId;
  syncShow: (id: LayerId, show: boolean) => void;
  update: (id: LayerId, options: BridgeSnackbarUpdateOptions) => void;
  warning: (title: string, options?: BridgeSnackbarShortcutOptions) => LayerId;
};

export type BridgeSnackbarApi = Omit<
  BridgeSnackbarController,
  "entries" | "syncShow" | "removeEntry"
> & {
  stackSize: number;
};
