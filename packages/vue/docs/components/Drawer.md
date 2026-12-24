# Drawer

Drawer overlay docked to a viewport edge, with portal, backdrop, and focus management. Put any content inside.

## Import

```ts
import { Drawer } from "@bridge-ui/vue/Components/Drawer";
```

## Examples

### Usage

```vue
<Button v-on:click="open = true">Open drawer</Button>

<Drawer v-model="open">
  <Card title="Filters" :on-close="() => (open = false)">
    Drawer content goes here.
  </Card>
</Drawer>
```

### Persistent

```vue
<Drawer persistent v-model="open">
  <Card title="Persistent drawer" :on-close="() => (open = false)">
    Clicking the backdrop or pressing Escape has no effect.
  </Card>
</Drawer>
```

### Close guard

```vue
<script setup>
const dialog = useDialogAction();

function beforeClose() {
  return !isDirty.value || dialog.confirm({ title: "Discard changes?" });
}
</script>

<template>
  <Drawer v-model="open" :before-close="beforeClose">
    <CustomerForm />
  </Drawer>
</template>
```

```vue
<!-- CustomerForm.vue -->
<script setup>
const { requestClose } = useModalClose();
</script>

<template>
  <Button v-on:click="requestClose">Cancel</Button>
</template>
```

`beforeClose` runs when the user asks to close the drawer (Escape, the overlay, or `requestClose()` from `useModalClose()`) with `{ reason }`: `"escape"`, `"overlay"`, `"swipe"` or `"request"`. Returning `false`, or a promise of `false`, keeps it open, and further requests wait for the pending answer. A rejection keeps it open and is reported. `persistent` still blocks Escape and the overlay without calling it, but not `requestClose()`. Closing it by code (`v-model`, `close(id)`) skips the guard.

### Stack effect

```vue
<Drawer v-model="open" stack-effect="cascade">
  <OrderDetails />
</Drawer>
```

`stackEffect` decides what the drawer does while another `Modal` or `Drawer` is open above it: `"dim"` (default) keeps it in place under the new backdrop, `"cascade"` shrinks it and moves it so its edge shows behind the new panel (away from its side of the screen), `"hide"` fades it out until the new one closes, and `"blur"` blurs it. With `cascade`, `hide` and `blur`, only the first layer darkens the page. Set `components.Drawer.defaultProps.stackEffect` on `BridgeUIProvider` to use one effect in the whole app.

### Swipe to close

```vue
<Drawer swipe-to-close v-model="open" placement="right">
  <Filters />
</Drawer>
```

`swipeToClose` lets a drawer close when it is dragged with a finger toward the edge it comes from: left for `placement="left"`, down for `"bottom"`, and so on. The gesture starts only when the content under the finger is scrolled to its start, so scrolling a long drawer never closes it. It goes through `beforeClose` with the reason `"swipe"`, and `persistent` turns it off. Escape and the overlay keep working.

### Placement

```vue
<Drawer v-model="open" placement="right">
  <Card title="Right drawer" :on-close="() => (open = false)">
    Docks to the right edge instead of the default left.
  </Card>
</Drawer>
```

### Bottom sheet

```vue
<Drawer v-model="open" placement="bottom">
  <Card title="Bottom sheet" :on-close="() => (open = false)">
    Docks to the bottom edge; `size` controls the sheet height.
  </Card>
</Drawer>
```

### Full composition (Card)

```vue
<Drawer blur="md" size="lg" v-model="open" transition="slide">
  <Card
    borderless
    shadow="lg"
    rounded="none"
    padding="large"
    variant="elevated"
    title="Edit filters"
  >
    Large drawer with Card title, body, and footer slots.

    <template #footer>
      <div class="flex justify-end gap-2">
        <ActionFooter
          apply-label="Save"
          cancel-label="Discard"
          v-on:apply="open = false"
          v-on:cancel="open = false"
        />
      </div>
    </template>
  </Card>
</Drawer>
```

### customProps

```vue
<Drawer
  v-model="open"
  :custom-props="{
    root: { id: 'drawer-root' },
    panel: { id: 'drawer-panel' },
    overlay: { id: 'drawer-overlay' },
  }"
>
  <Card title="customProps" :on-close="() => (open = false)">
    Inspect the DOM for ids on each drawer part.
  </Card>
</Drawer>
```

