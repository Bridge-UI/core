# Types

Rules for the `{camelCaseComponent}.types.ts` file of each component (`avatar.types.ts`).

## Order

1. Empty `*Overrides` interfaces, one per line, sorted by line length (ties alphabetical).
2. Every other interface in alphabetical order (`*Callbacks` / `*Emits`, `*Classes`, `*CustomProps`, `*OwnProps`, `*Slots`, …).
3. The final `*Props` type, always last, through `MergeHtmlProps`.

```ts
export interface ModalBlurOverrides {}
export interface ModalSizeOverrides {}
export interface ModalAlignOverrides {}
export interface ModalScrollOverrides {}
export interface ModalTransitionOverrides {}

export interface ModalClasses { ... }
export interface ModalOwnProps { ... }
export interface ModalSlots { ... }

export type ModalProps = MergeHtmlProps<
  ModalOwnProps,
  HTMLAttributes<HTMLDivElement>
>;
```

- Callbacks and slots join the merge when needed: `MergeHtmlProps<SelectOwnProps & SelectCallbacks & { slots?: SelectSlots }, InputHTMLAttributes<HTMLInputElement>>`.
- Polymorphic components use a union discriminated by `as`, one `MergeHtmlProps` per element (Button).
- Design tokens use `MergeProps<CoreToken, XxxOverrides>`.

## JSDoc

- Every field of `*OwnProps`, `*Classes`, `*CustomProps`, `*Slots`, `*Callbacks` and `*Emits` has a `/** … */`, with `@default` for defaults and `@internal` for internal props.
- Fields are alphabetical (ESLint).
- Public JSDoc never names third-party UI libraries (see [docs.md](docs.md)).

```ts
/**
 * The size of the avatar.
 *
 * @default "md"
 */
size?: MergeProps<AvatarSize, AvatarSizeOverrides>;
```

## `*CustomProps`

Compound components expose extra props per internal part through `{Component}CustomProps` and a `customProps?: {Component}CustomProps` prop on `*OwnProps`.

- Keys are the parts (`root`, `input`, `icon`, `startIcon`, …), alphabetical.
- Extend the interface when the component inherits the chrome of another (`TextFieldCustomProps extends FormFieldCustomProps`).

## React and Vue

| Aspect | React                                  | Vue                             |
| ------ | -------------------------------------- | ------------------------------- |
| Events | `*Callbacks` (`onChange`, `onOpen`, …) | `*Emits` with tuples            |
| Slots  | `ReactNode` on a `slots` prop          | `Slot<...>` interfaces          |
| Select | `value` / `onChange`                   | `modelValue` + `multiple` union |
