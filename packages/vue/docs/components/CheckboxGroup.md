# CheckboxGroup

Groups existing `Checkbox` controls under one legend and manages their selected values.

## Import

```ts
import { CheckboxGroup } from "@bridge-ui/vue/Components/CheckboxGroup";
import { Checkbox } from "@bridge-ui/vue/Components/Checkbox";
```

## Usage

```vue
<CheckboxGroup v-model="channels" aria-describedby="channels-description">
  <legend>Notifications</legend>
  <p id="channels-description">Choose the updates you want to receive.</p>
  <Checkbox value="email" end-label="Email" />
  <Checkbox value="sms" end-label="Text message" />
  <Checkbox value="push" end-label="Push notification" />
</CheckboxGroup>
```

`CheckboxGroup` renders a fieldset. Supply a legend, messages and layout yourself; associate messages using `aria-describedby`. Children inherit group-level visual and form state, and an individual `variant` overrides the group.

Bind `v-model` on the group: a checkbox with a `value` does not emit `update:modelValue` inside it. To react to a single option, listen to its native event with `@change`.

A visible `legend` is recommended for the group name; `aria-label` or `aria-labelledby` can be used instead. Card surfaces activate their controls when clicked.

Selected values without a rendered option, such as the ones hidden by a filter, are kept after the rendered ones and count toward `max`. Remove them from `modelValue` when an option no longer exists.

A group `error` applies the invalid state to every option and keeps their descriptions, unless an option shows its own `errorMessage`.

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
  <CheckboxGroup v-model="selected">
    <legend>Channels</legend>
    <Checkbox
      end-label="Select all"
      :model-value="allSelected"
      :indeterminate="selected.length > 0 && !allSelected"
      @update:model-value="selected = $event ? [...values] : []"
    />
    <Checkbox value="email" end-label="Email" />
    <Checkbox value="sms" end-label="SMS" />
  </CheckboxGroup>
</template>
```

The checkbox without a `value` inherits styling and state but is not included in the selected values. When options are disabled or dynamic, account for them and selection limits in the selection logic.

## Props

| Prop                | Type                   | Default     | Description                                              |
| ------------------- | ---------------------- | ----------- | -------------------------------------------------------- |
| `color`             | `CheckboxColor`        | `"primary"` | Color inherited by child checkboxes.                     |
| `disabled`          | `boolean`              | `false`     | Disables every child checkbox.                           |
| `error`             | `boolean`              | `false`     | Applies invalid state to the group and child checkboxes. |
| `max`               | `number`               | —           | Maximum number of selected children.                     |
| `name`              | `string`               | generated   | Name shared by child checkbox inputs.                    |
| `readonly`          | `boolean`              | `false`     | Prevents changing the selected values.                   |
| `size`              | `CheckboxSize`         | `"md"`      | Size inherited by child checkboxes.                      |
| `modelValue`        | `(string \| number)[]` | —           | Selected values, bound with `v-model`.                   |
| `variant`           | `"default" \| "card"`  | `"default"` | Visual style of each child option.                       |
| `update:modelValue` | `(values) => void`     | —           | Emitted when the selected values change.                 |

Use `defaultValue` for uncontrolled state. `CheckboxGroup` also accepts fieldset HTML attributes and default-slot children.
