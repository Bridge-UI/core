# Ordering

Most lists in the repo are sorted by **ascending line length**: the shortest full line first. Ties are alphabetical, unless a rule below says to keep the existing order. ESLint (`perfectionist`, `vue/attributes-order`) only covers part of it, so check the rest by hand before finishing.

## What sorts by line length

- Consecutive `expect()` calls in a test block. Multi-line expects that Prettier wraps go at the end of the block. Keep the order when an expect depends on the previous one (flow, side effects), and don't reorder the expects of a test you are not editing.
- Dependency arrays of `useMemo`, `useCallback`, `useEffect` and the like.
- Operands on separate lines in logical expressions, measured without `&&` / `||`, when reordering preserves short-circuit behavior, returned values, type guards and side effects.
- `*BridgeKeys` lists and other `as const` key lists.
- Empty `*Overrides` interfaces at the top of `*.types.ts`, measured on the whole `export interface … {}` line.
- Object entries (ESLint), except inside `cn()`, where the order of the classes is kept.
- JSX props (ESLint) and Vue attributes inside each group of `vue/attributes-order` (ESLint).
- Union types (ESLint).
- Props and `classes` / `slots` / `customProps` entries in the examples of the docs (see [docs.md](docs.md)).

```ts
}, [
  page,
  setPage,
  showNext,
  edgePages,
  merged.disabled,
  customProps?.item,
  isFirstOutlinedControl,
]);
```

## What sorts alphabetically

- Interfaces other than `*Overrides` in `*.types.ts`, with the final `*Props` type last (see [types.md](types.md)).
- Fields of interfaces and object types (ESLint): `*OwnProps`, `*Classes`, `*CustomProps`, `*Slots`, `*Callbacks`, `*Emits`.

## What keeps its order

Never sort lists whose order means something: DOM and render order, focus trap sequences, z-index layers, function arguments, Select `options` and other data.

## Spacing

- Separate function declarations and `computed` / `derived` declarations from surrounding declarations with a blank line. Keep state and ref groups together as described below.
- In Vue, separate sibling `<template>` blocks from other sibling elements with a blank line. Keep conditional branches (`v-if` / `v-else-if` / `v-else`) adjacent.

## Control flow

- Prefer `if` / `return` to ternaries when the surrounding function allows it without making the code less clear.

## Declarations at the top of a hook or composable

The state and refs declared at the top of `use{Component}`, before the `derived` / `computed`, functions and effects, go in fixed groups, with one blank line between groups and none inside a group:

| #   | Group                     | React                                                            | Vue                                    |
| --- | ------------------------- | ---------------------------------------------------------------- | -------------------------------------- |
| 1   | Framework inputs          | `useId()`, destructured `props` / `options`                      | `useAttrs()`, `useId()`, destructuring |
| 2   | Reactive state            | `useState`                                                       | state `ref(...)`                       |
| 3   | DOM refs                  | `useRef<HTMLDivElement>(null)`                                   | `ref<null \| HTMLElement>(null)`       |
| 4   | Mutable values, no render | value `useRef` (`useRef(false)`, `useRef<null \| number>(null)`) | `let`                                  |

- Inside each group, sort by line length.
- A declaration with JSDoc or spanning several lines goes to the end of its group, after a blank line.
- When a declaration uses another one (`titleId` built from `popoverId`), the dependency comes first, even out of order.

```ts
const attrs = useAttrs();

const active = ref(false);
const mounted = ref(false);
const layerStackId = ref("");
const transitionState = ref<"open" | "closed">("closed");

const rootRef = ref<null | HTMLElement>(null);
const panelRef = ref<null | HTMLElement>(null);

let pendingLeave = false;
let focusTrap: null | FocusTrap = null;

/**
 * Set when a pointer down outside closed the overlay.
 */
let closedByClickAway = false;
```
