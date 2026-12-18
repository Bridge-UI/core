// ** External Imports
import { act, cleanup, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import {
  BridgeDialogHost,
  BridgeDrawerHost,
  BridgeModalHost,
  useDialogAction,
  useDrawerAction,
  useModalAction,
} from "@/Actions";

afterEach(() => {
  cleanup();
  resetLayerStackForTests();
});

type Callbacks = { onClose: () => void; onClosed: () => void };

function Content() {
  return <p>Content</p>;
}

/**
 * Reads the API of a host rendered in strict mode.
 */
function renderInStrictMode<T>(
  Host: (props: { children?: ReactNode }) => ReactNode,
  useAction: () => T,
): T {
  const { result } = renderHook(useAction, {
    wrapper: Host,
    reactStrictMode: true,
  });

  return result.current;
}

function expectCallbacksOnce(
  open: (callbacks: Callbacks) => string,
  close: (id: string) => void,
) {
  const onClose = vi.fn();
  const onClosed = vi.fn();
  let id = "";

  act(() => {
    id = open({ onClose, onClosed });
  });
  act(() => {
    close(id);
  });

  expect(onClose).toHaveBeenCalledOnce();
  expect(onClosed).toHaveBeenCalledOnce();
}

test("it should call the dialog callbacks once in strict mode", () => {
  const api = renderInStrictMode(BridgeDialogHost, useDialogAction);

  expectCallbacksOnce((callbacks) => {
    return api.open({
      ...callbacks,
      title: "Dialog",
      modal: { transition: "none" },
    });
  }, api.close);
});

test("it should call the modal callbacks once in strict mode", () => {
  const api = renderInStrictMode(BridgeModalHost, useModalAction);

  expectCallbacksOnce((callbacks) => {
    return api.open({
      ...callbacks,
      component: Content,
      modal: { transition: "none" },
    });
  }, api.close);
});

test("it should call the drawer callbacks once in strict mode", () => {
  const api = renderInStrictMode(BridgeDrawerHost, useDrawerAction);

  expectCallbacksOnce((callbacks) => {
    return api.open({
      ...callbacks,
      component: Content,
      drawer: { transition: "none" },
    });
  }, api.close);
});

test("it should see a layer opened in the same tick", () => {
  const api = renderInStrictMode(BridgeDialogHost, useDialogAction);

  act(() => {
    const id = api.open({ title: "Dialog", modal: { transition: "none" } });

    expect(api.isOpen(id)).toBe(true);
  });
});