## Props

| Prop                  | Type                | Default | Description                                                                                                                             |
| --------------------- | ------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `ariaDescribedBy`     | `string`            | —       | Id of the element that describes the dialog (`aria-describedby`).                                                                       |
| `ariaLabel`           | `string`            | —       | Accessible name for the dialog (`aria-label`).                                                                                          |
| `ariaLabelledBy`      | `string`            | —       | Id of the element that labels the dialog (`aria-labelledby`).                                                                           |
| `autoFocus`           | `boolean`           | `false` | When true, focuses the first focusable element inside the drawer on open.                                                               |
| `beforeClose`         | `ModalBeforeClose`  | —       | Runs before the user closes the drawer. `false`, or a promise of `false`, keeps it open.                                                |
| `blur`                | `DrawerBlur`        | "none"  | Backdrop blur on the overlay.                                                                                                           |
| `classes`             | `DrawerClasses`     | —       | The classes to apply to the drawer.                                                                                                     |
| `closeOnEscape`       | `boolean`           | `true`  | Whether the drawer closes on escape key press.                                                                                          |
| `closeOnOverlay`      | `boolean`           | `true`  | Whether the drawer closes on overlay click.                                                                                             |
| `customProps`         | `DrawerCustomProps` | —       | Props forwarded to each drawer part.                                                                                                    |
| `disableEnforceFocus` | `boolean`           | `false` | When true, focus is not trapped inside the drawer while open.                                                                           |
| `disableRestoreFocus` | `boolean`           | `false` | When true, focus is not restored to the previously focused element on close.                                                            |
| `disableScrollLock`   | `boolean`           | `false` | When true, body scroll is not locked while the drawer is open.                                                                          |
| `hideBackdrop`        | `boolean`           | `false` | When true, the backdrop overlay is not rendered.                                                                                        |
| `keepMounted`         | `boolean`           | `false` | When true, the drawer stays mounted in the DOM after closing (hidden).                                                                  |
| `persistent`          | `boolean`           | `false` | When true, escape and overlay clicks do not close the drawer.                                                                           |
| `placement`           | `DrawerPlacement`   | "left"  | Edge the panel docks to.                                                                                                                |
| `scroll`              | `DrawerScroll`      | "paper" | Where scroll happens: the page (`body`) or the drawer panel (`paper`). `paper` uses `bridge-scroll-fade-y` and `bridge-hide-scrollbar`. |
| `size`                | `DrawerSize`        | "md"    | Panel size along the placement axis (width for `left`/`right`, height for `top`/`bottom`).                                              |
| `stackEffect`         | `ModalStackEffect`  | "dim"   | What the drawer does while another `Modal` or `Drawer` is open above it: `dim`, `cascade`, `hide` or `blur`.                            |
| `swipeToClose`        | `boolean`           | `false` | When true, the drawer closes when dragged toward its edge with a finger.                                                                |
| `teleportTo`          | `string \| false`   | "body"  | Where to teleport the drawer. Pass `false` to render in place.                                                                          |
| `transition`          | `DrawerTransition`  | "slide" | Enter/leave animation for overlay and panel.                                                                                            |

### v-model

| Prop / Event        | Type                       | Default | Description                                                                  |
| ------------------- | -------------------------- | ------- | ---------------------------------------------------------------------------- |
| `modelValue`        | `boolean`                  | `false` | Whether the drawer is visible. Bound with `v-model`.                         |
| `update:modelValue` | `(value: boolean) => void` | —       | Emitted when `v-model` should update. Listen with `v-on:update:model-value`. |

## Events

| Event              | Payload           | Description                                                                                                                     |
| ------------------ | ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `v-on:close`       | —                 | Emitted when the user dismisses the drawer (overlay or Escape). Not emitted when the parent sets `v-model` to `false` directly. |
| `v-on:show-change` | `(show: boolean)` | Emitted when visibility should change (controlled state). Listen with `v-on:show-change`.                                       |

## Related components

Card, Sidebar, useDialogAction, useDrawerAction, useModalAction
