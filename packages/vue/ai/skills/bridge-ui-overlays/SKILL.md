---
name: bridge-ui-overlays
description: >-
  Bridge UI Vue overlays and imperative actions — Modal, Drawer, Menu, Popover, Tooltip,
  Snackbar, useModalAction, useDialogAction, useDrawerAction, useSnackbarAction,
  BridgeUIHosts. Use when opening layers or toast/dialog flows.
---

# Bridge UI (Vue) — overlays & actions

Do **not** invent APIs. Copy examples from `.ai/docs/components/{Component}.md`.

## Binding

Overlays: **`v-model`**. Modal/Drawer body: **`Card`** (no `ModalCard`).

## Start here

| Need              | Doc                                        |
| ----------------- | ------------------------------------------ |
| Modal             | `.ai/docs/components/Modal.md`             |
| Drawer            | `.ai/docs/components/Drawer.md`            |
| Menu              | `.ai/docs/components/Menu.md`              |
| Popover           | `.ai/docs/components/Popover.md`           |
| Tooltip           | `.ai/docs/components/Tooltip.md`           |
| Snackbar          | `.ai/docs/components/Snackbar.md`          |
| useModalAction    | `.ai/docs/components/useModalAction.md`    |
| useDialogAction   | `.ai/docs/components/useDialogAction.md`   |
| useDrawerAction   | `.ai/docs/components/useDrawerAction.md`   |
| useSnackbarAction | `.ai/docs/components/useSnackbarAction.md` |
| Breakpoints       | `.ai/docs/components/useBreakpoint.md`     |

## Hard rules

1. Mount `BridgeUIHosts` before using action hooks.
2. `align` on Modal applies on all breakpoints — use `useBreakpoint` for mobile bottom sheets (keep the reactive object; do not destructure helpers).
3. Menu panel children are real components (`List` / `ListItem`, etc.). Docs may show a local `MenuContent` helper — that is **not** a Bridge export.
4. Use `Popover` (not `Menu`) for forms, filters or rich content in a floating panel — `Menu` is for action lists and captures arrow keys.
5. Match action `open` option shapes to the `use*Action` docs. Escape closes the top nested layer only.
6. Ask yes / no with `await dialog.confirm()` and inform with `await dialog.alert()` instead of tracking the answer by hand. A dialog action `onClick` that returns a promise keeps the dialog open, with loading, until it settles; returning `false` keeps it open.
7. Guard unsaved changes with `beforeClose` on Modal / Drawer, and close from inside the content with `useModalClose().requestClose`, which goes through the guard.
8. For layers opened over each other (a drawer, then a confirm), set `stackEffect` (`cascade`, `hide`, `blur`) on the panel that goes below, or once in `components.Modal` / `components.Drawer` `defaultProps`. The default `dim` keeps it in place.
9. Snackbars close with a sideways swipe on touch screens. Turn it off (`:swipe-to-close="false"`) on a snackbar that has to be answered, and set `duration` to `false` there too. For a bottom sheet, use a Modal with `align="bottom-center"` and `swipe-to-close`, or a Drawer with `placement="bottom"` and `swipe-to-close`; the swipe goes through `beforeClose` with the reason `"swipe"`.
