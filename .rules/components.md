# Components

## Structure and parity

```
packages/react/src/Components/{Component}/     packages/vue/src/Components/{Component}/
  {Component}.tsx                                {Component}.vue
  {component}.types.ts                           {component}.types.ts
  index.ts                                       index.ts
  hooks/use{Component}.ts                        composables/use{Component}.ts
  __tests__/                                     __tests__/
```

- Every visual component exists in both packages with the same API (props, slots / emits, behavior). Subcomponents (`SelectOption.vue`) stay in the same folder.
- Shared logic and types go to `@bridge-ui/core` (see [core.md](core.md)); React and Vue re-export them and never duplicate a definition.
- The `.tsx` / `.vue` only renders. State, binds and token merges live in the hook (React, with `derived` from `@/Utils`) or the composable (Vue, with `computed`).

## Hook and composable

- Declarations at the top follow the groups of [ordering.md](ordering.md#declarations-at-the-top-of-a-hook-or-composable).
- `derived` and `computed` always use a block body with an explicit `return`, never an implicit expression:

```ts
const multiple = derived(() => {
  return merged.multiple === true;
});
```

- Never create a `derived` / `computed` whose only job is to check whether a slot exists. Use `hasNamedSlot`, `hasSlotOrProp` or `isPropPresent` in the template or JSX. It may exist when the slot feeds other reactive logic, like a class.
- Prefer `es-toolkit/compat` (`get`, `omit`, `isNil`, `take`, `last`, `clamp`, `debounce`, …) over hand-written loops and checks. Classes go through `cn` (`clsx` + `tailwind-merge`).
- Prefer a single object in `cn`, with fixed classes and dynamic classes as keys. Preserve class precedence and non-string class values; group dynamic values with `clsx` when needed to prevent duplicate keys from changing their order.

## `splitComponentProps` and `customProps`

`splitComponentProps` returns `componentProps` (the Bridge props) and `inheritedAttrs` (native HTML attributes). Don't confuse `componentProps` with the `customProps` prop.

```ts
const { componentProps, inheritedAttrs } = splitComponentProps({
  props,
  bridgeKeys: buttonBridgeKeys,
});

const { merged, entry: bridgeButton } = useBridgeUIComponent({
  libDefaults,
  props: componentProps,
  componentName: "Button",
});

const customProps = derived(() => {
  return merged.customProps;
});
```

- `componentProps` feeds `useBridgeUIComponent` and `useBridgeUIMergedRegistryClasses`. `customProps` (from `merged`) feeds `mergePartBind` for each part (`root`, `input`, `icon`, …). `inheritedAttrs` goes to the root or the input.
- Vue: the same contract, with `split.value.componentProps` and `merged.value.customProps`.
- Vue: a prop that the provider can set is `undefined` in `withDefaults`, and its default goes in the `libDefaults` of the composable. Vue casts a missing boolean to `false`, which would win over the provider.
- Aliases are fine when needed (`{ componentProps: selectMerged }`).
- `*BridgeKeys` always includes `"customProps"` when the component exposes it.

## Sizes

There are two size scales. Don't add size keys a component doesn't ship (ToggleGroup and Pagination only have `sm` / `md` / `lg`).

- **Control scale**: Label, FormField, Checkbox, Radio, Switch, Button, Badge, ToggleGroup, Pagination, OtpField. The height follows the FormField container (`2xs` → `2xl`: 24 / 28 / 32 / 36 / 40 / 44 / 48px) and the text follows the Label scale (`2xs`, `xs`, `xs`, `sm`, `sm`, `base`, `lg`).
- **Typography scale**: Text, Heading and Link map 1:1 to Tailwind (`md` = `text-base`).

## Adapters

Ready-made adapters (date, icon, i18n) live in [Bridge-UI/adapters](https://github.com/Bridge-UI/adapters). This repo only keeps the contracts in `@bridge-ui/core/Adapters` and the `use*Adapter` hooks and composables.

- Never add adapter libraries (date libs, icon sets, i18n, TipTap) as peers of react / vue.
- Tailwind classes used by adapters are named `bridge-*` classes in the `theme.css` of react / vue.
- A change to an adapter contract or a `bridge-*` class needs a release of `@bridge-ui/adapters` after the core release.
