# DataTable

Opinionated data grid: columns, rows, sorting, selection, empty/loading, and pagination wiring. DataTable composes `Table` (`<table>` / `thead` / `tbody`) for layout, sticky header, and column alignment. `size`, `variant`, `full`, `striped`, `hoverable`, and `rounded` are forwarded to `Table`. Chrome tokens (`size`, `variant`, `rounded`, column `align`) live on `Table`. Apps own the fetch; Bridge owns interaction and chrome.

## Import

```ts
import { DataTable } from "@bridge-ui/vue/Components/DataTable";
```

## Examples

### Usage

```vue
<DataTable
  :rows="users"
  v-model:sorting="sorting"
  :get-row-id="(row) => row.id"
  :columns="[
    { id: 'name', header: 'Name', cell: (row) => row.name },
    { id: 'role', header: 'Role', cell: (row) => row.role, sortable: true },
  ]"
/>
```

### Variants

DataTable chrome (`plain` / `ghost` / `bordered`). The built-in footer pager is first / previous / next / last and does not follow table variant:

```vue
<DataTable :rows="users" variant="plain" :columns="columns" />
<DataTable :rows="users" variant="ghost" :columns="columns" />
<DataTable :rows="users" variant="bordered" :columns="columns" />
```

`striped` is independent of variant:

```vue
<DataTable striped :rows="users" :columns="columns" />
```

`:full="false"` sizes columns to content instead of stretching the table. The bordered wrapper, per-page select, and pagination follow that width. Default `full` stretches the table to the wrapper width. It has no effect with `virtual` or `resizable`, which use a fixed layout:

```vue
<DataTable :full="false" :rows="users" :columns="columns" />
```

`sticky-header` pins header cells to the page. `"boxed"` pins them inside the wrapper — set a max height on `classes.wrapper` or `classes.root`:

```vue
<DataTable sticky-header :rows="users" :columns="columns" />
<DataTable
  :rows="users"
  :columns="columns"
  sticky-header="boxed"
  :classes="{ wrapper: 'max-h-96' }"
/>
```

### Long tables

Set `virtual` when the table has thousands of rows. Only the rows near the visible area are rendered. Sorting, filters, search, selection and the `expanded` slot work over the whole table:

```vue
<DataTable
  virtual
  :rows="users"
  :columns="columns"
  :get-row-id="(row) => row.id"
  :classes="{ wrapper: 'max-h-96' }"
/>
```

The rows scroll inside the wrapper, which is 32rem tall at most: change it with a max height on `classes.wrapper` or `classes.root`. Because of that, `stickyHeader` works as `"boxed"`, and `classes.root` goes to the wrapper.

The columns share a fixed layout, or their width would change while scrolling: set `width` on the ones that should not have an equal share. Columns without a `width` can shrink to 120px before the table scrolls sideways, and plain text that does not fit is cut: set a `width` that fits the longest text, or `ellipsis` to show the full text in a tooltip. The table always fills the wrapper, so `:full="false"` has no effect.

The row with the focus stays rendered after it scrolls away.

With `page` + `perPage`, `virtual` applies to the rows of the page. Set `components.DataTable.defaultProps.virtual` on `createBridgeUI` to apply it to every DataTable.

### Selection + pagination

The chrome footer stacks its controls in a narrow table and puts them on one row from the footer width up: 32rem with two controls, 42rem with all three. Footer width is read with a CSS container query, so the server render matches the client. A control that still does not fit wraps to the next row, aligned to the end. `classes.footerBar` and `customProps.footerBar` target the footer container; `classes.pagination` targets the row of controls.

The chrome footer shows a selection summary when `selection` is bound, a per-page Select when `per-page` is set (`per-page-options`, default 10 / 25 / 50 / 100), and a first / previous / next / last pager when `page` is set with `page-count` or `total-count` (server fetch stays in the app). `page` + `per-page` without those totals slices `rows` locally. `#selected`, `#pagination`, and `#perPage` replace each control:

```vue
<DataTable
  :rows="users"
  :columns="columns"
  v-model:page="page"
  :page-count="pageCount"
  v-model:selection="selected"
  :get-row-id="(row) => row.id"
/>
```

