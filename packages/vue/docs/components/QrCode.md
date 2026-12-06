# QrCode

Renders a QR code from a `value` inside a light frame that cameras read in both themes. Use it for payment codes that expire, two-factor setup, and links to open on a phone.

The code is generated on the client and drawn as one svg `path`, never injected as HTML.

## Import

```ts
import { QrCode } from "@bridge-ui/vue/Components/QrCode";
```

## Examples

### Usage

```vue
<QrCode label="Order QR code" value="https://shop.test/orders/01J9Z/tracking" />
```

Always show the content next to the code as well (a copy field or the link), since the code alone is not readable by everyone.

### Payment that expires

`expired` dims the code and shows an overlay. A `refresh` listener adds a refresh button to it.

```vue
<QrCode
  :value="pix.code"
  label="Pix QR code"
  v-on:refresh="renewCharge"
  :status="expired ? 'expired' : 'active'"
/>
```

### Loading

A `null` or empty `value` always renders the loading state, so the frame keeps its size while the value arrives.

```vue
<QrCode :value="secret?.url ?? null" label="Authenticator QR code" />
```

### Icon in the center

The modules under the icon are cleared. Use `errorLevel="H"` so the code still reads.

```vue
<QrCode :icon="logo" :value="url" errorLevel="H" label="Store link" />
```

### Size and colors

`size` is the code in px. A light margin of at least four modules (the quiet zone) is added around it. Keep a high contrast between `color` and `background`.

```vue
<QrCode :size="240" :value="url" color="#1e3a8a" label="Store link" />
```

### Without border

```vue
<QrCode :value="url" :bordered="false" label="Store link" />
```

### Slots

```vue
<QrCode status="expired" :value="pix.code" label="Pix QR code">
  <template #loading>
    <Spinner />
  </template>

  <template #expired>
    <Button v-on:click="renewCharge" text="Generate a new code" />
  </template>
</QrCode>
```

### Classes

```vue
<QrCode
  :value="url"
  label="Store link"
  :classes="{
    root: 'shadow-md',
    overlay: 'text-base',
  }"
/>
```

## Props

| Prop          | Type                                 | Default    | Description                                                                                 |
| ------------- | ------------------------------------ | ---------- | ------------------------------------------------------------------------------------------- |
| `background`  | `string`                             | `"#fff"`   | Background of the code and the frame. Stays light in the dark theme.                        |
| `bordered`    | `boolean`                            | `true`     | Draws the frame border. Turn off to embed the code in a custom container.                   |
| `classes`     | `QrCodeClasses`                      | —          | Part classes (`root`, `code`, `icon`, `overlay`, `skeleton`).                               |
| `color`       | `string`                             | `"#000"`   | Color of the dark modules.                                                                  |
| `customProps` | `QrCodeCustomProps`                  | —          | Extra props for the parts (`root`, `code`, `icon`, `overlay`, `skeleton`, `refreshButton`). |
| `errorLevel`  | `"L" \| "M" \| "Q" \| "H"`           | `"M"`      | Error correction. Use `H` with `icon`.                                                      |
| `icon`        | `string`                             | —          | Image URL drawn in the center.                                                              |
| `iconSize`    | `number`                             | `size / 5` | Size of the icon in px.                                                                     |
| `label`       | `string`                             | —          | Accessible name of the code. Required.                                                      |
| `rounded`     | `QrCodeRounded`                      | `"xl"`     | The roundedness of the frame.                                                               |
| `size`        | `number`                             | `160`      | Size of the code in px, without the quiet zone.                                             |
| `status`      | `"active" \| "loading" \| "expired"` | `"active"` | Display state.                                                                              |
| `value`       | `string \| null`                     | —          | Content encoded in the code. `null` or empty renders the loading state.                     |

## Events

| Event     | Payload | Description                                                          |
| --------- | ------- | -------------------------------------------------------------------- |
| `refresh` | —       | Refresh button pressed. A listener shows the button while `expired`. |

## Slots

| Slot      | Description                                          |
| --------- | ---------------------------------------------------- |
| `expired` | Overlay content, in place of the text and button.    |
| `loading` | Placeholder while loading, in place of the Skeleton. |

A value too long for a QR code at `errorLevel` renders an empty frame.

## Accessibility

- The code has `role="img"` and `label` as its `aria-label`; the svg is `aria-hidden`.
- The overlay is a polite live region, so `Code expired` is announced. The refresh button sits outside the image and is focusable.
- `Code expired` and `Refresh` go through the i18n adapter ([I18n](./I18n.md)).

## Related components

Skeleton, Button
