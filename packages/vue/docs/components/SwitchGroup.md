# SwitchGroup

Groups existing `Switch` controls into a list of independent settings.

## Import

```ts
import { SwitchGroup } from "@bridge-ui/vue/Components/SwitchGroup";
import { Switch } from "@bridge-ui/vue/Components/Switch";
```

## Usage

```vue
<SwitchGroup label="Notifications" v-model="notifications">
  <div class="flex flex-col gap-2">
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
  </div>
</SwitchGroup>
```

`SwitchGroup` renders a fieldset. `label` renders its legend, and `description` and `errorMessage` render below the options, already associated with the group and its options. The options have no spacing of their own: lay them out with your own wrapper, such as a `div` with `flex flex-col gap-2`, so the spacing of the legend and the messages stays the same. An individual `variant` overrides the group. Child switches share the group's name and form state.

Bind `v-model` on the group: a switch with a `value` does not emit `update:modelValue` inside it. To react to a single option, listen to its native event with `@change`.

A visible `label` is recommended for the group name; `aria-label`, `aria-labelledby` or your own `legend` can be used instead. Use one of them, not two. Card surfaces activate their controls when clicked.

Values without a rendered switch are kept after the rendered ones. Remove them from `modelValue` when a switch no longer exists.

A group `error` applies the invalid state to every switch and keeps their descriptions, unless a switch shows its own `errorMessage`.

The error message shows only while `error` is set, in place of the description, and does not reserve a row. Inside a group, a switch reserves its own error row only when it has an `errorMessage`, even if the provider sets `hideErrorMessage` to `false`. Set `hideErrorMessage` on a switch to override this.

## Props

| Prop                | Type                   | Default     | Description                                                             |
| ------------------- | ---------------------- | ----------- | ----------------------------------------------------------------------- |
| `color`             | `SwitchColor`          | `"primary"` | Color inherited by child switches.                                      |
| `description`       | `string`               | —           | Helper text below the options, hidden while the error message is shown. |
| `disabled`          | `boolean`              | `false`     | Disables every child switch.                                            |
| `error`             | `boolean`              | `false`     | Applies invalid state to the group and child switches.                  |
| `errorMessage`      | `string`               | —           | Error message below the options, shown when `error` is set.             |
| `label`             | `string`               | —           | Legend of the group.                                                    |
| `name`              | `string`               | generated   | Name shared by child switch inputs.                                     |
| `readonly`          | `boolean`              | `false`     | Prevents changing the selected values.                                  |
| `required`          | `boolean`              | `false`     | Shows the required asterisk on the legend.                              |
| `size`              | `SwitchSize`           | `"md"`      | Size inherited by child switches.                                       |
| `modelValue`        | `(string \| number)[]` | —           | Values of enabled switches, bound with `v-model`.                       |
| `variant`           | `"default" \| "card"`  | `"default"` | Visual style of each child option.                                      |
| `update:modelValue` | `(values) => void`     | —           | Emitted when the enabled values change.                                 |

Use `defaultValue` for uncontrolled state. `SwitchGroup` also accepts fieldset HTML attributes and default-slot children.

## Slots

| Slot           | Description                           |
| -------------- | ------------------------------------- |
| `default`      | The options of the group.             |
| `description`  | Custom content for the helper text.   |
| `errorMessage` | Custom content for the error message. |
| `label`        | Custom content for the legend.        |