Client paging slices `rows`. Server paging with a total uses `total-count` instead of `page-count`:

```vue
<DataTable
  :rows="users"
  :columns="columns"
  v-model:page="page"
  v-model:per-page="perPage"
/>

<DataTable
  :rows="pageRows"
  :columns="columns"
  v-model:page="page"
  :total-count="total"
  v-model:per-page="perPage"
/>
```

Slot replaces the built-in footer controls (`#selected` / `#pagination` / `#perPage`; slot props match the built-ins):

```vue
<DataTable :rows="users" :columns="columns" :get-row-id="(row) => row.id">
  <template #pagination>
    <Pagination
      mode="simple"
      :has-next="Boolean(nextCursor)"
      v-on:next="fetchPage(nextCursor)"
      :has-previous="Boolean(prevCursor)"
      v-on:previous="fetchPage(prevCursor)"
    />
  </template>

  <template #per-page="{ perPage, options, onPerPageChange }">
    <select
      :value="perPage"
      aria-label="Rows per page"
      v-on:change="onPerPageChange(Number($event.target.value))"
    >
      <option v-for="value in options" :key="value" :value="value">
        {{ value }}
      </option>
    </select>
  </template>
</DataTable>
```

When `page` and `page-count` (or `total-count`) are set, DataTable does not sort or filter `rows` locally — bind `sorting` / `filters` / `page` / `per-page` and fetch the current page in the app:

```vue
<DataTable
  :rows="pageRows"
  :columns="columns"
  v-model:page="page"
  :page-count="pageCount"
  v-model:filters="filters"
  v-model:sorting="sorting"
/>
```

### Cursor pagination

For APIs that return `next_cursor` / `prev_cursor` instead of a page total, bind `v-model:cursor` (or pass `next-cursor` / `prev-cursor`). DataTable then does not sort, filter, or slice `rows` locally, and the footer shows a previous / next `Pagination` instead of the "Page X of Y" label. The per-page Select stays. A `null` cursor disables its control:

```vue
<DataTable
  :rows="audits"
  :columns="columns"
  v-model:cursor="cursor"
  v-model:sorting="sorting"
  v-model:filters="filters"
  v-model:per-page="perPage"
  :next-cursor="pagination.next_cursor"
  :prev-cursor="pagination.prev_cursor"
/>
```

DataTable never resets the cursor. Set it back to `null` in the app when sorting, filters, or per-page change. `#pagination` also receives `cursor`, `nextCursor`, `prevCursor`, `hasNext`, `hasPrevious`, `onNext`, and `onPrevious`. `customProps.cursorPagination` forwards extra props to the built-in cursor pager. Do not combine cursor props with `page` + `page-count` / `total-count`: cursor paging wins and a warning is logged in development.

### Empty, loading, and footer

Empty rows render `EmptyState` at the table `size`, with the semantic `inbox` icon and the i18n title `"No data"`. `#empty` replaces it. `loading` keeps the table visible. `loadingVariant="overlay"` (default) dims the table with a spin; `loadingVariant="bar"` dims the table and draws a progress line under the header. `#loading` replaces the indicator. `#footer` renders below the table, above the chrome footer:

```vue
<DataTable :rows="[]" :columns="columns" :loading="isLoading">
  <template #empty>No users</template>
  <template #footer>Here is footer</template>
</DataTable>
```

```vue
<DataTable
  :rows="users"
  :columns="columns"
  :loading="isLoading"
  loading-variant="bar"
/>
```

Install `@tanstack/vue-table` v9 next to `@bridge-ui/vue` when you use `DataTable`. The public API stays `columns` / `rows` / `sorting` / `selection` / `filters` / `columnSearch` / `columnRanges` / `hiddenColumns` / `columnOrder` / `columnWidths` / `search` / `expanded` — the table engine is not exported.

### Columns

Cell content is the column accessor (`row[id]`, or `accessor`) unless you override it. `cell` on the column is for portable renderers (`h(…)` or JSX). `#item.{id}` wins over `cell` and stays in the template:

```vue
<DataTable :rows="users" :columns="columns">
  <template #item.role="{ row }">
    <Badge>{{ row.role }}</Badge>
  </template>
</DataTable>
```

```ts
const columns = [
  { id: "name", header: "Name" },
  { id: "role", header: "Role" },
];
```

