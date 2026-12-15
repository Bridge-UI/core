# RadioGroup

Groups existing `Radio` controls under one legend and shares selection, name, and form state.

## Import

```ts
import { RadioGroup } from "@bridge-ui/react/Components/RadioGroup";
import { Radio } from "@bridge-ui/react/Components/Radio";
```

## Usage

```tsx
<RadioGroup required value={billingPeriod} onChange={setBillingPeriod}>
  <legend>Billing period</legend>
  <Radio value="monthly" endLabel="Monthly" />
  <Radio value="yearly" endLabel="Yearly" />
</RadioGroup>
```

`RadioGroup` renders a fieldset. Supply a legend, messages and layout yourself; associate messages using `aria-describedby`. An individual `variant` overrides the group. Native radios share the group's `name`, so browser keyboard navigation and form submission continue to work.

A visible `legend` is recommended for the group name; `aria-label` or `aria-labelledby` can be used instead. Card surfaces activate their controls when clicked.

## Props

| Prop       | Type                       | Default     | Description                                          |
| ---------- | -------------------------- | ----------- | ---------------------------------------------------- |
| `color`    | `RadioColor`               | `"primary"` | Color inherited by child radios.                     |
| `disabled` | `boolean`                  | `false`     | Disables every child radio.                          |
| `error`    | `boolean`                  | `false`     | Applies invalid state to the group and child radios. |
| `name`     | `string`                   | generated   | Name shared by child radio inputs.                   |
| `readonly` | `boolean`                  | `false`     | Prevents changing the selected value.                |
| `required` | `boolean`                  | `false`     | Marks child radios required.                         |
| `size`     | `RadioSize`                | `"md"`      | Size inherited by child radios.                      |
| `value`    | `string \| number \| null` | —           | Selected value.                                      |
| `variant`  | `"default" \| "card"`      | `"default"` | Visual style of each child option.                   |
| `onChange` | `(value) => void`          | —           | Called when a different value is selected.           |

Use `defaultValue` for uncontrolled state. `RadioGroup` also accepts fieldset HTML attributes and React `children`.
