# Modal

Modal overlay with portal, backdrop, and focus management. Put `Card` or any content inside.

## Import

```ts
import { Modal } from "@bridge-ui/react/Components/Modal";
```

## Examples

### Usage

```tsx
<Button onClick={() => setOpen(true)}>Open modal</Button>

<Modal show={open} onShowChange={setOpen}>
  <Card title="Confirm action" onClose={() => setOpen(false)}>
    Are you sure you want to continue?
  </Card>
</Modal>
```

### Persistent

```tsx
<Modal persistent show={open} onShowChange={setOpen}>
  <Card title="Persistent modal" onClose={() => setOpen(false)}>
    Clicking the backdrop or pressing Escape has no effect.
  </Card>
</Modal>
```

### Close guard

```tsx
<Modal
  show={open}
  onShowChange={setOpen}
  beforeClose={() => !isDirty || dialog.confirm({ title: "Discard changes?" })}
>
  <CustomerForm />
</Modal>
```

```tsx
function CustomerForm() {
  const { requestClose } = useModalClose();

  return <Button onClick={requestClose}>Cancel</Button>;
}
```

`dialog` comes from `useDialogAction()`. `beforeClose` runs when the user asks to close the modal (Escape, the overlay, or `requestClose()` from `useModalClose()`) with `{ reason }`: `"escape"`, `"overlay"`, `"swipe"` or `"request"`. Returning `false`, or a promise of `false`, keeps it open, and further requests wait for the pending answer. A rejection keeps it open and is reported. `persistent` still blocks Escape and the overlay without calling it, but not `requestClose()`. Closing it by code (`show={false}`, `close(id)`) skips the guard.

### Stack effect

```tsx
<Modal show={open} stackEffect="cascade" onShowChange={setOpen}>
  <OrderSummary />
</Modal>
```

`stackEffect` decides what the modal does while another `Modal` or `Drawer` is open above it: `"dim"` (default) keeps it in place under the new backdrop, `"cascade"` shrinks it and moves it so its edge shows behind the new panel (up), `"hide"` fades it out until the new one closes, and `"blur"` blurs it. With `cascade`, `hide` and `blur`, only the first layer darkens the page. Set `components.Modal.defaultProps.stackEffect` on `BridgeUIProvider` to use one effect in the whole app.

### Swipe to close

```tsx
<Modal swipeToClose show={open} align="bottom-center" onShowChange={setOpen}>
  <OrderSummary />
</Modal>
```

`swipeToClose` lets a modal aligned to the bottom (`bottom-*`) close when it is dragged down with a finger, as a bottom sheet. The gesture starts only when the content under the finger is scrolled to its top, so scrolling a long sheet never closes it. It goes through `beforeClose` with the reason `"swipe"`, and `persistent` turns it off. A modal in any other position ignores it, and Escape and the overlay keep working.

### Responsive align

```tsx
import { useBreakpoint } from "@bridge-ui/react";

const breakpoint = useBreakpoint();

<Modal
  show={open}
  onShowChange={setOpen}
  align={breakpoint.mobile ? "bottom-center" : "middle-center"}
>
  <Card title="Responsive" onClose={() => setOpen(false)}>
    Bottom sheet on mobile, centered from `sm` up.
  </Card>
</Modal>;
```

> **Breaking:** `align` now applies on all breakpoints. Mobile no longer forces a bottom sheet — use `useBreakpoint` (as above) to restore that pattern.

### Nested modals

```tsx
<Modal size="lg" show={outerOpen} onShowChange={setOuterOpen}>
  <Card title="Outer modal" onClose={() => setOuterOpen(false)}>
    <Button size="sm" onClick={() => setInnerOpen(true)}>
      Open nested modal
    </Button>
  </Card>

  <Modal size="sm" show={innerOpen} onShowChange={setInnerOpen}>
    <Card title="Nested confirmation" onClose={() => setInnerOpen(false)}>
      Press Escape to close only this layer.
    </Card>
  </Modal>
</Modal>
```

### Full composition (Card)

```tsx
const footer = (
  <div className="flex justify-end gap-2">
    <ActionFooter
      applyLabel="Save"
      cancelLabel="Discard"
      onApply={() => setOpen(false)}
      onCancel={() => setOpen(false)}
    />
  </div>
);

<Modal
  blur="md"
  size="lg"
  show={open}
  transition="slide-up"
  onShowChange={setOpen}
>
  <Card
    borderless
    shadow="lg"
    rounded="2xl"
    padding="large"
    slots={{ footer }}
    variant="elevated"
    title="Edit profile"
  >
    Large modal with Card title, body, and footer slots.
  </Card>
</Modal>;
```

