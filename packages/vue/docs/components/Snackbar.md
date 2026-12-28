# Snackbar

Toast notification portaled to the viewport. Sets `role="status"` and `aria-live="polite"` by default, and `role="alert"` with `aria-live="assertive"` when `color` is `error`. Set `role` and `aria-live` to change them.

## Import

```ts
import { Snackbar } from "@bridge-ui/vue/Components/Snackbar";
```

## Examples

### Usage

```vue
<Button v-on:click="open = true">Show snackbar</Button>

<Snackbar
  title="Saved"
  v-model="open"
  description="Your changes were saved successfully."
/>
```

### Duration and progressbar

```vue
<Snackbar v-model="open" :duration="3000" title="Auto dismiss" />
```

The progress bar shows by default; set `progressbar` to `false` to hide it. The timer pauses while the pointer or the focus is inside the snackbar, and while the browser tab is hidden.

### Loading

`loading` shows a spinner in place of the icon and marks the snackbar as busy.

```vue
<Snackbar loading v-model="open" title="Saving..." />
```

### Swipe to close

On a touch screen, dragging a snackbar sideways closes it. It follows the finger and goes back when released before a quarter of its width; a quick flick closes it too. A mouse or a pen never drags it. Turn it off for a snackbar that has to be answered, together with `duration` set to `false`.

```vue
<Snackbar
  v-model="open"
  :duration="false"
  :swipe-to-close="false"
  title="Keep the draft?"
/>
```

### Colors

The title stays neutral and the icon carries the color.

### Slots

```vue
<Snackbar v-model="open">
  <template #icon>
    <Icon size="md" :icon="Info" />
  </template>

  <template #actions>
    <Button size="sm" variant="flat" v-on:click="open = false">
      Undo
    </Button>
  </template>

  Custom children below the description.
</Snackbar>
```

### customProps

```vue
<Snackbar
  v-model="open"
  title="customProps"
  :custom-props="{
    root: { id: 'snackbar-root' },
    title: { id: 'snackbar-title' },
  }"
/>
```

## Props

| Prop           | Type                      | Default         | Description                                                                    |
| -------------- | ------------------------- | --------------- | ------------------------------------------------------------------------------ |
| `classes`      | `SnackbarClasses`         | —               | The classes to apply to the snackbar.                                          |
| `closeButton`  | `boolean`                 | `true`          | Whether to show the close button.                                              |
| `color`        | `SnackbarColor`           | "primary"       | Color of the default icon.                                                     |
| `customProps`  | `SnackbarCustomProps`     | —               | Extra props for internal parts (`icon`, `title`, `description`, etc.).         |
| `description`  | `string`                  | —               | Body text below the title.                                                     |
| `duration`     | `number \| false`         | 5000            | Auto-dismiss delay in ms. `false` disables the timer.                          |
| `icon`         | `LucideIcon \| null`      | —               | The icon to display. Use `null` to hide the icon.                              |
| `img`          | `string`                  | —               | Avatar image URL (shown instead of icon when set).                             |
| `loading`      | `boolean`                 | `false`         | Whether to show a spinner in place of the icon, for work in progress.          |
| `onShowChange` | `(show: boolean) => void` | —               | Called when `v-model` visibility should change (controlled state).             |
| `padding`      | `SnackbarPadding`         | "medium"        | Padding for the content area.                                                  |
| `position`     | `SnackbarPosition`        | "bottom-center" | Viewport anchor when portaled (standalone). Ignored when `teleportTo={false}`. |
| `progressbar`  | `boolean`                 | `true`          | Whether to show the countdown progress bar when `duration` is set.             |
| `rounded`      | `SnackbarRounded`         | "xl"            | The roundedness of the snackbar panel.                                         |
| `stackId`      | `string`                  | —               | Pre-assigned stack id (BridgeSnackbarHost).                                    |
| `swipeToClose` | `boolean`                 | `true`          | Whether dragging the snackbar sideways with a finger closes it.                |
| `teleportTo`   | `string \| false`         | "body"          | Portal target. `false` renders inline without layer stack.                     |
| `title`        | `string`                  | —               | Headline text.                                                                 |
| `transition`   | `SnackbarTransition`      | "slide"         | Enter/leave animation preset.                                                  |

### v-model

| Prop / Event        | Type                       | Default | Description                                                                  |
| ------------------- | -------------------------- | ------- | ---------------------------------------------------------------------------- |
| `modelValue`        | `boolean`                  | `false` | Whether the snackbar is visible. Bound with `v-model`.                       |
| `update:modelValue` | `(value: boolean) => void` | —       | Emitted when `v-model` should update. Listen with `v-on:update:model-value`. |

## Events

| Event        | Payload | Description                                  |
| ------------ | ------- | -------------------------------------------- |
| `v-on:close` | —       | Emitted when the snackbar requests to close. |

## Related components

useSnackbarAction, Alert, Button
