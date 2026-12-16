---
name: bridge-ui-forms
description: >-
  Build forms with Bridge UI Vue — TextField, Textarea, PasswordField,
  NumberField, StepperField, OtpField, Select, Autocomplete, Slider, Checkbox,
  CheckboxGroup, Radio, RadioGroup, Rating, Switch, SwitchGroup, DateField, DatePicker, DateRangeField, DateRangePicker, TimeField,
  TimePicker, TimeRangeField, TimeRangePicker, DateTimeField, DateTimePicker,
  DateTimeRangeField, DateTimeRangePicker, ColorField, ColorPicker, FormField,
  FormControl, BaseField.
  Use when wiring inputs, date/time pickers, validation chrome, or select.
---

# Bridge UI (Vue) — forms

Do **not** invent APIs. Copy examples from `.ai/docs/components/{Component}.md`.

## Binding

Controlled fields: **`v-model` / `modelValue`**. Never React `value`/`onChange`.

## Start here

| Need                      | Doc                                                                       |
| ------------------------- | ------------------------------------------------------------------------- |
| Text input                | `.ai/docs/components/TextField.md`                                        |
| Password                  | `.ai/docs/components/PasswordField.md`                                    |
| Number / OTP / textarea   | `.ai/docs/components/NumberField.md`, `OtpField.md`, `Textarea.md`        |
| Stepper with custom text  | `.ai/docs/components/StepperField.md`                                     |
| Slider / rating           | `.ai/docs/components/Slider.md`, `Rating.md`                              |
| Select                    | `.ai/docs/components/Select.md`                                           |
| Autocomplete              | `.ai/docs/components/Autocomplete.md`                                     |
| Checkbox / radio / switch | `.ai/docs/components/Checkbox.md`, `Radio.md`, `Switch.md`                |
| Group of toggles          | `.ai/docs/components/CheckboxGroup.md`, `RadioGroup.md`, `SwitchGroup.md` |
| Date                      | `.ai/docs/components/DateField.md`, `DatePicker.md`                       |
| Date range                | `.ai/docs/components/DateRangeField.md`, `DateRangePicker.md`             |
| Time                      | `.ai/docs/components/TimeField.md`, `TimePicker.md`                       |
| Time range                | `.ai/docs/components/TimeRangeField.md`, `TimeRangePicker.md`             |
| Date-time                 | `.ai/docs/components/DateTimeField.md`, `DateTimePicker.md`               |
| Date-time range           | `.ai/docs/components/DateTimeRangeField.md`, `DateTimeRangePicker.md`     |
| Color                     | `.ai/docs/components/ColorField.md`, `ColorPicker.md`                     |
| Input chrome              | `.ai/docs/components/FormField.md`                                        |
| Toggle row chrome         | `.ai/docs/components/FormControl.md`                                      |
| Custom control chrome     | `.ai/docs/components/BaseField.md`                                        |

## Hard rules

1. Map validation to `error`, `error-message`, `description`, `disabled`, `readOnly`.
2. Native input attrs often go through `:custom-props` → `input` — see TextField docs.
3. Use only documented option shapes for Select/Autocomplete.
4. Prefer public fields/controls in apps. `FormField`, `FormControl`, and `BaseField` are exported building blocks for advanced composition. Theme shared chrome via `components.FormField` / `FormControl` / `BaseField` (a public entry such as `components.TextField` still overrides `defaultProps`). Chrome tokens live on those shared keys. Dropdown tokens live on `components.Listbox` (`defaultProps.matchWidth` matches the field). Time overlay chrome: `components.TimePanel` (`TimePicker` / `TimeRangePicker` override). Shared form density: `global.formDefaults: { size, rounded }` (Radio/Switch/BaseField/FormControl/Rating ignore `rounded`).