### customProps

```tsx
<Modal
  show={open}
  onShowChange={setOpen}
  customProps={{
    root: { id: "modal-root" },
    panel: { id: "modal-panel" },
    overlay: { id: "modal-overlay" },
  }}
>
  <Card title="customProps" onClose={() => setOpen(false)}>
    Inspect the DOM for ids on each modal part.
  </Card>
</Modal>
```

## Props

| Prop                  | Type               | Default         | Description                                                                                                                             |
| --------------------- | ------------------ | --------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `align`               | `ModalAlign`       | "middle-center" | Panel position on all breakpoints (`{row}-{column}` grid). Use `useBreakpoint` for a different align per viewport.                      |
| `ariaDescribedBy`     | `string`           | —               | Id of the element that describes the dialog (`aria-describedby`).                                                                       |
| `ariaLabel`           | `string`           | —               | Accessible name for the dialog (`aria-label`).                                                                                          |
| `ariaLabelledBy`      | `string`           | —               | Id of the element that labels the dialog (`aria-labelledby`).                                                                           |
| `autoFocus`           | `boolean`          | `false`         | When true, focuses the first focusable element inside the dialog on open.                                                               |
| `beforeClose`         | `ModalBeforeClose` | —               | Runs before the user closes the modal. `false`, or a promise of `false`, keeps it open.                                                 |
| `blur`                | `ModalBlur`        | "none"          | Backdrop blur on the overlay.                                                                                                           |
| `children`            | `ReactNode`        | —               | The children to render inside the dialog panel.                                                                                         |
| `classes`             | `ModalClasses`     | —               | The classes to apply to the modal.                                                                                                      |
| `closeOnEscape`       | `boolean`          | `true`          | Whether the modal closes on escape key press.                                                                                           |
| `closeOnOverlay`      | `boolean`          | `true`          | Whether the modal closes on overlay click.                                                                                              |
| `customProps`         | `ModalCustomProps` | —               | Props forwarded to each modal part.                                                                                                     |
| `disableEnforceFocus` | `boolean`          | `false`         | When true, focus is not trapped inside the modal while open.                                                                            |
| `disableRestoreFocus` | `boolean`          | `false`         | When true, focus is not restored to the previously focused element on close.                                                            |
| `disableScrollLock`   | `boolean`          | `false`         | When true, body scroll is not locked while the modal is open.                                                                           |
| `hideBackdrop`        | `boolean`          | `false`         | When true, the backdrop overlay is not rendered.                                                                                        |
| `keepMounted`         | `boolean`          | `false`         | When true, the modal stays mounted in the DOM after closing (hidden).                                                                   |
| `persistent`          | `boolean`          | `false`         | When true, escape and overlay clicks do not close the modal.                                                                            |
| `scroll`              | `ModalScroll`      | "body"          | Where scroll happens: the page (`body`) or the dialog panel (`paper`). `paper` uses `bridge-scroll-fade-y` and `bridge-hide-scrollbar`. |
| `size`                | `ModalSize`        | "md"            | Max width of the dialog from the `sm` breakpoint up (`sm:max-w-*`).                                                                     |
| `stackEffect`         | `ModalStackEffect` | "dim"           | What the modal does while another `Modal` or `Drawer` is open above it: `dim`, `cascade`, `hide` or `blur`.                             |
| `swipeToClose`        | `boolean`          | `false`         | When true, a modal aligned to the bottom closes when dragged down with a finger.                                                        |
| `teleportTo`          | `string \| false`  | "body"          | Where to portal the modal. Pass `false` to render in place.                                                                             |
| `transition`          | `ModalTransition`  | "fade"          | Enter/leave animation for overlay and panel.                                                                                            |

### Binding

| Prop           | Type                      | Default | Description                                                                 |
| -------------- | ------------------------- | ------- | --------------------------------------------------------------------------- |
| `show`         | `boolean`                 | `false` | Whether the modal is visible. Use with `onShowChange` for controlled state. |
| `onShowChange` | `(show: boolean) => void` | —       | Called when `show` should change.                                           |

## Events

| Callback  | Payload | Description                                                                                                                                                                                                |
| --------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onClose` | —       | Called when the user dismisses the modal (overlay click or Escape). Not fired when the parent sets `show={false}` directly — use `onShowChange` for that. Sugar for `onShowChange(false)` on user dismiss. |

## Related components

Card, useDialogAction, useModalAction
