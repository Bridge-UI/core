// ** External Imports
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import {
  BridgeDialogHost,
  BridgeDialogHostMissingError,
  useDialogAction,
} from "@/Actions/Dialog";

afterEach(() => {
  cleanup();
  resetLayerStackForTests();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

function RunOnMount({
  onMount,
}: {
  onMount: (dialog: ReturnType<typeof useDialogAction>) => void;
}) {
  const dialog = useDialogAction();

  useEffect(() => {
    onMount(dialog);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- imperative setup once on mount
  }, []);

  return null;
}

test("it should throw when BridgeDialogHost is missing", () => {
  function BadConsumer() {
    useDialogAction();

    return null;
  }

  expect(() => render(<BadConsumer />)).toThrow(BridgeDialogHostMissingError);
});

test("it should render title and description", async () => {
  render(
    <BridgeDialogHost>
      <RunOnMount
        onMount={(dialog) => {
          dialog.open({
            title: "Delete item?",
            modal: { transition: "none" },
            description: "This cannot be undone.",
          });
        }}
      />
    </BridgeDialogHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Delete item?");
    expect(document.body.textContent).toContain("This cannot be undone.");
  });
});

test("it should render footer buttons and dismiss on accept", async () => {
  const onAccept = vi.fn();

  render(
    <BridgeDialogHost>
      <RunOnMount
        onMount={(dialog) => {
          dialog.open({
            title: "Confirm",
            modal: { transition: "none" },
            actions: {
              reject: { label: "Cancel" },
              accept: { label: "Delete", onClick: onAccept },
            },
          });
        }}
      />
    </BridgeDialogHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Cancel");
    expect(document.body.textContent).toContain("Delete");
  });

  fireEvent.click(
    Array.from(document.body.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Delete"),
    )!,
  );

  expect(onAccept).toHaveBeenCalledTimes(1);

  await waitFor(() => {
    expect(document.body.textContent).not.toContain("Confirm");
  });
});

test("it should dismiss a dialog", async () => {
  render(
    <BridgeDialogHost>
      <RunOnMount
        onMount={(dialog) => {
          const id = dialog.open({
            title: "Dismiss me",
            modal: { transition: "none" },
          });

          dialog.close(id);
        }}
      />
    </BridgeDialogHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).not.toContain("Dismiss me");
  });
});

test("it should merge into open options", async () => {
  render(
    <BridgeDialogHost modal={{ size: "sm", transition: "none" }}>
      <RunOnMount
        onMount={(dialog) => {
          dialog.open({
            title: "Small dialog",
          });
        }}
      />
    </BridgeDialogHost>,
  );

  await waitFor(() => {
    const panel = document.body.querySelector('[data-modal-part="panel"]');

    expect(panel?.className).toContain("sm:max-w-sm");
  });
});

function openDelete(dialog: ReturnType<typeof useDialogAction>, modal = {}) {
  dialog.open({
    color: "error",
    title: "Delete item?",
    description: "This cannot be undone.",
    modal: { transition: "none", ...modal },
    actions: {
      reject: { label: "Cancel" },
      accept: { solid: true, label: "Delete" },
    },
  });
}

test("it should name and describe the dialog by its title and description", async () => {
  render(
    <BridgeDialogHost>
      <RunOnMount onMount={openDelete} />
    </BridgeDialogHost>,
  );

  const dialog = await waitFor(() => {
    return document.body.querySelector<HTMLElement>('[role="dialog"]')!;
  });

  const label = dialog.getAttribute("aria-labelledby")!;
  const description = dialog.getAttribute("aria-describedby")!;

  expect(document.getElementById(label)?.textContent).toBe("Delete item?");
  expect(document.getElementById(description)?.textContent).toBe(
    "This cannot be undone.",
  );
});

test("it should move the focus into the dialog when it opens", async () => {
  render(
    <BridgeDialogHost>
      <RunOnMount onMount={openDelete} />
    </BridgeDialogHost>,
  );

  await waitFor(() => {
    expect(document.activeElement?.textContent).toBe("Cancel");
  });
});

test("it should keep the focus on the page when autoFocus is off", async () => {
  render(
    <BridgeDialogHost>
      <RunOnMount
        onMount={(dialog) => openDelete(dialog, { autoFocus: false })}
      />
    </BridgeDialogHost>,
  );

  await waitFor(() => {
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
  });
  await new Promise((resolve) => setTimeout(resolve, 50));

  expect(document.activeElement).toBe(document.body);
});

