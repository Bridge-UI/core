# StepperField

Text input with increment/decrement controls. The field renders the controls and calls `@increment` / `@decrement`; the value and its text stay with you, so it fits values that a number input cannot show, such as a decimal with a comma. Extends FormField props. `NumberField` is built on it.

## Import

```ts
import { StepperField } from "@bridge-ui/vue/Components/StepperField";
```

## Examples

### Usage

```vue
<script setup lang="ts">
const height = ref(1.75);
const text = ref(formatHeight(1.75));

function stepHeight(delta: number) {
  height.value = Math.round((height.value + delta) * 100) / 100;
  text.value = formatHeight(height.value);
}

watch(text, (value) => {
  const parsed = parseHeight(value);

  if (parsed !== null) {
    height.value = parsed;
  }
});
</script>

<template>
  <StepperField
    v-model="text"
    label="Height"
    role="spinbutton"
    inputmode="decimal"
    :aria-valuenow="height"
    @increment="stepHeight(0.01)"
    @decrement="stepHeight(-0.01)"
    @blur="text = formatHeight(height)"
  />
</template>
```

`formatHeight` turns the number into the text the field shows (`1,75`), and `parseHeight` reads the text back, returning `null` while it is not a number yet (`1,`). The typed text updates the number, so a step starts from it, and blur formats it again. A bound `onIncrement` / `onDecrement` that returns `false` stops the repeat while a button is held.

### Control variants

```vue
<StepperField label="Stacked" />

<StepperField label="Split" control-variant="split" />

<StepperField label="Inline" control-variant="inline" />
```

### customProps

```vue
<StepperField
  label="Height"
  :custom-props="{
    increment: { title: 'Add 1 cm' },
    decrement: { title: 'Remove 1 cm' },
  }"
/>
```

## Props

### StepperField-specific

| Prop             | Type                               | Default     | Description                                                                                            |
| ---------------- | ---------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------ |
| `classes`        | `StepperFieldClasses`              | —           | The classes to apply to the stepper field.                                                             |
| `controlVariant` | `"inline" \| "split" \| "stacked"` | `"stacked"` | Layout of increment and decrement controls. `split` uses minus/plus icons and occupies the start slot. |
| `customProps`    | `StepperFieldCustomProps`          | —           | Extra props for FormField parts and the `increment` / `decrement` buttons and icons.                   |

### Events

| Prop                         | Type                    | Default | Description                                                                                       |
| ---------------------------- | ----------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `onDecrement` (`@decrement`) | `() => void \| boolean` | —       | Called on the decrement button (and each repeat while held) and on `ArrowDown`. `false` stops it. |
| `onIncrement` (`@increment`) | `() => void \| boolean` | —       | Called on the increment button (and each repeat while held) and on `ArrowUp`. `false` stops it.   |

The arrow keys call them unless the input is `type="number"`, which steps on them by itself, or your `@keydown` calls `preventDefault()`. Disabled and read-only fields do not step.

### v-model

| Prop         | Type                       | Default | Description     |
| ------------ | -------------------------- | ------- | --------------- |
| `modelValue` | `string \| number \| null` | —       | The input text. |

Other native input attributes (`inputmode`, `role`, `aria-*`, …) go to the input. The field does not set `role="spinbutton"`: pass it with `aria-valuenow` / `aria-valuetext` when the text holds a number.

### Inherited from FormField

See [FormField](./FormField.md).

## Related components

NumberField, TextField, FormField
