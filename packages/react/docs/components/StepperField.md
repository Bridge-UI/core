# StepperField

Text input with increment/decrement controls. The field renders the controls and calls `onIncrement` / `onDecrement`; the value and its text stay with you, so it fits values that a number input cannot show, such as a decimal with a comma. Extends FormField props. `NumberField` is built on it.

## Import

```ts
import { StepperField } from "@bridge-ui/react/Components/StepperField";
```

## Examples

### Usage

```tsx
const [height, setHeight] = useState(1.75);
const [text, setText] = useState(formatHeight(1.75));

function stepHeight(delta: number) {
  const next = Math.round((height + delta) * 100) / 100;

  setHeight(next);
  setText(formatHeight(next));
}

function typeHeight(value: string) {
  const parsed = parseHeight(value);

  setText(value);

  if (parsed !== null) {
    setHeight(parsed);
  }
}

<StepperField
  value={text}
  label="Height"
  role="spinbutton"
  inputMode="decimal"
  aria-valuenow={height}
  onIncrement={() => stepHeight(0.01)}
  onDecrement={() => stepHeight(-0.01)}
  onBlur={() => setText(formatHeight(height))}
  onChange={(event) => typeHeight(event.target.value)}
/>;
```

`formatHeight` turns the number into the text the field shows (`1,75`), and `parseHeight` reads the text back, returning `null` while it is not a number yet (`1,`). The typed text updates the number, so a step starts from it, and blur formats it again. Return `false` from `onIncrement` / `onDecrement` at a bound to stop the repeat while a button is held.

### Control variants

```tsx
<StepperField label="Stacked" />

<StepperField label="Split" controlVariant="split" />

<StepperField label="Inline" controlVariant="inline" />
```

### customProps

```tsx
<StepperField
  label="Height"
  customProps={{
    increment: { title: "Add 1 cm" },
    decrement: { title: "Remove 1 cm" },
  }}
/>
```

## Props

### StepperField-specific

| Prop             | Type                               | Default     | Description                                                                                            |
| ---------------- | ---------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------ |
| `classes`        | `StepperFieldClasses`              | —           | The classes to apply to the stepper field.                                                             |
| `controlVariant` | `"inline" \| "split" \| "stacked"` | `"stacked"` | Layout of increment and decrement controls. `split` uses minus/plus icons and occupies the start slot. |
| `customProps`    | `StepperFieldCustomProps`          | —           | Extra props for FormField parts and the `increment` / `decrement` buttons and icons.                   |

### Callbacks

| Prop          | Type                    | Default | Description                                                                                       |
| ------------- | ----------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `onDecrement` | `() => void \| boolean` | —       | Called on the decrement button (and each repeat while held) and on `ArrowDown`. `false` stops it. |
| `onIncrement` | `() => void \| boolean` | —       | Called on the increment button (and each repeat while held) and on `ArrowUp`. `false` stops it.   |

The arrow keys call the callbacks unless the input is `type="number"`, which steps on them by itself, or your `onKeyDown` calls `preventDefault()`. Disabled and read-only fields do not step.

### Input

Native input props (`value`, `onChange`, `inputMode`, `role`, `aria-*`, …) go to the input. The field does not set `role="spinbutton"`: pass it with `aria-valuenow` / `aria-valuetext` when the text holds a number.

### Inherited from FormField

See [FormField](./FormField.md).

## Related components

NumberField, TextField, FormField