test("it should render a solid action with the outline variant", async () => {
  render(
    <BridgeDialogHost>
      <RunOnMount onMount={openDelete} />
    </BridgeDialogHost>,
  );

  const accept = await waitFor(() => {
    return Array.from(document.body.querySelectorAll("button")).find(
      (button) => button.textContent === "Delete",
    )!;
  });

  const reject = Array.from(document.body.querySelectorAll("button")).find(
    (button) => button.textContent === "Cancel",
  );

  expect(reject?.className).toContain("secondary");
  expect(accept.className).toContain("border-error-600");
  expect(reject?.className).not.toMatch(/(^| )border-(?!transparent)/);
});

type DialogApi = ReturnType<typeof useDialogAction>;

function renderDialogHost(onMount: (dialog: DialogApi) => void) {
  return render(
    <BridgeDialogHost modal={{ transition: "none" }}>
      <RunOnMount onMount={onMount} />
    </BridgeDialogHost>,
  );
}

function findButton(label: string) {
  return Array.from(document.body.querySelectorAll("button")).find(
    (button) => button.textContent?.trim() === label,
  );
}

function findLink(label: string) {
  return Array.from(document.body.querySelectorAll("a")).find(
    (link) => link.textContent?.trim() === label,
  );
}

function pressEscape() {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
}

test("it should resolve confirm by the action that closes it", async () => {
  const answers: Promise<boolean>[] = [];

  renderDialogHost((dialog) => {
    answers.push(dialog.confirm({ title: "Delete item?" }));
  });

  await waitFor(() => expect(findButton("Confirm")).toBeDefined());

  const dialog = document.body.querySelector('[role="alertdialog"]');

  expect(dialog).not.toBeNull();
  expect(findButton("Cancel")).toBeDefined();

  fireEvent.click(findButton("Confirm")!);

  expect(await answers[0]).toBe(true);
});

test("it should resolve confirm to false on Escape and on reject", async () => {
  let dialog!: DialogApi;

  renderDialogHost((api) => {
    dialog = api;
  });

  const escaped = dialog.confirm({ title: "Leave?" });

  await waitFor(() => expect(findButton("Cancel")).toBeDefined());
  pressEscape();

  expect(await escaped).toBe(false);

  const rejected = dialog.confirm({
    title: "Leave?",
    actions: { reject: { label: "Stay" } },
  });

  await waitFor(() => expect(findButton("Stay")).toBeDefined());
  fireEvent.click(findButton("Stay")!);

  expect(await rejected).toBe(false);
});

test("it should settle a pending confirm when the host unmounts", async () => {
  let answer!: Promise<boolean>;

  const { unmount } = renderDialogHost((dialog) => {
    answer = dialog.confirm({ title: "Delete item?" });
  });

  await waitFor(() => expect(findButton("Confirm")).toBeDefined());
  unmount();

  expect(await answer).toBe(false);
});

test("it should keep the dialog open while an async action runs", async () => {
  const action = Promise.withResolvers<void>();
  let answer!: Promise<boolean>;

  renderDialogHost((dialog) => {
    answer = dialog.confirm({
      title: "Delete item?",
      actions: { accept: { label: "Delete", onClick: () => action.promise } },
    });
  });

  await waitFor(() => expect(findButton("Delete")).toBeDefined());
  fireEvent.click(findButton("Delete")!);
  await waitFor(() => {
    expect(findButton("Delete")?.getAttribute("aria-busy")).toBe("true");
  });
  pressEscape();

  expect(findButton("Cancel")?.disabled).toBe(true);
  expect(document.body.querySelector('[role="alertdialog"]')).not.toBeNull();

  action.resolve();

  expect(await answer).toBe(true);
});

test("it should run a link action once and disable the other link while it runs", async () => {
  const action = Promise.withResolvers<void>();
  const onClick = vi.fn(() => action.promise);

  renderDialogHost((dialog) => {
    dialog.open({
      title: "Delete item?",
      actions: {
        reject: { link: {}, label: "Cancel" },
        accept: { onClick, link: {}, label: "Delete" },
      },
    });
  });

  await waitFor(() => expect(findLink("Delete")).toBeDefined());
  fireEvent.click(findLink("Delete")!);
  fireEvent.click(findLink("Delete")!);
  fireEvent.click(findLink("Cancel")!);

  expect(onClick).toHaveBeenCalledTimes(1);
  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
  expect(findLink("Cancel")?.getAttribute("aria-disabled")).toBe("true");
  expect(findLink("Delete")?.getAttribute("aria-disabled")).toBe("true");

  action.resolve();

  await waitFor(() => {
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });
});

