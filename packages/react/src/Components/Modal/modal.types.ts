// ** External Imports
import type { HTMLAttributes, ReactNode } from "react";

// ** Core Imports
import type { ModalBeforeClose } from "@bridge-ui/core/Layer";
import type {
  ModalAlign,
  ModalBlur,
  ModalScroll,
  ModalSize,
  ModalStackEffect,
  ModalTransition,
} from "@bridge-ui/core/Tokens";
import type { MergeHtmlProps, MergeProps } from "@bridge-ui/core/Utils";

export interface ModalBlurOverrides {}
export interface ModalSizeOverrides {}
export interface ModalAlignOverrides {}
export interface ModalScrollOverrides {}
export interface ModalTransitionOverrides {}
export interface ModalStackEffectOverrides {}

export interface ModalClasses {
  /**
   * The classes to apply to the overlay.
   */
  overlay?: string;

  /**
   * The classes to apply to the dialog panel.
   */
  panel?: string;

  /**
   * The classes to apply to the root portal container.
   */
  root?: string;

  /**
   * The classes to apply to the centering wrapper.
   */
  wrapper?: string;
}

export interface ModalCustomProps {
  /**
   * Props forwarded to the overlay.
   */
  overlay?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the dialog panel.
   */
  panel?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the root portal container.
   */
  root?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the centering wrapper.
   */
  wrapper?: HTMLAttributes<HTMLDivElement>;
}

/**
 * Modal shell (overlay, portal, backdrop). Put `Card` or any content as `children`.
 * Control visibility with `show` and `onShowChange`.
 */
export interface ModalOwnProps {
  /**
   * Panel position on all breakpoints (`{row}-{column}` grid).
   * Use `useBreakpoint` if you need a different align per viewport
   * (e.g. bottom sheet on mobile, centered on desktop).
   *
   * @default "middle-center"
   */
  align?: MergeProps<ModalAlign, ModalAlignOverrides>;

  /**
   * Id of the element that describes the dialog (`aria-describedby`), such as
   * its description text.
   *
   * @default undefined
   */
  ariaDescribedBy?: string;

  /**
   * Accessible name for the dialog panel (`aria-label`).
   *
   * @default undefined
   */
  ariaLabel?: string;

  /**
   * Id of the element that labels the dialog (`aria-labelledby`). Prefer over `ariaLabel` when a visible title exists.
   *
   * @default undefined
   */
  ariaLabelledBy?: string;

  /**
   * When true, focuses the first focusable element inside the dialog on open.
   *
   * @default false
   */
  autoFocus?: boolean;

  /**
   * Runs when the user asks to close the modal (Escape, the overlay, or
   * `requestClose()` from `useModalClose()`), with the `reason`. Returning
   * `false`, or a promise of `false`, keeps it open. Not called when `show`
   * changes or the modal is closed by code.
   */
  beforeClose?: ModalBeforeClose;

  /**
   * Backdrop blur on the overlay.
   *
   * @default "none"
   */
  blur?: MergeProps<ModalBlur, ModalBlurOverrides>;

  /**
   * The children to render inside the dialog panel.
   *
   * @default undefined
   */
  children?: ReactNode;

  /**
   * The classes to apply to the modal.
   *
   * @default undefined
   */
  classes?: ModalClasses;

  /**
   * Whether the modal closes on escape key press.
   *
   * @default true
   */
  closeOnEscape?: boolean;

  /**
   * Whether the modal closes on overlay click.
   *
   * @default true
   */
  closeOnOverlay?: boolean;

  /**
   * Props forwarded to each modal part.
   *
   * @default undefined
   */
  customProps?: ModalCustomProps;

  /**
   * When true, focus is not trapped inside the modal while open.
   *
   * @default false
   */
  disableEnforceFocus?: boolean;

  /**
   * When true, focus is not restored to the previously focused element on close.
   *
   * @default false
   */
  disableRestoreFocus?: boolean;

  /**
   * When true, body scroll is not locked while the modal is open.
   *
   * @default false
   */
  disableScrollLock?: boolean;

  /**
   * When true, the backdrop overlay is not rendered.
   *
   * @default false
   */
  hideBackdrop?: boolean;

  /**
   * When true, the modal stays mounted in the DOM after closing (hidden).
   *
   * @default false
   */
  keepMounted?: boolean;

  /**
   * Called when the user dismisses the modal (overlay click or Escape).
   * Not fired when the parent sets `show={false}` directly — use `onShowChange` for that.
   * Sugar for `onShowChange(false)` on user dismiss.
   *
   * @default undefined
   */
  onClose?: () => void;

  /**
   * Called when `show` should change (controlled state).
   *
   * @default undefined
   */
  onShowChange?: (show: boolean) => void;

  /**
   * When true, escape and overlay clicks do not close the modal.
   *
   * @default false
   */
  persistent?: boolean;

  /**
   * Where scroll happens: the page (`body`) or the dialog panel (`paper`).
   *
   * @default "body"
   */
  scroll?: MergeProps<ModalScroll, ModalScrollOverrides>;

  /**
   * Whether the modal is visible.
   *
   * @default false
   */
  show?: boolean;

  /**
   * Max width of the dialog from the `sm` breakpoint up (`sm:max-w-*`).
   *
   * @default "md"
   */
  size?: MergeProps<ModalSize, ModalSizeOverrides>;

  /**
   * What the modal does while another `Modal` or `Drawer` is open above it:
   * `"dim"` keeps it in place under the new backdrop, `"cascade"` shrinks
   * and moves it so its edge shows, `"hide"` fades it out and `"blur"`
   * blurs it. Above one with an effect, only the first layer darkens the
   * page.
   *
   * @default "dim"
   */
  stackEffect?: MergeProps<ModalStackEffect, ModalStackEffectOverrides>;

  /**
   * Stack id assigned when the modal opens. Set by BridgeModalHost; do not set in app code.
   *
   * @internal
   */
  stackId?: string;

  /**
   * Closes the modal when it is dragged down with a finger. Only a modal
   * aligned to the bottom (`bottom-*`) uses it. The gesture starts only when
   * the content under the finger is scrolled to its top, goes through
   * `beforeClose` with the reason `"swipe"`, and `persistent` turns it off.
   *
   * @default false
   */
  swipeToClose?: boolean;

  /**
   * Where to portal the modal. Pass `false` to render in place.
   *
   * @default "body"
   */
  teleportTo?: false | string;

  /**
   * Enter/leave animation for overlay and panel.
   *
   * @default "fade"
   */
  transition?: MergeProps<ModalTransition, ModalTransitionOverrides>;
}

export type ModalProps = MergeHtmlProps<
  ModalOwnProps,
  HTMLAttributes<HTMLDivElement>
>;
