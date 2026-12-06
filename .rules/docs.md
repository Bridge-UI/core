# Docs

Applies to `docs/**/*.md`, `packages/*/docs/**/*.md` and the public JSDoc of `*.types.ts`.

## No third-party UI libraries

Never name or compare to other UI libraries (MUI, Chakra, Radix, Headless UI, Ant Design, Bootstrap, Vuetify, shadcn, …). Describe Bridge by its own names, with no "X-like", "similar to Y" or aliases from other libraries.

```md
<!-- ❌ --> Use with `TabList`, `Tab`, and `TabPanel` (MUI `TabContext`-like).
<!-- ✅ --> Use with `TabList`, `Tab`, and `TabPanel`.
```

## Example props by line length

ESLint and Prettier don't touch Markdown, so sort the JSX and Vue examples by hand:

- Props by the length of the whole attribute string, shortest first. Short booleans (`selected`, `full`) come before valued props.
- Multi-line props (`classes`, `slots`, `customProps`) go last, each counted as one prop.
- Inside `classes`, `slots` and `customProps`, entries are sorted by line length too.
- Ties keep the existing order. Data (Select `options`) is never reordered.

```tsx
<Card
  shadow
  title="Profile"
  classes={{
    footer: "bg-secondary-50",
    body: "text-secondary-600",
    title: "text-xl font-bold tracking-tight",
  }}
/>
```