test("it should keep the dialog open when the action returns false", async () => {
  const onClick = vi.fn(() => false);

  renderDialogHost((dialog) => {
    dialog.open({
      title: "Save?",
      actions: { accept: { onClick, label: "Save" } },
    });
  });

  await waitFor(() => expect(findButton("Save")).toBeDefined());
  fireEvent.click(findButton("Save")!);

  expect(onClick).toHaveBeenCalledTimes(1);
  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
});

test("it should keep the dialog open and report a rejected action", async () => {
  const reportError = vi.fn();
  const error = new Error("delete failed");

  vi.stubGlobal("reportError", reportError);

  renderDialogHost((dialog) => {
    dialog.open({
      title: "Delete item?",
      actions: {
        accept: { label: "Delete", onClick: () => Promise.reject(error) },
      },
    });
  });

  await waitFor(() => expect(findButton("Delete")).toBeDefined());
  fireEvent.click(findButton("Delete")!);
  await waitFor(() => expect(reportError).toHaveBeenCalledWith(error));

  expect(findButton("Delete")?.disabled).toBe(false);
  expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();

  vi.unstubAllGlobals();
});

test("it should run the modal onClose and the entry onClose on dismiss", async () => {
  const onClose = vi.fn();
  const onModalClose = vi.fn();

  render(
    <BridgeDialogHost>
      <RunOnMount
        onMount={(dialog) => {
          dialog.open({
            onClose,
            title: "Dismiss me",
            modal: { transition: "none", onClose: onModalClose },
          });
        }}
      />
    </BridgeDialogHost>,
  );

  await waitFor(() => {
    expect(document.body.textContent).toContain("Dismiss me");
  });

  fireEvent.click(document.body.querySelector(".bg-black\\/50")!);

  await waitFor(() => {
    expect(document.body.textContent).not.toContain("Dismiss me");
  });

  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onModalClose).toHaveBeenCalledTimes(1);
});

test("it should not run an action again while the dialog leaves", async () => {
  const onClick = vi.fn(async () => {});

  renderDialogHost((dialog) => {
    dialog.open({
      title: "Delete item?",
      modal: { transition: "fade" },
      actions: { accept: { onClick, label: "Delete" } },
    });
  });

  await waitFor(() => expect(findButton("Delete")).toBeDefined());
  fireEvent.click(findButton("Delete")!);
  await waitFor(() => {
    expect(findButton("Delete")?.getAttribute("aria-busy")).toBeNull();
  });
  fireEvent.click(findButton("Delete")!);

  expect(onClick).toHaveBeenCalledTimes(1);
});

test("it should not run a link action again while the dialog leaves", async () => {
  const onClick = vi.fn();

  renderDialogHost((dialog) => {
    dialog.open({
      title: "Leave?",
      modal: { transition: "fade" },
      actions: { accept: { label: "Leave", link: { onClick } } },
    });
  });

  await waitFor(() => expect(findLink("Leave")).toBeDefined());
  fireEvent.click(findLink("Leave")!);
  fireEvent.click(findLink("Leave")!);

  expect(onClick).toHaveBeenCalledTimes(1);
});

test("it should focus the action again when it keeps the dialog open", async () => {
  const action = Promise.withResolvers<boolean>();

  renderDialogHost((dialog) => {
    dialog.open({
      title: "Save?",
      actions: { accept: { label: "Save", onClick: () => action.promise } },
    });
  });

  await waitFor(() => expect(findButton("Save")).toBeDefined());
  findButton("Save")!.focus();
  fireEvent.click(findButton("Save")!);
  await waitFor(() => expect(findButton("Save")?.disabled).toBe(true));

  // The browser drops the focus of a disabled button, happy-dom keeps it.
  (document.activeElement as HTMLElement).blur();
  action.resolve(false);
  await waitFor(() => expect(findButton("Save")?.disabled).toBe(false));

  expect(document.activeElement).toBe(findButton("Save"));
});
