# Radio

Radio input for mutually exclusive choices. Extends FormControl props.

## Import

```ts
import { Radio } from "@bridge-ui/vue/Components/Radio";
```

## Examples

### Usage

```vue
<Radio
  name="plan"
  v-model="plan"
  value="starter"
  end-label="Starter"
  description="Free tier for individuals."
/>

<Radio
  name="plan"
  value="pro"
  v-model="plan"
  end-label="Pro"
  description="For growing teams."
/>
```

### Required and error

```vue
<Radio required value="req" name="required" end-label="Required field" />

<Radio
  error
  value="err"
  name="error"
  end-label="Invalid option"
  error-message="Please select a valid option."
/>
```

### customProps

```vue
<Radio
  name="plan"
  value="pro"
  end-label="Pro plan"
  :custom-props="{
    input: { id: 'plan-pro' },
    dot: { 'aria-hidden': true },
    control: { 'data-testid': 'plan-pro-control' },
  }"
/>
```

## Props

### Radio-specific

| Prop          | Type                  | Default   | Description                                                                                |
| ------------- | --------------------- | --------- | ------------------------------------------------------------------------------------------ |
| `checked`     | `boolean`             | —         | Whether the radio is checked.                                                              |
| `classes`     | `RadioClasses`        | —         | Classes for the form control chrome and the radio control.                                 |
| `color`       | `RadioColor`          | "primary" | The color to apply to the radio.                                                           |
| `customProps` | `RadioCustomProps`    | —         | Extra props for internal parts.                                                            |
| `name`        | `string`              | —         | The `name` attribute shared by radios in the same group.                                   |
| `rounded`     | `RadioRounded`        | "full"    | The roundedness of the radio control.                                                      |
| `size`        | `RadioSize`           | "md"      | Size of the control and of form control labels (`2xs` … `2xl`, same scale as `FormField`). |
| `variant`     | `"default" \| "card"` | "default" | Visual style; overrides the group variant when specified.                                  |
| `slots`       | `RadioSlots`          | —         | Chrome slots and the control slot.                                                         |
| `value`       | `string \| number`    | —         | The value of this radio option. Without it, the radio uses `"on"`, as the browser does.    |

### v-model

| Prop / Event        | Type                                | Default | Description                                                                  |
| ------------------- | ----------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `modelValue`        | `string \| number`                  | —       | Bound with `v-model`.                                                        |
| `update:modelValue` | `(value: string \| number) => void` | —       | Emitted when `v-model` should update. Listen with `v-on:update:model-value`. |

### Inherited from FormControl

See [FormControl](./FormControl.md).

`hideErrorMessage` defaults to `false`, and the provider can change this default. Inside a `RadioGroup`, it is always `true`, whatever the variant or the provider, unless the control has its own `errorMessage`. Set it on the control to override this behavior. The description stays visible while the error message is hidden.

The `card` variant follows `color`, and the `error` palette when invalid. The root has `data-checked` while the control is checked. For a custom color, set the `card` classes in its token, such as `data-checked:border-brand-500`; without them, the card uses the ones of `primary`.

## Related components

Checkbox, FormControl
