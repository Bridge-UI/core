# DataTable

Opinionated data grid: columns, rows, sorting, selection, empty/loading, and pagination wiring. DataTable composes `Table` (`<table>` / `thead` / `tbody`) for layout, sticky header, and column alignment. `size`, `variant`, `full`, `striped`, `hoverable`, and `rounded` are forwarded to `Table`. Chrome tokens (`size`, `variant`, `rounded`, column `align`) live on `Table`. Apps own the fetch; Bridge owns interaction and chrome.

## Import

```ts
import { DataTable } from "@bridge-ui/react/Components/DataTable";
```

## Examples

### Usage

```tsx
<DataTable
  rows={users}
  sorting={sorting}
  getRowId={(row) => row.id}
  onSortingChange={setSorting}
  columns={[
    { id: "name", header: "Name", cell: (row) => row.name },
    { id: "role", header: "Role", cell: (row) => row.role, sortable: true },
  ]}
/>
```

### Variants

DataTable chrome (`plain` / `ghost` / `bordered`). The built-in footer pager is first / previous / next / last and does not follow table variant:

```tsx
<DataTable rows={users} variant="plain" columns={columns} />
<DataTable rows={users} variant="ghost" columns={columns} />
<DataTable rows={users} columns={columns} variant="bordered" />
```

`striped` is independent of variant:

```tsx
<DataTable striped rows={users} columns={columns} />
```

`full={false}` sizes columns to content instead of stretching the table. The bordered wrapper, per-page select, and pagination follow that width. Default `full` stretches the table to the wrapper width. It has no effect with `virtual` or `resizable`, which use a fixed layout:

```tsx
<DataTable full={false} rows={users} columns={columns} />
```

`stickyHeader` pins header cells to the page. `"boxed"` pins them inside the wrapper — set a max height on `classes.wrapper` or `classes.root`:

```tsx
<DataTable stickyHeader rows={users} columns={columns} />
<DataTable
  rows={users}
  columns={columns}
  stickyHeader="boxed"
  classes={{ wrapper: "max-h-96" }}
/>
```

### Long tables

Set `virtual` when the table has thousands of rows. Only the rows near the visible area are rendered. Sorting, filters, search, selection and `slots.expanded` work over the whole table:

```tsx
<DataTable
  virtual
  rows={users}
  columns={columns}
  getRowId={(row) => row.id}
  classes={{ wrapper: "max-h-96" }}
/>
```

The rows scroll inside the wrapper, which is 32rem tall at most: change it with a max height on `classes.wrapper` or `classes.root`. Because of that, `stickyHeader` works as `"boxed"`, and `classes.root` goes to the wrapper.

The columns share a fixed layout, or their width would change while scrolling: set `width` on the ones that should not have an equal share. Columns without a `width` can shrink to 120px before the table scrolls sideways, and plain text that does not fit is cut: set a `width` that fits the longest text, or `ellipsis` to show the full text in a tooltip. The table always fills the wrapper, so `full={false}` has no effect.

The row with the focus stays rendered after it scrolls away.

With `page` + `perPage`, `virtual` applies to the rows of the page. Set `components.DataTable.defaultProps.virtual` on `BridgeUIProvider` to apply it to every DataTable.

The server renders the first 20 rows. Prefer a streaming render such as `renderToPipeableStream` or `renderToReadableStream`: `renderToString` does not support `Suspense`, so React logs a recoverable error while hydrating, although the table still works.

### Selection + pagination

The chrome footer stacks its controls in a narrow table and puts them on one row from the footer width up: 32rem with two controls, 42rem with all three. Footer width is read with a CSS container query, so the server render matches the client. A control that still does not fit wraps to the next row, aligned to the end. `classes.footerBar` and `customProps.footerBar` target the footer container; `classes.pagination` targets the row of controls.

The chrome footer shows a selection summary when `selection` is bound, a per-page Select when `perPage` is set (`perPageOptions`, default 10 / 25 / 50 / 100), and a first / previous / next / last pager when `page` is set with `pageCount` or `totalCount` (server fetch stays in the app). `page` + `perPage` without those totals slices `rows` locally. `slots.selected`, `slots.pagination`, and `slots.perPage` replace each control:

```tsx
<DataTable
  page={page}
  rows={users}
  columns={columns}
  selection={selected}
  pageCount={pageCount}
  onPageChange={setPage}
  getRowId={(row) => row.id}
  onSelectionChange={setSelected}
/>
```

Client paging slices `rows`. Server paging with a total uses `totalCount` instead of `pageCount`:

```tsx
<DataTable
  page={page}
  rows={users}
  columns={columns}
  perPage={perPage}
  onPageChange={setPage}
  onPerPageChange={setPerPage}
/>

<DataTable
  page={page}
  rows={pageRows}
  columns={columns}
  perPage={perPage}
  totalCount={total}
  onPageChange={setPage}
  onPerPageChange={setPerPage}
/>
```

Slot replaces the built-in footer controls (`slots.selected` / `slots.pagination` / `slots.perPage`; functions receive the same props as the built-ins):

```tsx
<DataTable
  rows={users}
  columns={columns}
  getRowId={(row) => row.id}
  slots={{
    pagination: (
      <Pagination
        mode="simple"
        hasNext={Boolean(nextCursor)}
        hasPrevious={Boolean(prevCursor)}
        onNext={() => fetchPage(nextCursor)}
        onPrevious={() => fetchPage(prevCursor)}
      />
    ),
    perPage: ({ perPage, options, onPerPageChange }) => (
      <select
        value={perPage}
        aria-label="Rows per page"
        onChange={(event) => {
          onPerPageChange(Number(event.target.value));
        }}
      >
        {options.map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>
    ),
  }}
/>
```

When `page` and `pageCount` (or `totalCount`) are set, DataTable does not sort or filter `rows` locally — bind `sorting` / `filters` / `page` / `perPage` and fetch the current page in the app:

```tsx
<DataTable
  page={page}
  rows={pageRows}
  columns={columns}
  filters={filters}
  sorting={sorting}
  pageCount={pageCount}
  onPageChange={setPage}
  onFiltersChange={setFilters}
  onSortingChange={setSorting}
/>
```

### Cursor pagination

For APIs that return `next_cursor` / `prev_cursor` instead of a page total, pass `cursor` / `onCursorChange` (or `nextCursor` / `prevCursor`). DataTable then does not sort, filter, or slice `rows` locally, and the footer shows a previous / next `Pagination` instead of the "Page X of Y" label. The per-page Select stays. A `null` cursor disables its control:

```tsx
<DataTable
  rows={audits}
  cursor={cursor}
  columns={columns}
  perPage={perPage}
  sorting={sorting}
  filters={filters}
  onCursorChange={setCursor}
  onSortingChange={setSorting}
  onFiltersChange={setFilters}
  onPerPageChange={setPerPage}
  nextCursor={pagination.next_cursor}
  prevCursor={pagination.prev_cursor}
/>
```

DataTable never resets the cursor. Set it back to `null` in the app when sorting, filters, or per-page change. A `slots.pagination` function also receives `cursor`, `nextCursor`, `prevCursor`, `hasNext`, `hasPrevious`, `onNext`, and `onPrevious`. `customProps.cursorPagination` forwards extra props to the built-in cursor pager. Do not combine cursor props with `page` + `pageCount` / `totalCount`: cursor paging wins and a warning is logged in development.

### Empty, loading, and footer

Empty rows render `EmptyState` at the table `size`, with the semantic `inbox` icon and the i18n title `"No data"`. `slots.empty` replaces it. `loading` keeps the table visible. `loadingVariant="overlay"` (default) dims the table with a spin; `loadingVariant="bar"` dims the table and draws a progress line under the header. `slots.loading` replaces the indicator. `slots.footer` renders below the table, above the chrome footer:

```tsx
<DataTable
  rows={[]}
  columns={columns}
  loading={isLoading}
  slots={{
    empty: "No users",
    footer: "Here is footer",
  }}
/>
```

```tsx
<DataTable
  rows={users}
  columns={columns}
  loading={isLoading}
  loadingVariant="bar"
/>
```

