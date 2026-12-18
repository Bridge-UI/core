# NumberField

Numeric input with increment/decrement controls. Built on [StepperField](./StepperField.md), which takes any text (such as a decimal with a comma) when a number input does not fit. Extends FormField props.

## Import

```ts
import { NumberField } from "@bridge-ui/react/Components/NumberField";
```

## Examples

### Usage

```tsx
<NumberField
  min={0}
  max={20}
  step={1}
  placeholder="0"
  label="Quantity"
/>

<NumberField
  label="Units"
  value={quantity}
  onChange={setQuantity}
  description="Use the stepper or type a value."
/>

<NumberField
  error
  label="Amount"
  errorMessage="Value must be between 0 and 100."
/>
```

### Control variants

```tsx
<NumberField label="Stacked" />

<NumberField label="Split" controlVariant="split" />

<NumberField label="Inline" controlVariant="inline" />
```

### Min, max, and step

```tsx
<NumberField min={1} max={99} step={5} label="Items" placeholder="0" />
```

### customProps

```tsx
<NumberField
  placeholder="0"
  label="Quantity"
  description="Input uses name via customProps."
  customProps={{
    input: { name: "demo-quantity" },
  }}
/>
```

## Props

### NumberField-specific

| Prop             | Type                               | Default     | Description                                                                                            |
| ---------------- | ---------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------ |
| `classes`        | `NumberFieldClasses`               | —           | The classes to apply to the number field.                                                              |
| `controlVariant` | `"inline" \| "split" \| "stacked"` | `"stacked"` | Layout of increment and decrement controls. `split` uses minus/plus icons and occupies the start slot. |
| `max`            | `number`                           | —           | The maximum value.                                                                                     |
| `min`            | `number`                           | —           | The minimum value.                                                                                     |
| `step`           | `number`                           | 1           | The step increment value.                                                                              |

### Binding

| Prop       | Type                              | Default | Description                                                                          |
| ---------- | --------------------------------- | ------- | ------------------------------------------------------------------------------------ |
| `value`    | `number \| string \| null`        | —       | Input value. Use with `onChange` for controlled state; `null` keeps the field empty. |
| `onChange` | `(value: number \| null) => void` | —       | Called with the numeric value when it changes, or `null` when the field is cleared.  |

### Inherited from FormField

See [FormField](./FormField.md).

## Related components

StepperField, TextField, FormField
