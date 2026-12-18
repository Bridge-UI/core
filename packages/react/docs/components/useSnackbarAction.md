# useSnackbarAction

Imperative API for toast notifications. Requires `BridgeSnackbarHost`.

## Import

```ts
import { useSnackbarAction } from "@bridge-ui/react/Actions";
```

## Prerequisites

Mount `BridgeUIHosts` with the matching host (`BridgeDialogHost`, `BridgeModalHost`, or `BridgeSnackbarHost`) inside `BridgeUIProvider`.

## Examples

### Usage

```ts
const snackbar = useSnackbarAction();

snackbar.open({
  title: "Saved",
  color: "success",
  description: "Your changes were saved successfully.",
});
```

### open

```tsx
<Button onClick={openBasic}>Open basic</Button>

<Button variant="outline" onClick={openWithOptions}>
  Open with options
</Button>
```

### close / closeAll

```tsx
<Button variant="outline" onClick={() => snackbar.closeTop()}>
  closeTop()
</Button>

<Button variant="outline" onClick={() => snackbar.closeAll()}>
  closeAll()
</Button>
```

### update

```tsx
<Button onClick={openUpdateDemo}>Open update demo</Button>

<Button
  variant="outline"
  disabled={!updateDemoId}
  onClick={() =>
    snackbar.update(updateDemoId, {
      props: { title: "Updated title" },
    })
  }
>
  update props
</Button>
```

### Position

Snackbars use the `position` of the host. Pass `position` to show one somewhere else. Each position keeps its own stack:

```ts
snackbar.open({ title: "Copied", position: "top-center" });
```

### Stack

The snackbars of each position stack behind the newest one, with the edges of two others showing. The stack spreads out while the pointer or the focus is inside, or after a tap until the next tap outside, and every timer in it pauses. Set `stacked={false}` on the host to list them one after another:

```tsx
<BridgeSnackbarHost stacked={false}>{children}</BridgeSnackbarHost>
```

## API

| Method              | Description                    |
| ------------------- | ------------------------------ |
| `open(options)`     | Push a snackbar onto the stack |
| `close(id)`         | Close a specific snackbar      |
| `closeTop()`        | Close the topmost snackbar     |
| `closeAll()`        | Close all snackbars            |
| `isOpen(id)`        | Whether an id is open          |
| `update(id, patch)` | Update snackbar props          |
| `stackSize`         | Current stack depth            |

**open() options:** `title`, `description`, `color`, `duration`, `position`, `onClose`, `onClosed`

### BridgeSnackbarHost

| Prop         | Type                       | Default         | Description                                                               |
| ------------ | -------------------------- | --------------- | ------------------------------------------------------------------------- |
| `max`        | `number`                   | —               | Maximum open snackbars. The oldest closes when a new one would exceed it. |
| `position`   | `SnackbarPosition`         | "bottom-center" | Default position. `open({ position })` overrides it.                      |
| `snackbar`   | `BridgeSnackbarShellProps` | —               | Default options for every snackbar of the host.                           |
| `stacked`    | `boolean`                  | `true`          | Whether the snackbars of a position stack behind the newest one.          |
| `teleportTo` | `string \| false`          | "body"          | Portal target. `false` renders inline.                                    |
| `timeout`    | `number \| false`          | 5000            | Default auto-dismiss delay in ms.                                         |

## Related components

Snackbar, Alert, BridgeUIProvider
