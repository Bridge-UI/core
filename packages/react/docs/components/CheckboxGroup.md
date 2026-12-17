# CheckboxGroup

Groups existing `Checkbox` controls under one legend and manages their selected values.

## Import

```ts
import { CheckboxGroup } from "@bridge-ui/react/Components/CheckboxGroup";
import { Checkbox } from "@bridge-ui/react/Components/Checkbox";
```

## Usage

```tsx
<CheckboxGroup
  value={channels}
  onChange={setChannels}
  label="Notifications"
  description="Choose the updates you want to receive."
>
  <div className="flex flex-col gap-2">
    <Checkbox value="email" endLabel="Email" />
    <Checkbox value="sms" endLabel="Text message" />
    <Checkbox value="push" endLabel="Push notification" />
  </div>
</CheckboxGroup>
```

`CheckboxGroup` renders a fieldset. `label` renders its legend, and `description` and `errorMessage` render below the options, already associated with the group and its options. The options have no spacing of their own: lay them out with your own wrapper, such as a `div` with `flex flex-col gap-2`, so the spacing of the legend and the messages stays the same. Children inherit group-level visual and form state, and an individual `variant` overrides the group.

A visible `label` is recommended for the group name; `aria-label`, `aria-labelledby` or your own `legend` can be used instead. Use one of them, not two. Card surfaces activate their controls when clicked.

Selected values without a rendered option, such as the ones hidden by a filter, are kept after the rendered ones and count toward `max`. Remove them from `value` when an option no longer exists.

A group `error` applies the invalid state to every option and keeps their descriptions, unless an option shows its own `errorMessage`.

The error message shows only while `error` is set, in place of the description, and does not reserve a row. Inside a group, an option reserves its own error row only when it has an `errorMessage`, even if the provider sets `hideErrorMessage` to `false`. Set `hideErrorMessage` on an option to override this.

## Select all

To add a "select all" option, render a controlled checkbox without a `value` and manage the selection yourself:

```tsx
import { useState } from "react";
import { Checkbox } from "@bridge-ui/react/Components/Checkbox";
import { CheckboxGroup } from "@bridge-ui/react/Components/CheckboxGroup";

function Channels() {
  const values = ["email", "sms"];

  const [selected, setSelected] = useState<(string | number)[]>(["email"]);

  const allSelected = values.every((value) => {
    return selected.includes(value);
  });

  return (
    <CheckboxGroup label="Channels" value={selected} onChange={setSelected}>
      <div className="flex flex-col gap-2">
        <Checkbox
          endLabel="Select all"
          checked={allSelected}
          indeterminate={selected.length > 0 && !allSelected}
          onChange={(event) => setSelected(event.target.checked ? values : [])}
        />
        <Checkbox value="email" endLabel="Email" />
        <Checkbox value="sms" endLabel="SMS" />
      </div>
    </CheckboxGroup>
  );
}
```

The checkbox without a `value` inherits styling and state but is not included in the selected values. When options are disabled or dynamic, account for them and selection limits in the selection logic.

## Props

| Prop           | Type                   | Default     | Description                                                             |
| -------------- | ---------------------- | ----------- | ----------------------------------------------------------------------- |
| `color`        | `CheckboxColor`        | `"primary"` | Color inherited by child checkboxes.                                    |
| `description`  | `string`               | —           | Helper text below the options, hidden while the error message is shown. |
| `disabled`     | `boolean`              | `false`     | Disables every child checkbox.                                          |
| `error`        | `boolean`              | `false`     | Applies invalid state to the group and child checkboxes.                |
| `errorMessage` | `string`               | —           | Error message below the options, shown when `error` is set.             |
| `label`        | `string`               | —           | Legend of the group.                                                    |
| `max`          | `number`               | —           | Maximum number of selected children.                                    |
| `name`         | `string`               | generated   | Name shared by child checkbox inputs.                                   |
| `readonly`     | `boolean`              | `false`     | Prevents changing the selected values.                                  |
| `required`     | `boolean`              | `false`     | Shows the required asterisk on the legend.                              |
| `size`         | `CheckboxSize`         | `"md"`      | Size inherited by child checkboxes.                                     |
| `slots`        | `ControlGroupSlots`    | —           | Custom `label`, `description` and `errorMessage` content.               |
| `value`        | `(string \| number)[]` | —           | Selected values, ordered by the rendered children.                      |
| `variant`      | `"default" \| "card"`  | `"default"` | Visual style of each child option.                                      |
| `onChange`     | `(values) => void`     | —           | Called when the selected values change.                                 |

Use `defaultValue` for uncontrolled state. `CheckboxGroup` also accepts fieldset HTML attributes and React `children`.