Install `@tanstack/react-table` v9 next to `@bridge-ui/react` when you use `DataTable`. The public API stays `columns` / `rows` / `sorting` / `selection` / `filters` / `columnSearch` / `columnRanges` / `hiddenColumns` / `columnOrder` / `columnWidths` / `search` / `expanded` — the table engine is not exported.

### Columns

Cell content is the column accessor (`row[id]`, or `accessor`) unless you override it. `cell` on the column is for portable renderers. An `item` slot wins over `cell`.

```tsx
<DataTable
  rows={users}
  columns={[
    { id: "name", header: "Name" },
    { id: "role", header: "Role" },
  ]}
  slots={{
    item: {
      role: ({ row }) => <Badge>{row.role}</Badge>,
    },
  }}
/>
```

```tsx
{
  id: "role",
  header: "Role",
  cell: (row) => <Badge>{row.role}</Badge>,
}
```

Table-level `slots` are `empty`, `expanded`, `footer`, `item`, `loading`, `pagination`, `perPage`, `search`, `selected`, `toolbar`, and `toolbarActions`. `slots.item[id]` overrides `columns[].cell` for that column.

### Selection

`selectionMode="multiple"` (default) uses checkboxes and select-all. `selectionMode="single"` uses radios and keeps at most one id. `selection` is always `string[]`. Pass only `onSelectionChange` to let the table keep the ids.

The selection summary counts against every row in `rows` (or `totalCount`), so rows hidden by a search still count.

```tsx
<DataTable
  rows={users}
  columns={columns}
  selection={selected}
  selectionMode="single"
  getRowId={(row) => row.id}
  onSelectionChange={setSelected}
/>
```

### Actions

`actions` adds an **Actions** button to the toolbar, with a menu of titled groups. Items with `needsSelection` are disabled until a row is selected, and the button then shows the selected count. Disabled items stay reachable by keyboard and are announced as disabled.

```tsx
<DataTable
  rows={users}
  columns={columns}
  selection={selected}
  getRowId={(row) => row.id}
  onSelectionChange={setSelected}
  actions={[
    {
      title: "Exports",
      items: [{ icon: "download", label: "CSV export", onSelect: exportCsv }],
    },
    {
      title: "Bulk actions",
      items: [
        { label: "Activate", needsSelection: true, onSelect: activate },
        {
          label: "Block",
          color: "error",
          needsSelection: true,
          onSelect: confirmBlock,
        },
      ],
    },
  ]}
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

`context` has `selection`, `resultsSelection`, `filters`, `columnSearch`, `columnRanges`, `search`, `sorting` and `clearSelection()`: what the app sends to its endpoint. The app runs the export or the request, and asks for confirmation with `dialog.confirm()`. `slots.toolbarActions` stays for buttons that should always be visible.

```tsx
async function confirmBlock({ selection, clearSelection }) {
  if (await dialog.confirm({ title: `Block ${selection.length} users?` })) {
    await blockUsers(selection);
    clearSelection();
  }
}
```

### Select every result

The header checkbox selects the current page. When there are more results, a line above the header then offers **Select all N results**, and a live region announces the offer and the result.

- **Client data:** `selection` receives the ids of every filtered row.
- **Server data:** the table does not know the other ids, so bind `resultsSelection`. The offer shows only when `resultsSelection` or `onResultsSelectionChange` is bound.

```tsx
<DataTable
  page={page}
  rows={pageRows}
  columns={columns}
  totalCount={total}
  selection={selected}
  onPageChange={setPage}
  getRowId={(row) => row.id}
  onSelectionChange={setSelected}
  resultsSelection={resultsSelection}
  onResultsSelectionChange={setResultsSelection}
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

Set `sortable` on a column to show a sort button in that header, matching the filter control. Clicks cycle unsorted → ascending → descending → unsorted. Bind `sorting` and `onSortingChange`. The header cell keeps `aria-sort`.

### Filters

Set `filters` on a column to show a funnel in that header. The panel uses checkboxes (`filterMultiple`, default) or radios (`filterMultiple={false}`), and **Select all items** for multiple filters. Nested `children` render as a group in the same panel. **OK** commits; **Reset** clears the draft (commit on **OK**); closing without **OK** discards it.

