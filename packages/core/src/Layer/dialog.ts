// ** External Imports
import { isFunction } from "es-toolkit/compat";

// ** Local Imports
import type { LayerId } from "@/Layer/types";

/**
 * What asked a `Modal` or `Drawer` to close: Escape, a click on the overlay,
 * a swipe, or `requestClose()` from `useModalClose()`.
 */
export type ModalCloseReason = "swipe" | "escape" | "overlay" | "request";

/**
 * Argument of `beforeClose`.
 */
export type ModalBeforeCloseContext = {
  /**
   * What asked the panel to close.
   */
  reason: ModalCloseReason;
};

/**
 * Runs before a `Modal` or `Drawer` closes at the user's request. Returning
 * `false`, or a promise of `false`, keeps it open.
 */
export type ModalBeforeClose = (
  context: ModalBeforeCloseContext,
) => boolean | Promise<boolean>;

/**
 * Close guard of one `Modal` or `Drawer`, from {@link createModalCloseGuard}.
 */
export type ModalCloseGuard = {
  /**
   * Runs `beforeClose` and calls `close` when it allows it. Without a guard
   * it closes synchronously. Ignored while an earlier answer is pending.
   */
  request: (
    reason: ModalCloseReason,
    beforeClose: undefined | ModalBeforeClose,
    close: () => void,
  ) => void;

  /**
   * Drops a pending answer, so it cannot close a later open. Call it when the
   * panel opens or closes.
   */
  reset: () => void;
};

/**
 * Hands an error to the page as an uncaught one, without breaking the code
 * that caught it: `reportError` where it exists, otherwise a new task.
 */
export function reportLayerError(error: unknown): void {
  if (isFunction(globalThis.reportError)) {
    globalThis.reportError(error);

    return;
  }

  setTimeout(() => {
    throw error;
  });
}

/**
 * Whether a value is a promise or any other thenable.
 */
function isThenable(value: unknown): value is PromiseLike<unknown> {
  return isFunction((value as null | { then?: unknown })?.then);
}

/**
 * Creates the close guard of a `Modal` or `Drawer`. A rejected answer keeps
 * the panel open and is reported, not swallowed.
 */
export function createModalCloseGuard(): ModalCloseGuard {
  let session = 0;
  let pending = false;

  function reset() {
    session += 1;
    pending = false;
  }

  function request(
    reason: ModalCloseReason,
    beforeClose: undefined | ModalBeforeClose,
    close: () => void,
  ) {
    if (pending) {
      return;
    }

    if (!beforeClose) {
      close();

      return;
    }

    const answer = beforeClose({ reason });

    if (!isThenable(answer)) {
      if (answer !== false) {
        close();
      }

      return;
    }

    const asked = session;

    pending = true;

    answer.then(
      (allowed) => {
        if (asked !== session) {
          return;
        }

        pending = false;

        if (allowed !== false) {
          close();
        }
      },
      (error: unknown) => {
        if (asked === session) {
          pending = false;
        }

        reportLayerError(error);
      },
    );
  }

  return { reset, request };
}

/**
 * Callbacks of {@link runDialogAction}.
 */
export type DialogActionRunCallbacks = {
  /**
   * Closes the dialog.
   */
  close: () => void;

  /**
   * Called with `true` when the action returns a promise, and with `false`
   * when it settles.
   */
  setPending: (pending: boolean) => void;
};

/**
 * Runs the `onClick` of a dialog action and closes the dialog by its result:
 * `false` keeps it open, a promise waits for its value, a rejected promise
 * keeps it open and is reported, anything else closes it.
 */
export function runDialogAction(
  onClick: undefined | (() => unknown),
  { close, setPending }: DialogActionRunCallbacks,
): void {
  const result = onClick?.();

  if (!isThenable(result)) {
    if (result !== false) {
      close();
    }

    return;
  }

  setPending(true);

  result.then(
    (value) => {
      setPending(false);

      if (value !== false) {
        close();
      }
    },
    (error: unknown) => {
      setPending(false);
      reportLayerError(error);
    },
  );
}

/**
 * One footer action, as {@link createDialogPrompts} reads it.
 */
export type DialogPromptAction = {
  label?: string;
  onClick?: () => unknown;
};

/**
 * The options of `open()` that {@link createDialogPrompts} reads.
 */
export type DialogPromptBaseOptions = {
  actions?: {
    accept?: DialogPromptAction;
    reject?: DialogPromptAction;
  };
  onClose?: () => void;
  role?: "dialog" | "alertdialog";
};

/**
 * `confirm()` of a dialog host.
 */
export type DialogPrompts<O extends DialogPromptBaseOptions> = {
  confirm: (options: O) => Promise<boolean>;

  /**
   * Settles every pending `confirm()` as dismissed. The host
   * calls it when it unmounts.
   */
  settlePending: () => void;
};

/**
 * Builds `confirm()` on top of the `open` of a dialog host.
 * `confirm()` resolves to `true` only when the accept action closes the
 * dialog, after its `onClick` finishes, and to `false` when anything else
 * closes it. It settles when the dialog starts to close, never rejects, and
 * opens with `role="alertdialog"`.
 */
export function createDialogPrompts<O extends DialogPromptBaseOptions>(
  open: (options: O) => LayerId,
  resolveMessage: (message: string) => string = (message) => message,
): DialogPrompts<O> {
  const pending = new Set<() => void>();

  /**
   * Registers how to dismiss a prompt, and returns how to settle it once.
   */
  function track(dismiss: () => void) {
    pending.add(dismiss);

    return () => {
      pending.delete(dismiss);
    };
  }

  function confirm(options: O): Promise<boolean> {
    return new Promise((resolve) => {
      const { actions, onClose } = options;

      let accepted = false;

      const untrack = track(() => resolve(false));

      function accept() {
        const result = actions?.accept?.onClick?.();

        if (!isThenable(result)) {
          accepted = result !== false;

          return result;
        }

        return Promise.resolve(result).then((value) => {
          accepted = value !== false;

          return value;
        });
      }

      open({
        role: "alertdialog",
        ...options,
        onClose: () => {
          untrack();
          // First, so an `onClose` that throws does not leave it pending.
          resolve(accepted);
          onClose?.();
        },
        actions: {
          reject: {
            ...actions?.reject,
            label: actions?.reject?.label ?? resolveMessage("Cancel"),
          },
          accept: {
            ...actions?.accept,
            onClick: accept,
            label: actions?.accept?.label ?? resolveMessage("Confirm"),
          },
        },
      });
    });
  }

  function settlePending() {
    const dismissals = [...pending];

    pending.clear();

    for (const dismiss of dismissals) {
      dismiss();
    }
  }

  return { confirm, settlePending };
}
