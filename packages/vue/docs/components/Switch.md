# Switch

Toggle switch. Extends FormControl props.

## Import

```ts
import { Switch } from "@bridge-ui/vue/Components/Switch";
```

## Examples

### Usage

```vue
<Switch end-label="Dark mode" description="Use dark theme across the app." />

<Switch v-model="enabled" end-label="Enable notifications" />
```

### Required and error

```vue
<Switch required end-label="Required field" />

<Switch
  error
  end-label="Invalid option"
  error-message="You must enable this setting."
/>
```

### customProps

```vue
<Switch
  end-label="Airplane mode"
  :custom-props="{
    input: { name: 'airplane' },
    control: { 'data-testid': 'airplane-switch' },
  }"
/>
```

## Props

### Switch-specific

| Prop          | Type                  | Default   | Description                                                                                |
| ------------- | --------------------- | --------- | ------------------------------------------------------------------------------------------ |
| `checked`     | `boolean`             | —         | Whether the switch is on.                                                                  |
| `classes`     | `SwitchClasses`       | —         | Classes for the form control chrome and the switch control.                                |
| `color`       | `SwitchColor`         | "primary" | The color to apply to the switch.                                                          |
| `customProps` | `SwitchCustomProps`   | —         | Extra props for internal parts.                                                            |
| `rounded`     | `SwitchRounded`       | "full"    | The roundedness of the switch track.                                                       |
| `size`        | `SwitchSize`          | "md"      | Size of the control and of form control labels (`2xs` … `2xl`, same scale as `FormField`). |
| `variant`     | `"default" \| "card"` | "default" | Visual style; overrides the group variant when specified.                                  |
| `slots`       | `SwitchSlots`         | —         | Chrome slots and the control slot.                                                         |
| `value`       | `string \| number`    | —         | Native input value; also identifies this child inside a `SwitchGroup`.                     |

### v-model

| Prop / Event        | Type                       | Default | Description                                                                  |
| ------------------- | -------------------------- | ------- | ---------------------------------------------------------------------------- |
| `modelValue`        | `boolean`                  | —       | Bound with `v-model`.                                                        |
| `update:modelValue` | `(value: boolean) => void` | —       | Emitted when `v-model` should update. Listen with `v-on:update:model-value`. |

### Inherited from FormControl

See [FormControl](./FormControl.md).

`hideErrorMessage` defaults to `false`, and the provider can change this default. Inside a `SwitchGroup`, it is always `true`, whatever the variant or the provider, unless the control has its own `errorMessage`. Set it on the control to override this behavior. The description stays visible while the error message is hidden.

The `card` variant follows `color`, and the `error` palette when invalid. The root has `data-checked` while the control is checked. For a custom color, set the `card` classes in its token, such as `data-checked:border-brand-500`; without them, the card uses the ones of `primary`.

## Related components

Checkbox, FormControl
