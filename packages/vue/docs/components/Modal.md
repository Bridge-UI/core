# Modal

Modal overlay with portal, backdrop, and focus management. Put `Card` or any content inside.

## Import

```ts
import { Modal } from "@bridge-ui/vue/Components/Modal";
```

## Examples

### Usage

```vue
<Button v-on:click="open = true">Open modal</Button>

<Modal v-model="open">
  <Card title="Confirm action" :on-close="() => (open = false)">
    Are you sure you want to continue?
  </Card>
</Modal>
```

### Persistent

```vue
<Modal persistent v-model="open">
  <Card title="Persistent modal" :on-close="() => (open = false)">
    Clicking the backdrop or pressing Escape has no effect.
  </Card>
</Modal>
```

### Responsive align

```vue
<script setup>
import { useBreakpoint } from "@bridge-ui/vue";

const breakpoint = useBreakpoint();
</script>

<template>
  <Modal
    v-model="open"
    :align="breakpoint.mobile ? 'bottom-center' : 'middle-center'"
  >
    <Card title="Responsive" :on-close="() => (open = false)">
      Bottom sheet on mobile, centered from `sm` up.
    </Card>
  </Modal>
</template>
```

> **Breaking:** `align` now applies on all breakpoints. Mobile no longer forces a bottom sheet — use `useBreakpoint` (as above) to restore that pattern.

### Nested modals

```vue
<Modal size="lg" v-model="outerOpen">
  <Card title="Outer modal" :on-close="() => (outerOpen = false)">
    <Button size="sm" v-on:click="innerOpen = true">Open nested modal</Button>
  </Card>

  <Modal size="sm" v-model="innerOpen">
    <Card title="Nested confirmation" :on-close="() => (innerOpen = false)">
      Press Escape to close only this layer.
    </Card>
  </Modal>
</Modal>
```

### Full composition (Card)

```vue
<Modal blur="md" size="lg" v-model="open" transition="slide-up">
  <Card
    borderless
    shadow="lg"
    rounded="2xl"
    padding="large"
    variant="elevated"
    title="Edit profile"
  >
    Large modal with Card title, body, and footer slots.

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
</Modal>
```

### customProps

```vue
<Modal
  v-model="open"
  :custom-props="{
    root: { id: 'modal-root' },
    panel: { id: 'modal-panel' },
    overlay: { id: 'modal-overlay' },
  }"
>
  <Card title="customProps" :on-close="() => (open = false)">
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
| `blur`                | `ModalBlur`        | "none"          | Backdrop blur on the overlay.                                                                                                           |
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
| `teleportTo`          | `string \| false`  | "body"          | Where to teleport the modal. Pass `false` to render in place.                                                                           |
| `transition`          | `ModalTransition`  | "fade"          | Enter/leave animation for overlay and panel.                                                                                            |

### v-model

| Prop / Event        | Type                       | Default | Description                                                                  |
| ------------------- | -------------------------- | ------- | ---------------------------------------------------------------------------- |
| `modelValue`        | `boolean`                  | `false` | Whether the modal is visible. Bound with `v-model`.                          |
| `update:modelValue` | `(value: boolean) => void` | —       | Emitted when `v-model` should update. Listen with `v-on:update:model-value`. |

## Events

| Event              | Payload           | Description                                                                                                                    |
| ------------------ | ----------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `v-on:close`       | —                 | Emitted when the user dismisses the modal (overlay or Escape). Not emitted when the parent sets `v-model` to `false` directly. |
| `v-on:show-change` | `(show: boolean)` | Emitted when visibility should change (controlled state). Listen with `v-on:show-change`.                                      |

## Related components

Card, useDialogAction, useModalAction
