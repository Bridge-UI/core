# RadioGroup

Groups existing `Radio` controls under one legend and shares selection, name, and form state.

## Import

```ts
import { RadioGroup } from "@bridge-ui/vue/Components/RadioGroup";
import { Radio } from "@bridge-ui/vue/Components/Radio";
```

## Usage

```vue
<RadioGroup required label="Billing period" v-model="billingPeriod">
  <Radio value="monthly" end-label="Monthly" />
  <Radio value="yearly" end-label="Yearly" />
</RadioGroup>
```

`RadioGroup` renders its default-slot children in the order provided. Use the existing `Radio` props, slots, and custom props to label and describe each option. Native radios share the group's `name`, so browser keyboard navigation and form submission continue to work.

## Props

| Prop                | Type                         | Default      | Description                                                   |
| ------------------- | ---------------------------- | ------------ | ------------------------------------------------------------- |
| `classes`           | `RadioGroupClasses`          | —            | Classes for the fieldset, legend, option list, and messages.  |
| `color`             | `RadioColor`                 | `"primary"`  | Color inherited by child radios.                              |
| `columns`           | `number`                     | —            | Number of columns at the `sm` breakpoint and above.           |
| `customProps`       | `RadioGroupCustomProps`      | —            | Extra props for the fieldset, messages, and child radios.     |
| `description`       | `string`                     | —            | Helper text below the options.                                |
| `disabled`          | `boolean`                    | `false`      | Disables every child radio.                                   |
| `error`             | `boolean`                    | `false`      | Applies invalid state to the group and child radios.          |
| `errorMessage`      | `string`                     | —            | Error message below the options.                              |
| `hideErrorMessage`  | `boolean`                    | `false`      | Hides the reserved error row.                                 |
| `label`             | `string`                     | —            | Group legend.                                                 |
| `name`              | `string`                     | generated    | Name shared by child radio inputs.                            |
| `orientation`       | `"vertical" \| "horizontal"` | `"vertical"` | Stacks options or places them on a wrapping row.              |
| `readonly`          | `boolean`                    | `false`      | Prevents changing the selected value.                         |
| `required`          | `boolean`                    | `false`      | Shows the required indicator and marks child radios required. |
| `size`              | `RadioSize`                  | `"md"`       | Size inherited by child radios.                               |
| `modelValue`        | `string \| number \| null`   | —            | Selected value, bound with `v-model`.                         |
| `variant`           | `"default" \| "card"`        | `"default"`  | Visual style of each child option.                            |
| `update:modelValue` | `(value) => void`            | —            | Emitted when a different value is selected.                   |

Use `defaultValue` for uncontrolled state. `RadioGroup` also accepts fieldset HTML attributes and default-slot children.
