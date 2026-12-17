# Switch

Toggle switch. Extends FormControl props.

## Import

```ts
import { Switch } from "@bridge-ui/react/Components/Switch";
```

## Examples

### Usage

```tsx
<Switch
  endLabel="Dark mode"
  description="Use dark theme across the app."
/>

<Switch
  checked={enabled}
  endLabel="Enable notifications"
  onChange={(event) => setEnabled(event.target.checked)}
/>
```

### Required and error

```tsx
<Switch
  required
  endLabel="Required field"
/>

<Switch
  error
  endLabel="Invalid option"
  errorMessage="You must enable this setting."
/>
```

### customProps

```tsx
<Switch
  endLabel="Airplane mode"
  customProps={{
    input: { name: "airplane" },
    control: { "data-testid": "airplane-switch" },
  }}
/>
```

## Props

### Switch-specific

| Prop          | Type                  | Default   | Description                                                                                |
| ------------- | --------------------- | --------- | ------------------------------------------------------------------------------------------ |
| `classes`     | `SwitchClasses`       | —         | Classes for the form control chrome and the switch control.                                |
| `color`       | `SwitchColor`         | "primary" | The color to apply to the switch.                                                          |
| `customProps` | `SwitchCustomProps`   | —         | Extra props for internal parts.                                                            |
| `rounded`     | `SwitchRounded`       | "full"    | The roundedness of the switch track.                                                       |
| `size`        | `SwitchSize`          | "md"      | Size of the control and of form control labels (`2xs` … `2xl`, same scale as `FormField`). |
| `variant`     | `"default" \| "card"` | "default" | Visual style; overrides the group variant when specified.                                  |
| `slots`       | `SwitchSlots`         | —         | Chrome slots and the control slot.                                                         |
| `value`       | `string \| number`    | —         | Native input value; also identifies this child inside a `SwitchGroup`.                     |

### Binding

| Prop       | Type                                   | Default | Description                                                         |
| ---------- | -------------------------------------- | ------- | ------------------------------------------------------------------- |
| `checked`  | `boolean`                              | —       | Whether the switch is on. Use with `onChange` for controlled state. |
| `onChange` | `ChangeEventHandler<HTMLInputElement>` | —       | Native input change handler.                                        |

### Inherited from FormControl

See [FormControl](./FormControl.md).

`hideErrorMessage` defaults to `false`, and the provider can change this default. Inside a `SwitchGroup`, it is always `true`, whatever the variant or the provider, unless the control has its own `errorMessage`. Set it on the control to override this behavior. The description stays visible while the error message is hidden.

The `card` variant follows `color`, and the `error` palette when invalid. The root has `data-checked` while the control is checked. For a custom color, set the `card` classes in its token, such as `data-checked:border-brand-500`; without them, the card uses the ones of `primary`.

## Related components

Checkbox, FormControl
