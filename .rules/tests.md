# Tests

- Each visual component in react and vue has exactly 3 files in `__tests__/`: `{Component}.test.tsx` / `.test.ts` (Vitest + Testing Library: render, props, a11y, interactions), `{Component}.cy.tsx` / `.cy.ts` (Cypress component: visible DOM, classes, basic gestures) and `use{Component}.test.ts` (the hook or composable: state, binds, merged props). Isolated sub-hooks may have their own file (`useListboxNavigation.test.ts`).
- `FormControl/__tests__/controlGroupState.test.*` runs every grouped control through the same interactions and checks that the native, drawn and emitted states agree. `controlGroupState.cy.*` repeats the main ones in the browser, where the order of `click` and `change` and the form reset differ from the simulated DOM. Add a case there when changing how Checkbox, Radio, Switch or their groups hold state.
- Each core module has one `__tests__/{name}.test.ts` in its folder (`Domain/`, `Runtime/`, `Layer/`, `Utils/`).
- Every case is `test("it should …")`, never `it(`, with the infinitive after _should_.
- React and Vue tests (component, hook, Cypress) have no `describe()`. Core tests may wrap the cases in `describe("functionName", …)`.
- Imports follow [imports.md](imports.md): `@bridge-ui/core/...` subpaths go under Core Imports.
- React with Testing Library: `afterEach(() => cleanup())`. Layers, modals and menus: `resetLayerStackForTests()` from `@bridge-ui/core/Layer`.
- Tests use the `Adapters/Icon/mockIconAdapter.ts` adapter (Lucide, dev dependency) and never import `@bridge-ui/adapters`.
- Sort the expects by line length (see [ordering.md](ordering.md)).
- Reference: `packages/react/src/Components/Avatar/__tests__/`.

## Running

```bash
npm run test:run -w @bridge-ui/core
npm run test:run -w @bridge-ui/react
npm run test:cy -w @bridge-ui/react
```

In the VS Code terminal `ELECTRON_RUN_AS_NODE=1` is set and Cypress exits with code 132 and no output. Unset it: `env -u ELECTRON_RUN_AS_NODE npm run test:cy -w @bridge-ui/react -- --spec "<path>"`, with the path relative to the package.
