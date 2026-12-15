# CheckboxGroup

Groups existing `Checkbox` controls under one legend and manages their selected values.

## Import

```ts
import { CheckboxGroup } from "@bridge-ui/vue/Components/CheckboxGroup";
import { Checkbox } from "@bridge-ui/vue/Components/Checkbox";
```

## Usage

```vue
<CheckboxGroup
  v-model="channels"
  label="Notifications"
  select-all="Select all"
  description="Choose the updates you want to receive."
>
  <Checkbox value="email" end-label="Email" />
  <Checkbox value="sms" end-label="Text message" />
  <Checkbox value="push" end-label="Push notification" />
</CheckboxGroup>
```

`CheckboxGroup` renders its default-slot children in the order provided. Child checkboxes inherit group-level visual and form state. When `select-all` is set, a separate checkbox toggles enabled child options.

## Props

| Prop                | Type                         | Default      | Description                                                            |
| ------------------- | ---------------------------- | ------------ | ---------------------------------------------------------------------- |
| `classes`           | `CheckboxGroupClasses`       | —            | Classes for the fieldset, legend, option list, and messages.           |
| `color`             | `CheckboxColor`              | `"primary"`  | Color inherited by child checkboxes.                                   |
| `columns`           | `number`                     | —            | Number of columns at the `sm` breakpoint and above.                    |
| `customProps`       | `CheckboxGroupCustomProps`   | —            | Extra props for the fieldset, messages, and child checkboxes.          |
| `description`       | `string`                     | —            | Helper text below the options.                                         |
| `disabled`          | `boolean`                    | `false`      | Disables every child checkbox.                                         |
| `error`             | `boolean`                    | `false`      | Applies invalid state to the group and child checkboxes.               |
| `errorMessage`      | `string`                     | —            | Error message below the options.                                       |
| `hideErrorMessage`  | `boolean`                    | `false`      | Hides the reserved error row.                                          |
| `label`             | `string`                     | —            | Group legend.                                                          |
| `max`               | `number`                     | —            | Maximum number of selected children.                                   |
| `name`              | `string`                     | generated    | Name shared by child checkbox inputs.                                  |
| `orientation`       | `"vertical" \| "horizontal"` | `"vertical"` | Stacks options or places them on a wrapping row.                       |
| `readonly`          | `boolean`                    | `false`      | Prevents changing the selected values.                                 |
| `required`          | `boolean`                    | `false`      | Shows the required indicator and sets `aria-required` on the fieldset. |
| `selectAll`         | `string`                     | —            | Adds a checkbox to select all enabled children.                        |
| `size`              | `CheckboxSize`               | `"md"`       | Size inherited by child checkboxes.                                    |
| `modelValue`        | `(string \| number)[]`       | —            | Selected values, bound with `v-model`.                                 |
| `variant`           | `"default" \| "card"`        | `"default"`  | Visual style of each child option.                                     |
| `update:modelValue` | `(values) => void`           | —            | Emitted when the selected values change.                               |

Use `defaultValue` for uncontrolled state. `CheckboxGroup` also accepts fieldset HTML attributes and default-slot children.
