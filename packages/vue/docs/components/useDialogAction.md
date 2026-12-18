# useDialogAction

Imperative API to open preset confirmation dialogs. Requires `BridgeUIHosts` and `BridgeDialogHost`.

## Import

```ts
import { useDialogAction } from "@bridge-ui/vue/Actions";
```

## Prerequisites

Mount `BridgeUIHosts` with the matching host (`BridgeDialogHost`, `BridgeModalHost`, or `BridgeSnackbarHost`) inside `BridgeUIProvider`.

## Examples

### Usage

```ts
const dialog = useDialogAction();

const id = dialog.open({
  color: "error",
  title: "Delete item?",
  description: "This action cannot be undone.",
  actions: {
    reject: { label: "Cancel" },
    accept: { label: "Delete" },
  },
});
```

`color` sets the color of the accept action. The dialog is named by its title and described by its description, and the focus moves to its first action when it opens. Pass `modal: { autoFocus: false }` to keep the focus on the page.

### confirm / alert

```ts
const confirmed = await dialog.confirm({
  color: "error",
  title: "Delete customer?",
  actions: { accept: { label: "Delete" } },
  description: "This action cannot be undone.",
});

if (confirmed) {
  await deleteCustomer();
}

await dialog.alert({ title: "Customer deleted" });
```

`confirm()` resolves to `true` when the accept action closes the dialog, and to `false` for anything else (reject, Escape, the overlay, `close(id)`, the host unmounting). It never rejects. `alert()` shows a single action and resolves when the dialog closes. Both use `role="alertdialog"`, and their labels default to "Cancel", "Confirm" and "OK" through the i18n adapter.

### Async actions

```ts
dialog.open({
  title: "Delete customer?",
  actions: {
    reject: { label: "Cancel" },
    accept: {
      label: "Delete",
      onClick: () => deleteCustomer(),
    },
  },
});
```

| `onClick` returns           | Dialog                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------- |
| nothing, or any other value | Closes.                                                                                     |
| `false`                     | Stays open.                                                                                 |
| a promise                   | Shows `loading` on that button, disables the other one, and ignores Escape and the overlay. |
| a promise that resolves     | Follows the resolved value, by the two first rows.                                          |
| a promise that rejects      | Stays open with the buttons enabled. The error is reported, not swallowed.                  |

With `confirm()`, an async accept resolves to `true` only after the action finishes.

### open

```vue
<Button v-on:click="openBasic">Open basic</Button>

<Button variant="outline" v-on:click="openDestructive">
  Open destructive
</Button>
```

### close / closeTop

```vue
<Button
  variant="outline"
  :disabled="!lastId"
  v-on:click="lastId && dialog.close(lastId)"
>
  close(lastId)
</Button>

<Button variant="outline" v-on:click="dialog.closeTop()">
  closeTop()
</Button>
```

### update

```vue
<Button v-on:click="openUpdateDemo">Open update demo</Button>

<Button
  variant="outline"
  :disabled="!updateDemoId"
  v-on:click="
    dialog.update(updateDemoId, {
      props: { title: 'Updated title' },
    })
  "
>
  update props
</Button>
```

### Nested stack

```vue
<Button v-on:click="openNested">Open nested example</Button>
```

## API

| Method              | Description                     |
| ------------------- | ------------------------------- |
| `open(options)`     | Push a dialog onto the stack    |
| `confirm(options)`  | Ask and wait for `true`/`false` |
| `alert(options)`    | Inform and wait until closed    |
| `close(id)`         | Close a specific dialog         |
| `closeTop()`        | Close the topmost dialog        |
| `isOpen(id)`        | Whether an id is open           |
| `update(id, patch)` | Update props or modal options   |
| `stackSize`         | Current stack depth             |

**open() options:** `title`, `description`, `color`, `role`, `modal` (`size`, `transition`, `persistent`, `align`), `actions.accept`, `actions.reject`, `onClose`, `onClosed`. `confirm()` and `alert()` take the same options, with optional labels.

## Related components

Modal, useModalAction, BridgeUIProvider
