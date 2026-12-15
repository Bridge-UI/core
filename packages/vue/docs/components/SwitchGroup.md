# SwitchGroup

Groups existing `Switch` controls into a list of independent settings.

## Import

```ts
import { SwitchGroup } from "@bridge-ui/vue/Components/SwitchGroup";
import { Switch } from "@bridge-ui/vue/Components/Switch";
```

## Usage

```vue
<SwitchGroup v-model="notifications" label="Notifications">
  <Switch
    value="orders"
    end-label="Orders"
    description="Updates about new orders."
  />
  <Switch
    value="stock"
    end-label="Low stock"
    description="Updates when an item is running low."
  />
</SwitchGroup>
```

`SwitchGroup` renders its default-slot children in the order provided. Child switches share the group's name and form state, while each setting remains independently toggleable.

## Props

| Prop                | Type                         | Default      | Description                                                            |
| ------------------- | ---------------------------- | ------------ | ---------------------------------------------------------------------- |
| `classes`           | `SwitchGroupClasses`         | —            | Classes for the fieldset, legend, option list, and messages.           |
| `color`             | `SwitchColor`                | `"primary"`  | Color inherited by child switches.                                     |
| `columns`           | `number`                     | —            | Number of columns at the `sm` breakpoint and above.                    |
| `customProps`       | `SwitchGroupCustomProps`     | —            | Extra props for the fieldset, messages, and child switches.            |
| `description`       | `string`                     | —            | Helper text below the options.                                         |
| `disabled`          | `boolean`                    | `false`      | Disables every child switch.                                           |
| `error`             | `boolean`                    | `false`      | Applies invalid state to the group and child switches.                 |
| `errorMessage`      | `string`                     | —            | Error message below the options.                                       |
| `hideErrorMessage`  | `boolean`                    | `false`      | Hides the reserved error row.                                          |
| `label`             | `string`                     | —            | Group legend.                                                          |
| `name`              | `string`                     | generated    | Name shared by child switch inputs.                                    |
| `orientation`       | `"vertical" \| "horizontal"` | `"vertical"` | Stacks options or places them on a wrapping row.                       |
| `readonly`          | `boolean`                    | `false`      | Prevents changing the selected values.                                 |
| `required`          | `boolean`                    | `false`      | Shows the required indicator and sets `aria-required` on the fieldset. |
| `size`              | `SwitchSize`                 | `"md"`       | Size inherited by child switches.                                      |
| `modelValue`        | `(string \| number)[]`       | —            | Values of enabled switches, bound with `v-model`.                      |
| `variant`           | `"default" \| "card"`        | `"default"`  | Visual style of each child option.                                     |
| `update:modelValue` | `(values) => void`           | —            | Emitted when the enabled values change.                                |

Use `defaultValue` for uncontrolled state. `SwitchGroup` also accepts fieldset HTML attributes and default-slot children.