Table-level slots stay `empty` / `expanded` / `footer` / `item.{id}` / `item` / `loading` / `pagination` / `perPage` / `search` / `selected` / `toolbar` / `toolbarActions`. `#item` is a catch-all when `#item.{id}` is not set.

### Selection

`selectionMode="multiple"` (default) uses checkboxes and select-all. `selectionMode="single"` uses radios and keeps at most one id. `v-model:selection` is always `string[]`. Listen to `update:selection` alone to let the table keep the ids.

The selection summary counts against every row in `rows` (or `totalCount`), so rows hidden by a search still count.

```vue
<DataTable
  :rows="users"
  :columns="columns"
  selection-mode="single"
  v-model:selection="selected"
  :get-row-id="(row) => row.id"
/>
```

### Actions

`actions` adds an **Actions** button to the toolbar, with a menu of titled groups. Items with `needsSelection` are disabled until a row is selected, and the button then shows the selected count. Disabled items stay reachable by keyboard and are announced as disabled.

```vue
<DataTable
  :rows="users"
  :columns="columns"
  v-model:selection="selected"
  :get-row-id="(row) => row.id"
  :actions="[
    {
      title: 'Exports',
      items: [{ icon: 'download', label: 'CSV export', onSelect: exportCsv }],
    },
    {
      title: 'Bulk actions',
      items: [
        { label: 'Activate', needsSelection: true, onSelect: activate },
        {
          label: 'Block',
          color: 'error',
          needsSelection: true,
          onSelect: confirmBlock,
        },
      ],
    },
  ]"
/>
```

| Item field       | Type                | Description                         |
| ---------------- | ------------------- | ----------------------------------- |
| `color`          | `"error"`           | For destructive actions.            |
| `disabled`       | `boolean`           | Always disabled.                    |
| `icon`           | `IconSource`        | Leading icon.                       |
| `label`          | `string`            | Required.                           |
| `needsSelection` | `boolean`           | Disabled while nothing is selected. |
| `onSelect`       | `(context) => void` | Receives the state of the table.    |

`context` has `selection`, `resultsSelection`, `filters`, `columnSearch`, `columnRanges`, `search`, `sorting` and `clearSelection()`: what the app sends to its endpoint. The app runs the export or the request, and asks for confirmation with `dialog.confirm()`. The `#toolbar-actions` slot stays for buttons that should always be visible.

```ts
async function confirmBlock({ selection, clearSelection }) {
  if (await dialog.confirm({ title: `Block ${selection.length} users?` })) {
    await blockUsers(selection);
    clearSelection();
  }
}
```

### Select every result

The header checkbox selects the current page. When there are more results, a line above the header then offers **Select all N results**, and a live region announces the offer and the result.

- **Client data:** `v-model:selection` receives the ids of every filtered row.
- **Server data:** the table does not know the other ids, so bind `v-model:results-selection`. The offer shows only when it is bound.

```vue
<DataTable
  :rows="pageRows"
  :columns="columns"
  v-model:page="page"
  :total-count="total"
  v-model:selection="selected"
  :get-row-id="(row) => row.id"
  v-model:results-selection="resultsSelection"
/>
```

| `resultsSelection`    | Meaning                                                |
| --------------------- | ------------------------------------------------------ |
| `null`                | Only the ids in `selection`.                           |
| `{ excluded: [] }`    | Every row that matches the current filters and search. |
| `{ excluded: ["7"] }` | Every match except the rows unchecked afterwards.      |

- While it is set, `selection` is `[]`, so an app that ignores `resultsSelection` acts on nothing, never on the wrong rows.
- Changing the filters or the search in the table sets it back to `null`, because "every result" would then mean other rows.

### Sorting

Set `sortable` on a column to show a sort button in that header, matching the filter control. Clicks cycle unsorted → ascending → descending → unsorted. Bind `v-model:sorting`. The header cell keeps `aria-sort`.

### Filters

Set `filters` on a column to show a funnel in that header. The panel uses checkboxes (`filterMultiple`, default) or radios (`:filter-multiple="false"`), and **Select all items** for multiple filters. Nested `children` render as a group in the same panel. **OK** commits; **Reset** clears the draft (commit on **OK**); closing without **OK** discards it.

