# useSnackbarAction

Imperative API for toast notifications. Requires `BridgeSnackbarHost`.

## Import

```ts
import { useSnackbarAction } from "@bridge-ui/vue/Actions";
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

```vue
<Button v-on:click="openBasic">Open basic</Button>

<Button variant="outline" v-on:click="openWithOptions">
  Open with options
</Button>
```

### close / closeAll

```vue
<Button variant="outline" v-on:click="snackbar.closeTop()">
  closeTop()
</Button>

<Button variant="outline" v-on:click="snackbar.closeAll()">
  closeAll()
</Button>
```

### update

```vue
<Button v-on:click="openUpdateDemo">Open update demo</Button>

<Button
  variant="outline"
  :disabled="!updateDemoId"
  v-on:click="
    snackbar.update(updateDemoId, {
      props: { title: 'Updated title' },
    })
  "
>
  update props
</Button>
```

### Position

Snackbars use the `position` of the host. Pass `position` to show one somewhere else. Each position keeps its own stack:

```ts
snackbar.open({ title: "Copied", position: "top-center" });
```

### Color shortcuts

`success`, `error`, `warning` and `info` take the title and the other options, and set the color:

```ts
snackbar.success("Changes saved");
snackbar.error("Could not save", { description: "Check your connection." });
```

### promise

One snackbar follows a promise: a spinner while it runs, then the `success` or `error` state, with the matching color. Each state takes a title, options, or a function that gets the result or the reason. There is no timer while loading; after it, the state `duration` or the host `timeout` applies.

```ts
const order = await snackbar.promise(createOrder(), {
  loading: "Creating order...",
  success: (order) => `Order ${order.number} created`,
  error: (reason) => ({
    title: "Could not create the order",
    description: getMessage(reason),
  }),
});
```

It returns the same promise, so a rejection still reaches your `catch`. Without `success` or `error`, the snackbar closes when the promise settles that way. If the user closes it while loading, the result opens it again. The result keeps the `position` of the loading state unless it sets its own.

### Stable id

Pass `id` to keep one snackbar for one subject. Opening an id that is still open replaces its content and restarts its timer, and one that is leaving opens again:

```ts
snackbar.open({ id: "offline", title: "You are offline", duration: false });
```

### Stack

The snackbars of each position stack behind the newest one, with the edges of two others showing. The stack spreads out while the pointer or the focus is inside, or after a tap until the next tap outside, and every timer in it pauses. Set `:stacked="false"` on the host to list them one after another:

```vue
<BridgeSnackbarHost :stacked="false">
  <App />
</BridgeSnackbarHost>
```

## API

| Method                     | Description                                    |
| -------------------------- | ---------------------------------------------- |
| `open(options)`            | Push a snackbar onto the stack                 |
| `success(title, options?)` | Open a `success` snackbar                      |
| `error(title, options?)`   | Open an `error` snackbar                       |
| `warning(title, options?)` | Open a `warning` snackbar                      |
| `info(title, options?)`    | Open an `info` snackbar                        |
| `promise(promise, states)` | Follow a promise in one snackbar and return it |
| `close(id)`                | Close a specific snackbar                      |
| `closeTop()`               | Close the topmost snackbar                     |
| `closeAll()`               | Close all snackbars                            |
| `isOpen(id)`               | Whether an id is open                          |
| `update(id, patch)`        | Update snackbar props                          |
| `stackSize`                | Current stack depth                            |

**open() options:** `id`, `title`, `description`, `color`, `duration`, `loading`, `position`, `onClose`, `onClosed`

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
