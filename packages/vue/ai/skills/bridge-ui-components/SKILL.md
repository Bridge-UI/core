---
name: bridge-ui-components
description: >-
  Use Bridge UI Vue components — Button, ButtonGroup, Avatar, Card, Alert, Accordion, ActionFooter, Badge, Icon, Text, Heading,
  Link, List, Table, DataTable, Tabs, Spinner, Skeleton, EmptyState, Sidebar, Progress, QrCode, Stepper, Carousel, Resizable, ChartLine, ChartBar, ChartScatter, ChartPie, ChartFunnel, Pagination, TextField, Select,
  Autocomplete, DateField, DatePicker, DateRangeField, DateRangePicker,
  TimeField, TimePicker, DateTimeField, DateTimePicker, ColorField, ColorPicker,
  classes, customProps, slots. Use when building UI with Bridge components.
---

# Bridge UI (Vue) — components

Do **not** invent APIs. Copy examples from `.ai/docs/components/{Component}.md` (package: `docs/components/{Component}.md`).

In templates, use kebab-case attrs (`start-icon`, `custom-props`, `error-message`).

## Start here

| Need                                                                   | Doc                                                                                                                    |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Actions                                                                | `.ai/docs/components/Button.md`, `ButtonGroup.md`                                                                      |
| Surfaces / modal body                                                  | `.ai/docs/components/Card.md`                                                                                          |
| Avatar                                                                 | `.ai/docs/components/Avatar.md`                                                                                        |
| Badge                                                                  | `.ai/docs/components/Badge.md`                                                                                         |
| Alert                                                                  | `.ai/docs/components/Alert.md`                                                                                         |
| Accordion                                                              | `.ai/docs/components/Accordion.md`                                                                                     |
| Action footer                                                          | `.ai/docs/components/ActionFooter.md`                                                                                  |
| Stepper                                                                | `.ai/docs/components/Stepper.md`                                                                                       |
| Carousel                                                               | `.ai/docs/components/Carousel.md`                                                                                      |
| Resizable panels                                                       | `.ai/docs/components/Resizable.md`                                                                                     |
| Charts (line, area, sparkline, bar, scatter, pie, donut, rose, funnel) | `.ai/docs/components/Chart.md`, then `ChartLine.md`, `ChartBar.md`, `ChartScatter.md`, `ChartPie.md`, `ChartFunnel.md` |
| Text / headings (tone, color, size)                                    | `.ai/docs/components/Text.md`, `Heading.md`                                                                            |
| Icon                                                                   | `.ai/docs/components/Icon.md`                                                                                          |
| Lists                                                                  | `.ai/docs/components/List.md`                                                                                          |
| Table                                                                  | `.ai/docs/components/Table.md`                                                                                         |
| DataTable                                                              | `.ai/docs/components/DataTable.md`                                                                                     |
| Tabs                                                                   | `.ai/docs/components/Tabs.md`                                                                                          |
| Text input                                                             | `.ai/docs/components/TextField.md`                                                                                     |
| Select / autocomplete                                                  | `.ai/docs/components/Select.md`, `Autocomplete.md`                                                                     |
| Sidebar / app shell                                                    | `.ai/docs/components/Sidebar.md`                                                                                       |
| Date                                                                   | `.ai/docs/components/DateField.md`, `DatePicker.md`                                                                    |
| Date range                                                             | `.ai/docs/components/DateRangeField.md`, `DateRangePicker.md`                                                          |
| Time                                                                   | `.ai/docs/components/TimeField.md`, `TimePicker.md`                                                                    |
| Time range                                                             | `.ai/docs/components/TimeRangeField.md`, `TimeRangePicker.md`                                                          |
| Date-time                                                              | `.ai/docs/components/DateTimeField.md`, `DateTimePicker.md`                                                            |
| Date-time range                                                        | `.ai/docs/components/DateTimeRangeField.md`, `DateTimeRangePicker.md`                                                  |
| Color                                                                  | `.ai/docs/components/ColorField.md`, `ColorPicker.md`                                                                  |
| Spinner / skeleton / progress                                          | `.ai/docs/components/Spinner.md`, `Skeleton.md`, `Progress.md`                                                         |
| Empty / no data                                                        | `.ai/docs/components/EmptyState.md`                                                                                    |
| QR code (payment, 2FA, links)                                          | `.ai/docs/components/QrCode.md`                                                                                        |
| Scroll fade / scrollbar                                                | `.ai/docs/ScrollUtilities.md`                                                                                          |
| Index                                                                  | `.ai/docs/README.md`                                                                                                   |

## Hard rules

1. Import from `@bridge-ui/vue/Components/{Name}`.
2. Prefer Bridge tokens (`color`, `size`, `variant`, `density`) when they exist. For text, use `Text` / `Heading` (`variant="muted"` for secondary text) instead of `text-dark-* dark:text-dark-*` pairs.
3. `:classes` / `:custom-props` / named slots follow each component doc.
4. Root HTML attributes stay on the component; use `custom-props` for **inner** parts.
5. Modal/Drawer content uses **`Card`** — there is no `ModalCard` export.
6. Do not compare Bridge to other UI libraries in generated docs or comments.
7. Prefer `*Field` / `*Picker` for date and time. Use `Calendar` / `CalendarRange` / `TimePanel` only for custom composition — see index.
8. DataTable bulk actions and exports go in `:actions` (the context carries `selection`, `filters`, `columnRanges`, `search`, `sorting`); keep `#toolbar-actions` for buttons that stay visible. With server paging, bind `v-model:results-selection` and send it with the request when it is not `null`.