Set `searchable` on a column to add a text field in that same overlay, and to include the column in the toolbar search. Queries are stored in `columnSearch` (column id → string), not used to filter the option list.

Column filters open in a `FieldOverlay`. Default `filterOverlay` is `auto` (`menu` on desktop, `drawer` on mobile). Pass `menu`, `modal`, or `drawer` to pin a shell:

```tsx
<DataTable
  rows={users}
  filters={filters}
  columns={columns}
  filterOverlay="drawer"
  onFiltersChange={setFilters}
/>
```

```tsx
<DataTable
  rows={users}
  filters={filters}
  columnSearch={columnSearch}
  onFiltersChange={setFilters}
  onColumnSearchChange={setColumnSearch}
  columns={[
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
  ]}
/>
```

Client-side filtering applies when the table is not server-paged (`page` + `pageCount`). With server paging, `filters`, `columnSearch` and `columnRanges` are still controlled — the app owns the fetch.

A yes / no column needs no new API: two options with `filterMultiple: false`.

```tsx
<DataTable
  rows={users}
  columns={[
    {
      id: "active",
      header: "Active",
      filterMultiple: false,
      filters: [
        { label: "Yes", value: "true" },
        { label: "No", value: "false" },
      ],
    },
  ]}
/>
```

### Ranges

Set `range: "number"` or `range: "date"` on a column to add **From** and **To** fields to its filter panel. Both ends are optional and inclusive, and a date **To** includes the whole day, in the time zone of the provider. Ranges are stored in `columnRanges` (column id → `{ from, to }`), apart from `filters`, and keep filtering while their column is hidden, as the option filters do.

```tsx
<DataTable
  rows={orders}
  columnRanges={ranges}
  onColumnRangesChange={setRanges}
  columns={[
    { id: "total", range: "number", header: "Total" },
    { id: "createdAt", range: "date", header: "Created at" },
  ]}
/>
```

With server paging, send the range to the endpoint. A date `to` is the start of its day: include the whole day in the query.

### Active filters

`showActiveFilters` shows a row of chips under the toolbar, one per filtered column ("Role: Engineer, Researcher", "Total: from 100"), each with a remove button, and **Clear filters** at the end. It lists the options, the column searches and the ranges, so a filter on a column that is off screen or hidden stays in sight. After removing a chip, the focus moves to the next chip, or to the search field.

```tsx
<DataTable showActiveFilters rows={orders} columns={columns} />
```

### Sticky columns

`sticky="start"` or `sticky="end"` pins a column while the table scrolls horizontally. Selection and expand chrome pin to start when any data column uses `sticky="start"`. A pinned column keeps its place in `columns`; with `columnOrder` or `reorderable`, the columns pinned to the start come first and those pinned to the end come last.

```tsx
<DataTable
  rows={users}
  columns={[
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
  ]}
/>
```

### Ellipsis

`ellipsis` truncates overflowing cell text and shows it in a tooltip. Plain text in a column with a `width` is cut too, without the tooltip. The tooltip uses the column accessor (or `row[id]`).

```tsx
<DataTable
  rows={users}
  columns={[
    {
      id: "name",
      header: "Name",
      ellipsis: true,
      cell: (row) => row.name,
    },
  ]}
/>
```

### Column classes

`classes.header` and `classes.cell` merge onto that column’s `th` / `td`. Use width utilities for breakpoint-based sizing. Do not set `width` on the same column when the class should control width — inline `width` wins.

```tsx
<DataTable
  rows={users}
  columns={[
    {
      id: "name",
      header: "Name",
      cell: (row) => row.name,
      classes: {
        cell: "w-24 sm:w-40",
        header: "w-24 sm:w-40",
      },
    },
  ]}
/>
```

### Column visibility

The toolbar **Columns** button is hidden by default. Pass `showColumnVisibility` to show it with internal state, or bind `hiddenColumns` when the app needs the ids. The panel lists the columns under **Toggle columns**, with a check on each visible one. `hideable: false` keeps a column visible: its check is dimmed and it cannot be toggled. At least one column stays visible.

