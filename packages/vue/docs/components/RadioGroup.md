# RadioGroup

Groups existing `Radio` controls under one legend and shares selection, name, and form state.

## Import

```ts
import { RadioGroup } from "@bridge-ui/vue/Components/RadioGroup";
import { Radio } from "@bridge-ui/vue/Components/Radio";
```

## Usage

```vue
<RadioGroup
  required
  :error="!!error"
  label="Billing period"
  :error-message="error"
  v-model="billingPeriod"
>
  <div class="flex flex-col gap-2">
    <Radio value="monthly" end-label="Monthly" />
    <Radio value="yearly" end-label="Yearly" />
  </div>
</RadioGroup>
```

`RadioGroup` renders a fieldset with the `radiogroup` role. `label` renders its legend, and `description` and `errorMessage` render below the options, already associated with the group and its options. The options have no spacing of their own: lay them out with your own wrapper, such as a `div` with `flex flex-col gap-2`, so the spacing of the legend and the messages stays the same. An individual `variant` overrides the group. Native radios share the group's `name`, so browser keyboard navigation and form submission continue to work.

Bind `v-model` on the group: a radio with a `value` does not emit `update:modelValue` inside it. To react to a single option, listen to its native event with `@change`.

A visible `label` is recommended for the group name; `aria-label`, `aria-labelledby` or your own `legend` can be used instead. Use one of them, not two. Card surfaces activate their controls when clicked.

`required` on the group adds the asterisk and `aria-required`, without native validation. To require a selection in a native form, set `required` on one `Radio`: the browser validates every radio with the same name. Use `:custom-props="{ endLabel: { required: false } }"` on it to hide the label mark.

A group `error` applies the invalid state to every option and keeps their descriptions, unless an option shows its own `errorMessage`.

The error message shows only while `error` is set, in place of the description, and does not reserve a row. Inside a group, an option reserves its own error row only when it has an `errorMessage`, even if the provider sets `hideErrorMessage` to `false`. Set `hideErrorMessage` on an option to override this.

## Options in a row

To place a group next to a text field, lay out the options in a row with the height of the field (`min-h-9` for `md`, `min-h-8` for `sm`), and set `w-auto` on each option:

```vue
<RadioGroup label="Type" v-model="type">
  <div class="flex min-h-9 flex-wrap items-center gap-x-5 gap-y-2">
    <Radio value="order" class="w-auto" end-label="Order" />
    <Radio class="w-auto" value="shipping" end-label="Shipping" />
  </div>
</RadioGroup>
```

## Props

| Prop                | Type                       | Default     | Description                                                             |
| ------------------- | -------------------------- | ----------- | ----------------------------------------------------------------------- |
| `color`             | `RadioColor`               | `"primary"` | Color inherited by child radios.                                        |
| `description`       | `string`                   | —           | Helper text below the options, hidden while the error message is shown. |
| `disabled`          | `boolean`                  | `false`     | Disables every child radio.                                             |
| `error`             | `boolean`                  | `false`     | Applies invalid state to the group and child radios.                    |
| `errorMessage`      | `string`                   | —           | Error message below the options, shown when `error` is set.             |
| `label`             | `string`                   | —           | Legend of the group.                                                    |
| `name`              | `string`                   | generated   | Name shared by child radio inputs.                                      |
| `readonly`          | `boolean`                  | `false`     | Prevents changing the selected value.                                   |
| `required`          | `boolean`                  | `false`     | Shows the required asterisk on the legend and sets `aria-required`.     |
| `size`              | `RadioSize`                | `"md"`      | Size inherited by child radios.                                         |
| `modelValue`        | `string \| number \| null` | —           | Selected value, bound with `v-model`.                                   |
| `variant`           | `"default" \| "card"`      | `"default"` | Visual style of each child option.                                      |
| `update:modelValue` | `(value) => void`          | —           | Emitted when a different value is selected.                             |

Use `defaultValue` for uncontrolled state. `RadioGroup` also accepts fieldset HTML attributes and default-slot children.

## Slots

| Slot           | Description                           |
| -------------- | ------------------------------------- |
| `default`      | The options of the group.             |
| `description`  | Custom content for the helper text.   |
| `errorMessage` | Custom content for the error message. |
| `label`        | Custom content for the legend.        |
