# Bridge UI — agent instructions (monorepo)

This repository builds `@bridge-ui/core`, `@bridge-ui/react`, and `@bridge-ui/vue`.

## Which instructions to follow

| You are…                             | Read                                                                                                                                                                                                              |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Building an app that uses Bridge** | Package AI + docs: [`packages/react/ai`](./packages/react/ai/) / [`packages/react/docs`](./packages/react/docs/) (or vue). Or run `npx --package=@bridge-ui/react bridge-ui-react-ai install` (or vue) in the app |
| **Contributing to this monorepo**    | [`.rules/`](./.rules/) (see [Rules](#rules) below)                                                                                                                                                                |

Do not mix the two.

## Consumer packages (source of truth)

| Package            | AI                                           | Docs                                                                          |
| ------------------ | -------------------------------------------- | ----------------------------------------------------------------------------- |
| `@bridge-ui/react` | [`packages/react/ai/`](./packages/react/ai/) | [`packages/react/docs/`](./packages/react/docs/) (`components/`, `examples/`) |
| `@bridge-ui/vue`   | [`packages/vue/ai/`](./packages/vue/ai/)     | [`packages/vue/docs/`](./packages/vue/docs/) (`components/`, `examples/`)     |

```bash
npm install @bridge-ui/react
npx --package=@bridge-ui/react bridge-ui-react-ai install
```

Skills are thin routers — examples live in package `docs/`.

Ready-made adapters (date, icon, i18n) live in a separate repository: [`Bridge-UI/adapters`](https://github.com/Bridge-UI/adapters) (`@bridge-ui/adapters`). This monorepo only owns the adapter contracts in `@bridge-ui/core/Adapters`.

## Documentation index

- Monorepo index: [`docs/README.md`](./docs/README.md)
- Release guide: [`docs/RELEASE.md`](./docs/RELEASE.md)
- Machine-oriented: [`llms.txt`](./llms.txt)

## Rules

The rules for contributing live in `.rules/`, one file per topic. Read the files that match the task before writing code, and check the changed files against them before finishing: ESLint and the tests don't catch most of these conventions.

- @.rules/ordering.md: line-length ordering (expects, deps, keys, overrides) and the declaration groups of hooks and composables
- @.rules/imports.md: import groups, core subpaths and the `index.ts` exports
- @.rules/components.md: structure, React / Vue parity, hooks, `customProps`, sizes and adapters
- @.rules/types.md: order, JSDoc and `*CustomProps` of `*.types.ts`
- @.rules/core.md: core folders, JSDoc and tokens
- @.rules/tests.md: the 3 test files, titles and how to run them
- @.rules/docs.md: no third-party libraries and the ordering of the examples
- @.rules/workflow.md: commits and PRs