The panel opens in a `FieldOverlay`. Default `columnsOverlay` is `auto` (`menu` on desktop, `drawer` on mobile). Pass `menu`, `modal`, or `drawer` to pin a shell.

When unset, `columnsShowFooter` is `true` for `modal` / `drawer` (`false` for `menu`). Reset restores hideable columns; OK commits and closes. Closing without OK discards.

```tsx
<DataTable
  rows={users}
  columns={columns}
  showColumnVisibility
  columnsOverlay="drawer"
/>
```

Bind the ids when the app needs them:

```tsx
<DataTable
  rows={users}
  columns={columns}
  hiddenColumns={hidden}
  onHiddenColumnsChange={setHidden}
/>
```

### Resize

`resizable` adds a handle on the divider at the end of each header, except the last one, which takes the space left. Drag it to change the width of the column, double click it or press Enter to go back to the original width, and use the arrow keys to resize by 16px. The new width is reported once the drag ends. Widths live in `columnWidths` (column id → px) and win over the `width` of the column. Set `minWidth` and `maxWidth` on a column to limit it (64px minimum by default), or `resizable: false` to keep it fixed. A resizable table uses a fixed layout: columns without a `width` share the space left, and the table scrolls when they would get less than 120px. Pinned columns keep their offsets while a column next to them is resized.

```tsx
<DataTable
  resizable
  rows={users}
  columnWidths={widths}
  onColumnWidthsChange={setWidths}
  columns={[
    { id: "name", width: 200, minWidth: 120, header: "Name" },
    { id: "role", header: "Role" },
    { id: "actions", resizable: false, header: "Actions" },
  ]}
/>
```

### Reorder

`reorderable` adds a drag handle to each item of the **Columns** panel, and turns that panel on. Drag the handle, or focus it and press arrow up or down, to move the column; screen readers hear the new position. Columns move only inside their group: pinned to the start, not pinned, pinned to the end. When the panel has a footer, the new order is a draft until OK, and Reset goes back to the order of `columns`.

The order lives in `columnOrder` (column ids). Ids missing from it go to the end of their group, in the order of `columns`, so a saved order keeps working after a column is added.

```tsx
<DataTable
  reorderable
  rows={users}
  columns={columns}
  columnOrder={order}
  onColumnOrderChange={setOrder}
/>
```

The table does not save the widths or the order: bind them and store them where the app keeps its preferences, such as local storage or the user profile.

### Search

The toolbar search field is hidden by default. Pass `showSearch` to show it with internal state, or bind `search` when the app needs the query. Client-side tables filter columns with `searchable`; if none are set, every visible column is matched. Server-paged tables emit the query only.

```tsx
<DataTable showSearch rows={users} columns={columns} />
```

Bind the query when the app needs it:

```tsx
<DataTable
  rows={users}
  search={search}
  columns={columns}
  onSearchChange={setSearch}
/>
```

### Toolbar

The toolbar starts with `slots.toolbar`. The end cluster holds **Columns**, **Actions**, `slots.toolbarActions` and the search field. Columns and Actions are outlined buttons with an icon and a label; when the table is narrow they show only the icon, with the label in a tooltip. The toolbar shows when either slot is set, or when Search, Columns or Actions are enabled.

```tsx
<DataTable
  rows={users}
  search={search}
  columns={columns}
  onSearchChange={setSearch}
  slots={{
    toolbarActions: <Button onClick={onPrint}>Print</Button>,
  }}
/>
```

### Expand

`expanded` row ids, kept by the table when not bound. `slots.expanded` renders in a spanning row under the data row.

```tsx
<DataTable
  rows={users}
  columns={columns}
  expanded={expanded}
  getRowId={(row) => row.id}
  onExpandedChange={setExpanded}
  slots={{
    expanded: (row) => row.bio,
  }}
/>
```

### Summary

Set `summary` on a column to render a footer row over the current (filtered) rows. Chrome cells stay empty.

```tsx
<DataTable
  rows={users}
  columns={[
    { id: "name", header: "Name", cell: (row) => row.name },
    {
      id: "role",
      header: "Role",
      cell: (row) => row.role,
      summary: (items) => `${items.length} roles`,
    },
  ]}
/>
```
