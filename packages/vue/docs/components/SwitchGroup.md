# SwitchGroup

Groups existing `Switch` controls into a list of independent settings.

## Import

```ts
import { SwitchGroup } from "@bridge-ui/vue/Components/SwitchGroup";
import { Switch } from "@bridge-ui/vue/Components/Switch";
```

## Usage

```vue
<SwitchGroup v-model="notifications">
  <legend>Notifications</legend>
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

`SwitchGroup` renders a fieldset. Supply a legend, messages and layout yourself; associate messages using `aria-describedby`. An individual `variant` overrides the group. Child switches share the group's name and form state.

Bind `v-model` on the group: a switch with a `value` does not emit `update:modelValue` inside it. To react to a single option, listen to its native event with `@change`.

A visible `legend` is recommended for the group name; `aria-label` or `aria-labelledby` can be used instead. Card surfaces activate their controls when clicked.

Values without a rendered switch are kept after the rendered ones. Remove them from `modelValue` when a switch no longer exists.

A group `error` applies the invalid state to every switch and keeps their descriptions, unless a switch shows its own `errorMessage`.

## Props

| Prop                | Type                   | Default     | Description                                            |
| ------------------- | ---------------------- | ----------- | ------------------------------------------------------ |
| `color`             | `SwitchColor`          | `"primary"` | Color inherited by child switches.                     |
| `disabled`          | `boolean`              | `false`     | Disables every child switch.                           |
| `error`             | `boolean`              | `false`     | Applies invalid state to the group and child switches. |
| `name`              | `string`               | generated   | Name shared by child switch inputs.                    |
| `readonly`          | `boolean`              | `false`     | Prevents changing the selected values.                 |
| `size`              | `SwitchSize`           | `"md"`      | Size inherited by child switches.                      |
| `modelValue`        | `(string \| number)[]` | —           | Values of enabled switches, bound with `v-model`.      |
| `variant`           | `"default" \| "card"`  | `"default"` | Visual style of each child option.                     |
| `update:modelValue` | `(values) => void`     | —           | Emitted when the enabled values change.                |

Use `defaultValue` for uncontrolled state. `SwitchGroup` also accepts fieldset HTML attributes and default-slot children.
