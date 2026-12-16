# Imports

Every `.ts`, `.tsx` and `.vue` (`<script>`) file groups its imports in this fixed order, with a comment header on each group used:

```ts
// ** External Imports
import { debounce } from "es-toolkit/compat";
import { useMemo } from "react";

// ** Core Imports
import { avatarSizeProps as sizeProps } from "@bridge-ui/core/Tokens";
import { cn, type MergeHtmlProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { AvatarProps } from "@/Components/Avatar/avatar.types";
import { useAvatar } from "@/Components/Avatar/hooks/useAvatar";
```

- **External**: npm packages (`react`, `vue`, `es-toolkit`, `vitest`, `@testing-library/*`, …). **Core**: `@bridge-ui/core` subpaths, only in `packages/react` and `packages/vue`, tests included. **Local**: the same package, always through `@/`.
- `packages/core` has only External and Local.
- Omit empty groups. One blank line between groups. Prettier (`prettier-plugin-organize-imports`) sorts inside each group.
- No relative imports (`./`, `../`) under `packages/*/src` (ESLint).
- React and Vue never import the `@bridge-ui/core` barrel. Use a subpath: `/Adapters`, `/Config`, `/Domain`, `/Layer`, `/Runtime`, `/Utils`, `/Tokens`, or `/Integrations/Echarts` and `/Integrations/Tiptap` for the optional libraries.
- `@bridge-ui/core/Tokens` is the single tokens entry, with aliased props (`avatarColorProps`). Hooks may alias them back to the short name (`avatarColorProps as colorProps`).
- `declare module` targets the subpath that declares the interface: `@bridge-ui/core/Config` for `*ConfigOverrides`, `@bridge-ui/core/Adapters` for `IconSourceValueOverrides` and `SemanticIconNameOverrides`.

## Type checks

- Prefer `es-toolkit` predicates such as `isString`, `isNumber` and `isFunction` over runtime `typeof` checks. Choose the entry point whose behavior matches the intended check: for example, `es-toolkit/compat` accepts boxed strings and numbers, while `es-toolkit` checks primitives.
- Prefer `isNil` and `isUndefined` when checking for nullish or undefined values. Preserve the distinction between `null` and `undefined`.
- TypeScript's type-level `typeof` is unaffected. Use runtime `typeof` when a helper cannot preserve the required behavior.

## `index.ts` of a component

Header `// ** Exports`, then `use{Component}`, `default as {Component}`, `export type { … }` from `{component}.types.ts`, and the helper types of the hook when there are any (`ModalOptions`). Prettier sorts the exports by path, so the order depends on the component name: don't reorder them by hand. Never re-export util constants from a component (`DEFAULT_SELECT_ASYNC_*` stays in core).
