# Core

`packages/core/src` holds everything React and Vue share.

| Folder          | Contents                                                                                     |
| --------------- | -------------------------------------------------------------------------------------------- |
| `Utils/`        | Bridge helpers: `merge.ts` (`cn`, merge / split props), generic merge types in `types.ts`    |
| `Domain/`       | Component logic and shared types (`pagination`, `select`, `date`, `SelectOption`, …)         |
| `Runtime/`      | Platform: `env`, `focus`, `portal`, `position`, `breakpoint`                                 |
| `Layer/`        | Modal / drawer / menu / snackbar stack and registry                                          |
| `Tokens/{X}/`   | Design tokens (`Color`, `Size`, `Variant`, …), extended through `*Overrides` in the packages |
| `Integrations/` | Optional libraries mounted on a DOM node (`Echarts/`, `Tiptap/`), each one its own entry     |

- Each folder exports from its barrel, re-exported by `src/index.ts`, except `Integrations/`, which stays out of the barrel.
- Internal imports use `@/Domain`, `@/Runtime`, `@/Layer`, `@/Utils`.

## JSDoc

- Every exported function, type and interface has JSDoc. Non-obvious exported constants and internal helpers too.
- Test-only helpers say so: `Clears the layer stack. For tests only.`

## Tokens

In `Tokens/**`, every key of the token interface has JSDoc, and the keys of the interface and of the `*Props` object are always quoted (`"sm"`, `"full"`), even valid identifiers. Prettier keeps the quotes (`quoteProps: preserve`).

<!-- prettier-ignore -->
```ts
export interface AlertRounded {
  /**
   * Border radius classes for the `sm` token.
   */
  "sm": string;

  /**
   * Fully rounded token.
   */
  "full": string;
}

export const roundedProps: AlertRounded = {
  "sm": "rounded-sm",
  "full": "rounded-full",
};
```

After changing core, run `npm run build -w @bridge-ui/core` before testing react or vue.
