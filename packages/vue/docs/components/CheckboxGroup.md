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
  description="Choose the updates you want to receive."
>
  <div class="flex flex-col gap-2">
    <Checkbox value="email" end-label="Email" />
    <Checkbox value="sms" end-label="Text message" />
    <Checkbox value="push" end-label="Push notification" />
  </div>
</CheckboxGroup>
```

`CheckboxGroup` renders a fieldset. `label` renders its legend, and `description` and `errorMessage` render below the options, already associated with the group and its options. The options have no spacing of their own: lay them out with your own wrapper, such as a `div` with `flex flex-col gap-2`, so the spacing of the legend and the messages stays the same. Children inherit group-level visual and form state, and an individual `variant` overrides the group.

Bind `v-model` on the group: a checkbox with a `value` does not emit `update:modelValue` inside it. To react to a single option, listen to its native event with `@change`.

A visible `label` is recommended for the group name; `aria-label`, `aria-labelledby` or your own `legend` can be used instead. Use one of them, not two. Card surfaces activate their controls when clicked.

Selected values without a rendered option, such as the ones hidden by a filter, are kept after the rendered ones and count toward `max`. Remove them from `modelValue` when an option no longer exists.

A group `error` applies the invalid state to every option and keeps their descriptions, unless an option shows its own `errorMessage`.

The error message shows only while `error` is set, in place of the description, and does not reserve a row. Inside a group, an option reserves its own error row only when it has an `errorMessage`, even if the provider sets `hideErrorMessage` to `false`. Set `hideErrorMessage` on an option to override this.

## Select all

To add a "select all" option, render a controlled checkbox without a `value` and manage the selection yourself:

```vue
<script setup lang="ts">
import { computed, ref } from "vue";
import { Checkbox } from "@bridge-ui/vue/Components/Checkbox";
import { CheckboxGroup } from "@bridge-ui/vue/Components/CheckboxGroup";

const values = ["email", "sms"];

const selected = ref<(string | number)[]>(["email"]);

const allSelected = computed(() =>
  values.every((value) => selected.value.includes(value)),
);
</script>

<template>
  <CheckboxGroup label="Channels" v-model="selected">
    <div class="flex flex-col gap-2">
      <Checkbox
        end-label="Select all"
        :model-value="allSelected"
        :indeterminate="selected.length > 0 && !allSelected"
        @update:model-value="selected = $event ? [...values] : []"
      />
      <Checkbox value="email" end-label="Email" />
      <Checkbox value="sms" end-label="SMS" />
    </div>
  </CheckboxGroup>
</template>
```

The checkbox without a `value` inherits styling and state but is not included in the selected values. When options are disabled or dynamic, account for them and selection limits in the selection logic.

## Props

| Prop                | Type                   | Default     | Description                                                             |
| ------------------- | ---------------------- | ----------- | ----------------------------------------------------------------------- |
| `color`             | `CheckboxColor`        | `"primary"` | Color inherited by child checkboxes.                                    |
| `description`       | `string`               | —           | Helper text below the options, hidden while the error message is shown. |
| `disabled`          | `boolean`              | `false`     | Disables every child checkbox.                                          |
| `error`             | `boolean`              | `false`     | Applies invalid state to the group and child checkboxes.                |
| `errorMessage`      | `string`               | —           | Error message below the options, shown when `error` is set.             |
| `label`             | `string`               | —           | Legend of the group.                                                    |
| `max`               | `number`               | —           | Maximum number of selected children.                                    |
| `name`              | `string`               | generated   | Name shared by child checkbox inputs.                                   |
| `readonly`          | `boolean`              | `false`     | Prevents changing the selected values.                                  |
| `required`          | `boolean`              | `false`     | Shows the required asterisk on the legend.                              |
| `size`              | `CheckboxSize`         | `"md"`      | Size inherited by child checkboxes.                                     |
| `modelValue`        | `(string \| number)[]` | —           | Selected values, bound with `v-model`.                                  |
| `variant`           | `"default" \| "card"`  | `"default"` | Visual style of each child option.                                      |
| `update:modelValue` | `(values) => void`     | —           | Emitted when the selected values change.                                |

Use `defaultValue` for uncontrolled state. `CheckboxGroup` also accepts fieldset HTML attributes and default-slot children.

## Slots

| Slot           | Description                           |
| -------------- | ------------------------------------- |
| `default`      | The options of the group.             |
| `description`  | Custom content for the helper text.   |
| `errorMessage` | Custom content for the error message. |
| `label`        | Custom content for the legend.        |
