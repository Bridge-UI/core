# Checkbox

Checkbox input with labels and form chrome. Extends FormControl props.

## Import

```ts
import { Checkbox } from "@bridge-ui/vue/Components/Checkbox";
```

## Examples

### Usage

```vue
<Checkbox
  end-label="Accept terms"
  description="Receive updates about your account."
/>

<Checkbox v-model="terms" end-label="Remember me" />

<Checkbox indeterminate end-label="Select all" />
```

### Required and error

```vue
<Checkbox required end-label="Required field" />

<Checkbox
  error
  end-label="Invalid option"
  error-message="You must accept to continue."
/>
```

### States

```vue
<Checkbox disabled :model-value="true" end-label="Disabled" />

<Checkbox readonly :model-value="true" end-label="Read-only" />
```

### customProps

```vue
<Checkbox
  end-label="Accept terms"
  :custom-props="{
    icon: { 'aria-hidden': true },
    input: { name: 'terms', value: 'yes' },
    control: { 'data-testid': 'terms-control' },
  }"
/>
```

## Props

### Checkbox-specific

| Prop            | Type                  | Default   | Description                                                                                |
| --------------- | --------------------- | --------- | ------------------------------------------------------------------------------------------ |
| `checked`       | `boolean`             | —         | Whether the checkbox is checked.                                                           |
| `classes`       | `CheckboxClasses`     | —         | Classes for the form control chrome and the checkbox control.                              |
| `color`         | `CheckboxColor`       | "primary" | The color to apply to the checkbox.                                                        |
| `customProps`   | `CheckboxCustomProps` | —         | Extra props for internal parts.                                                            |
| `indeterminate` | `boolean`             | `false`   | Whether the checkbox is in an indeterminate state.                                         |
| `rounded`       | `CheckboxRounded`     | "sm"      | The roundedness of the checkbox control.                                                   |
| `size`          | `CheckboxSize`        | "md"      | Size of the control and of form control labels (`2xs` … `2xl`, same scale as `FormField`). |
| `variant`       | `"default" \| "card"` | "default" | Visual style; overrides the group variant when specified.                                  |
| `slots`         | `CheckboxSlots`       | —         | Chrome slots and the control slot.                                                         |
| `value`         | `string \| number`    | —         | Native input value; also identifies this child inside a `CheckboxGroup`.                   |

### v-model

| Prop / Event        | Type                       | Default | Description                                                                  |
| ------------------- | -------------------------- | ------- | ---------------------------------------------------------------------------- |
| `modelValue`        | `boolean`                  | —       | Bound with `v-model`.                                                        |
| `update:modelValue` | `(value: boolean) => void` | —       | Emitted when `v-model` should update. Listen with `v-on:update:model-value`. |

### Inherited from FormControl

See [FormControl](./FormControl.md).

`hideErrorMessage` defaults to `false`, and the provider can change this default. Inside a `CheckboxGroup`, it is always `true`, whatever the variant or the provider, unless the control has its own `errorMessage`. Set it on the control to override this behavior. The description stays visible while the error message is hidden.

The `card` variant follows `color`, and the `error` palette when invalid. The root has `data-checked` while the control is checked. For a custom color, set the `card` classes in its token, such as `data-checked:border-brand-500`; without them, the card uses the ones of `primary`.

## Related components

FormControl, Radio, Switch