Set `searchable` on a column to add a text field in that same overlay, and to include the column in the toolbar search. Queries are stored in `columnSearch` (column id → string), not used to filter the option list.

Column filters open in a `FieldOverlay`. Default `filter-overlay` is `auto` (`menu` on desktop, `drawer` on mobile). Pass `menu`, `modal`, or `drawer` to pin a shell:

```vue
<DataTable
  :rows="users"
  :columns="columns"
  filter-overlay="drawer"
  v-model:filters="filters"
/>
```

```vue
<DataTable
  :rows="users"
  :columns="columns"
  v-model:filters="filters"
  v-model:column-search="columnSearch"
/>
```

```ts
const columns = [
  {
    id: "name",
    header: "Name",
    searchable: true,
    cell: (row) => row.name,
  },
  {
    id: "role",
    header: "Role",
    cell: (row) => row.role,
    filters: [
      { label: "Engineer", value: "Engineer" },
      { label: "Researcher", value: "Researcher" },
    ],
  },
];
```

Client-side filtering applies when the table is not server-paged (`page` + `pageCount`). With server paging, `filters`, `columnSearch` and `columnRanges` are still controlled — the app owns the fetch.

A yes / no column needs no new API: two options with `filterMultiple: false`.

```ts
const columns = [
  {
    id: "active",
    header: "Active",
    filterMultiple: false,
    filters: [
      { label: "Yes", value: "true" },
      { label: "No", value: "false" },
    ],
  },
];
```

### Ranges

Set `range: "number"` or `range: "date"` on a column to add **From** and **To** fields to its filter panel. Both ends are optional and inclusive, and a date **To** includes the whole day, in the time zone of the provider. Ranges are stored in `columnRanges` (column id → `{ from, to }`), apart from `filters`, and keep filtering while their column is hidden, as the option filters do.

```vue
<DataTable :rows="orders" :columns="columns" v-model:column-ranges="ranges" />
```

```ts
const columns = [
  { id: "total", range: "number", header: "Total" },
  { id: "createdAt", range: "date", header: "Created at" },
];
```

With server paging, send the range to the endpoint. A date `to` is the start of its day: include the whole day in the query.

### Active filters

`show-active-filters` shows a row of chips under the toolbar, one per filtered column ("Role: Engineer, Researcher", "Total: from 100"), each with a remove button, and **Clear filters** at the end. It lists the options, the column searches and the ranges, so a filter on a column that is off screen or hidden stays in sight. After removing a chip, the focus moves to the next chip, or to the search field.

```vue
<DataTable show-active-filters :rows="orders" :columns="columns" />
```

### Sticky columns

`sticky="start"` or `sticky="end"` pins a column while the table scrolls horizontally. Selection and expand chrome pin to start when any data column uses `sticky="start"`. A pinned column keeps its place in `columns`; with `columnOrder` or `reorderable`, the columns pinned to the start come first and those pinned to the end come last.

```ts
const columns = [
  {
    id: "name",
    width: 120,
    header: "Name",
    sticky: "start",
    cell: (row) => row.name,
  },
  { id: "role", header: "Role", cell: (row) => row.role },
  {
    id: "actions",
    header: "Actions",
    sticky: "end",
    cell: (row) => row.id,
  },
];
```

### Ellipsis

`ellipsis` truncates overflowing cell text and shows it in a tooltip. Plain text in a column with a `width` is cut too, without the tooltip. The tooltip uses the column accessor (or `row[id]`).

```ts
const columns = [
  {
    id: "name",
    header: "Name",
    ellipsis: true,
    cell: (row) => row.name,
  },
];
```

### Column classes

`classes.header` and `classes.cell` merge onto that column’s `th` / `td`. Use width utilities for breakpoint-based sizing. Do not set `width` on the same column when the class should control width — inline `width` wins.

```ts
const columns = [
  {
    id: "name",
    header: "Name",
    cell: (row) => row.name,
    classes: {
      cell: "w-24 sm:w-40",
      header: "w-24 sm:w-40",
    },
  },
];
```

### Column visibility

