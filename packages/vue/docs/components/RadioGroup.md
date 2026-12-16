# RadioGroup

Groups existing `Radio` controls under one legend and shares selection, name, and form state.

## Import

```ts
import { RadioGroup } from "@bridge-ui/vue/Components/RadioGroup";
import { Radio } from "@bridge-ui/vue/Components/Radio";
```

## Usage

```vue
<RadioGroup v-model="billingPeriod">
  <legend>Billing period</legend>
  <Radio value="monthly" end-label="Monthly" />
  <Radio value="yearly" end-label="Yearly" />
</RadioGroup>
```

`RadioGroup` renders a fieldset with the `radiogroup` role. Supply a legend, messages and layout yourself; associate messages using `aria-describedby`. An individual `variant` overrides the group. Native radios share the group's `name`, so browser keyboard navigation and form submission continue to work.

Bind `v-model` on the group: a radio with a `value` does not emit `update:modelValue` inside it. To react to a single option, listen to its native event with `@change`.

A visible `legend` is recommended for the group name; `aria-label` or `aria-labelledby` can be used instead. Card surfaces activate their controls when clicked.

To require a selection in a native form, set `required` on one `Radio`: the browser validates every radio with the same name. Use `:custom-props="{ endLabel: { required: false } }"` on it to hide the label mark.

A group `error` applies the invalid state to every option and keeps their descriptions, unless an option shows its own `errorMessage`.

## Props

| Prop                | Type                       | Default     | Description                                          |
| ------------------- | -------------------------- | ----------- | ---------------------------------------------------- |
| `color`             | `RadioColor`               | `"primary"` | Color inherited by child radios.                     |
| `disabled`          | `boolean`                  | `false`     | Disables every child radio.                          |
| `error`             | `boolean`                  | `false`     | Applies invalid state to the group and child radios. |
| `name`              | `string`                   | generated   | Name shared by child radio inputs.                   |
| `readonly`          | `boolean`                  | `false`     | Prevents changing the selected value.                |
| `size`              | `RadioSize`                | `"md"`      | Size inherited by child radios.                      |
| `modelValue`        | `string \| number \| null` | —           | Selected value, bound with `v-model`.                |
| `variant`           | `"default" \| "card"`      | `"default"` | Visual style of each child option.                   |
| `update:modelValue` | `(value) => void`          | —           | Emitted when a different value is selected.          |

Use `defaultValue` for uncontrolled state. `RadioGroup` also accepts fieldset HTML attributes and default-slot children.
