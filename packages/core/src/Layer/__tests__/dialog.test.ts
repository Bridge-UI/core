// ** External Imports
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// ** Local Imports
import {
  createDialogPrompts,
  createModalCloseGuard,
  runDialogAction,
  type DialogPromptBaseOptions,
} from "@/Layer/dialog";

const reported: unknown[] = [];

beforeEach(() => {
  reported.length = 0;
  vi.stubGlobal("reportError", (error: unknown) => reported.push(error));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createModalCloseGuard", () => {
  test("it should close synchronously without beforeClose", () => {
    const close = vi.fn();

    createModalCloseGuard().request("escape", undefined, close);

    expect(close).toHaveBeenCalledTimes(1);
  });

  test("it should pass the reason and follow a sync answer", () => {
    const close = vi.fn();
    const guard = createModalCloseGuard();
    const beforeClose = vi.fn(() => false);

    guard.request("overlay", beforeClose, close);

    expect(close).not.toHaveBeenCalled();
    expect(beforeClose).toHaveBeenCalledWith({ reason: "overlay" });

    guard.request("escape", () => true, close);

    expect(close).toHaveBeenCalledTimes(1);
  });

  test("it should wait for an async answer and ignore requests meanwhile", async () => {
    const close = vi.fn();
    const guard = createModalCloseGuard();
    const answer = Promise.withResolvers<boolean>();
    const beforeClose = vi.fn(() => answer.promise);

    guard.request("escape", beforeClose, close);
    guard.request("overlay", beforeClose, close);

    expect(close).not.toHaveBeenCalled();
    expect(beforeClose).toHaveBeenCalledTimes(1);

    answer.resolve(true);
    await answer.promise;
    await Promise.resolve();

    expect(close).toHaveBeenCalledTimes(1);
  });

  test("it should keep the panel open and report a rejected answer", async () => {
    const close = vi.fn();
    const error = new Error("guard failed");
    const guard = createModalCloseGuard();

    guard.request("request", () => Promise.reject(error), close);
    await vi.waitFor(() => expect(reported).toEqual([error]));

    expect(close).not.toHaveBeenCalled();

    guard.request("request", () => true, close);

    expect(close).toHaveBeenCalledTimes(1);
  });

  test("it should drop a pending answer and take new requests", async () => {
    const stale = vi.fn();
    const close = vi.fn();
    const guard = createModalCloseGuard();
    const answer = Promise.withResolvers<boolean>();

    guard.request("escape", () => answer.promise, stale);
    guard.reset();
    guard.request("escape", () => true, close);

    expect(close).toHaveBeenCalledTimes(1);

    answer.resolve(true);
    await answer.promise;
    await Promise.resolve();

    expect(stale).not.toHaveBeenCalled();
  });
});

describe("runDialogAction", () => {
  test("it should close unless the action returns false", () => {
    const close = vi.fn();
    const setPending = vi.fn();

    runDialogAction(undefined, { close, setPending });
    runDialogAction(() => "ok", { close, setPending });
    runDialogAction(() => false, { close, setPending });

    expect(close).toHaveBeenCalledTimes(2);
    expect(setPending).not.toHaveBeenCalled();
  });

  test("it should wait for a promise and follow its value", async () => {
    const close = vi.fn();
    const setPending = vi.fn();
    const kept = Promise.resolve(false);
    const action = Promise.withResolvers<void>();

    runDialogAction(() => action.promise, { close, setPending });

    expect(close).not.toHaveBeenCalled();
    expect(setPending).toHaveBeenLastCalledWith(true);

    action.resolve();
    await vi.waitFor(() => expect(close).toHaveBeenCalledTimes(1));

    expect(setPending).toHaveBeenLastCalledWith(false);

    runDialogAction(() => kept, { close, setPending });
    await vi.waitFor(() => expect(setPending).toHaveBeenCalledTimes(4));

    expect(close).toHaveBeenCalledTimes(1);
  });

  test("it should keep the dialog open and report a rejected action", async () => {
    const close = vi.fn();
    const setPending = vi.fn();
    const error = new Error("delete failed");

    runDialogAction(() => Promise.reject(error), { close, setPending });
    await vi.waitFor(() => expect(reported).toEqual([error]));

    expect(close).not.toHaveBeenCalled();
    expect(setPending).toHaveBeenLastCalledWith(false);
  });
});

describe("createDialogPrompts", () => {
  type Options = DialogPromptBaseOptions & { title: string };

  function createHost() {
    const opened: Options[] = [];

    const prompts = createDialogPrompts<Options>(
      (options) => {
        opened.push(options);

        return `dialog-${opened.length}`;
      },
      (message) => `t:${message}`,
    );

    return { opened, prompts };
  }

  test("it should open confirm as an alertdialog with translated labels", () => {
    const { opened, prompts } = createHost();

    void prompts.confirm({ title: "Delete?" });

    expect(opened[0]?.role).toBe("alertdialog");
    expect(opened[0]?.actions?.reject?.label).toBe("t:Cancel");
    expect(opened[0]?.actions?.accept?.label).toBe("t:Confirm");
  });

  test("it should resolve confirm to true only after the accept action", async () => {
    const { opened, prompts } = createHost();
    const onClose = vi.fn();

    const accepted = prompts.confirm({ onClose, title: "Delete?" });
    const rejected = prompts.confirm({ title: "Delete?" });

    opened[0]?.actions?.accept?.onClick?.();
    opened[0]?.onClose?.();
    opened[1]?.actions?.reject?.onClick?.();
    opened[1]?.onClose?.();

    expect(await accepted).toBe(true);
    expect(await rejected).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("it should resolve confirm to true after an async accept finishes", async () => {
    const { opened, prompts } = createHost();
    const action = Promise.withResolvers<void>();

    const answer = prompts.confirm({
      title: "Delete?",
      actions: { accept: { onClick: () => action.promise } },
    });

    const result = opened[0]?.actions?.accept?.onClick?.() as Promise<unknown>;

    action.resolve();
    await result;
    opened[0]?.onClose?.();

    expect(await answer).toBe(true);
  });

  test("it should resolve confirm to false when the accept action returns false", async () => {
    const { opened, prompts } = createHost();

    const answer = prompts.confirm({
      title: "Delete?",
      actions: { accept: { label: "Delete", onClick: () => false } },
    });

    opened[0]?.actions?.accept?.onClick?.();
    opened[0]?.onClose?.();

    expect(await answer).toBe(false);
    expect(opened[0]?.actions?.accept?.label).toBe("Delete");
  });

  test("it should settle confirm when onClose throws", async () => {
    const { opened, prompts } = createHost();

    const answer = prompts.confirm({
      title: "Delete?",
      onClose: () => {
        throw new Error("close failed");
      },
    });

    opened[0]?.actions?.accept?.onClick?.();

    expect(() => opened[0]?.onClose?.()).toThrow("close failed");
    expect(await answer).toBe(true);
  });

  test("it should settle the pending prompts as dismissed", async () => {
    const { opened, prompts } = createHost();

    const answer = prompts.confirm({ title: "Delete?" });

    prompts.settlePending();
    prompts.settlePending();
    opened[0]?.onClose?.();

    expect(await answer).toBe(false);
  });
});
