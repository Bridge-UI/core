# Workflow

## Commits

- Use `git cz`, as `type(scope): subject`, with the scope always present, in kebab-case (`select`, `list-item`, `core`, `examples`). `git cz` needs a TTY: without one, drive it through a pty.
- Split mixed changes into logical commits (fix, refactor, style, docs). The body says why, not which files.

## Pull requests

- Titles use `[Type]: Subject`: `[Fix]: DataTable dark header contrast inside cards`, `[Feature]: …`, `[Refactor]: …`.

## Before finishing

- Check the changed files against the rules that apply.
- Versioned files (`docs/`, `.rules/`, README) never mention private projects that other contributors can't access.