The toolbar **Columns** button is hidden by default. Pass `show-column-visibility` to show it with internal state, or bind `hiddenColumns` when the app needs the ids. The panel lists the columns under **Toggle columns**, with a check on each visible one. `hideable: false` keeps a column visible: its check is dimmed and it cannot be toggled. At least one column stays visible.

The panel opens in a `FieldOverlay`. Default `columns-overlay` is `auto` (`menu` on desktop, `drawer` on mobile). Pass `menu`, `modal`, or `drawer` to pin a shell.

When unset, `columns-show-footer` is `true` for `modal` / `drawer` (`false` for `menu`). Reset restores hideable columns; OK commits and closes. Closing without OK discards.

```vue
<DataTable
  :rows="users"
  :columns="columns"
  show-column-visibility
  columns-overlay="drawer"
/>
```

Bind the ids when the app needs them:

```vue
<DataTable :rows="users" :columns="columns" v-model:hidden-columns="hidden" />
```

### Resize

`resizable` adds a handle on the divider at the end of each header, except the last one, which takes the space left. Drag it to change the width of the column, double click it or press Enter to go back to the original width, and use the arrow keys to resize by 16px. The new width is reported once the drag ends. Widths live in `columnWidths` (column id → px) and win over the `width` of the column. Set `minWidth` and `maxWidth` on a column to limit it (64px minimum by default), or `resizable: false` to keep it fixed. A resizable table uses a fixed layout: columns without a `width` share the space left, and the table scrolls when they would get less than 120px. Pinned columns keep their offsets while a column next to them is resized.

```vue
<DataTable
  resizable
  :rows="users"
  :columns="columns"
  v-model:column-widths="widths"
/>
```

```ts
const columns = [
  { id: "name", width: 200, minWidth: 120, header: "Name" },
  { id: "role", header: "Role" },
  { id: "actions", resizable: false, header: "Actions" },
];
```

### Reorder

`reorderable` adds a drag handle to each item of the **Columns** panel, and turns that panel on. Drag the handle, or focus it and press arrow up or down, to move the column; screen readers hear the new position. Columns move only inside their group: pinned to the start, not pinned, pinned to the end. When the panel has a footer, the new order is a draft until OK, and Reset goes back to the order of `columns`.

The order lives in `columnOrder` (column ids). Ids missing from it go to the end of their group, in the order of `columns`, so a saved order keeps working after a column is added.

```vue
<DataTable
  reorderable
  :rows="users"
  :columns="columns"
  v-model:column-order="order"
/>
```

The table does not save the widths or the order: bind them and store them where the app keeps its preferences, such as local storage or the user profile.

### Search

The toolbar search field is hidden by default. Pass `show-search` to show it with internal state, or bind `search` when the app needs the query. Client-side tables filter columns with `searchable`; if none are set, every visible column is matched. Server-paged tables emit the query only.

```vue
<DataTable show-search :rows="users" :columns="columns" />
```

Bind the query when the app needs it:

```vue
<DataTable :rows="users" :columns="columns" v-model:search="search" />
```

### Toolbar

The toolbar starts with `#toolbar`. The end cluster holds **Columns**, **Actions**, `#toolbar-actions` and the search field. Columns and Actions are outlined buttons with an icon and a label; when the table is narrow they show only the icon, with the label in a tooltip. The toolbar shows when either slot is set, or when Search, Columns or Actions are enabled.

```vue
<DataTable :rows="users" :columns="columns" v-model:search="search">
  <template #toolbar-actions>
    <Button v-on:click="onPrint">Print</Button>
  </template>
</DataTable>
```

### Expand

`v-model:expanded` row ids, kept by the table when not bound. `#expanded="{ row }"` renders in a spanning row under the data row.

```vue
<DataTable
  :rows="users"
  :columns="columns"
  v-model:expanded="expanded"
  :get-row-id="(row) => row.id"
>
  <template #expanded="{ row }">
    {{ row.bio }}
  </template>
</DataTable>
```

### Summary

Set `summary` on a column to render a footer row over the current (filtered) rows. Chrome cells stay empty.

```ts
const columns = [
  { id: "name", header: "Name", cell: (row) => row.name },
  {
    id: "role",
    header: "Role",
    cell: (row) => row.role,
    summary: (items) => `${items.length} roles`,
  },
];
```
