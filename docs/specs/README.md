# Specs

One file per feature, named after it (`sur-meter.md`, `raga-card.md`).
A spec says exactly what the feature does, in statements that can be
tested. It is written and agreed before the code (hard rule 6 in
[CONTRIBUTING.md](../../CONTRIBUTING.md)), and the tests are written from
it before the code as well (hard rule 7).

How a spec relates to the other documents:

| Document | Answers |
| --- | --- |
| [PRD.md](../PRD.md) | What the product needs and why |
| [DESIGN.md](../DESIGN.md) | What the screen looks like |
| A spec in this folder | What one feature does, criterion by criterion |
| [ARCHITECTURE.md](../ARCHITECTURE.md) | Where its code lives |

## When one is needed

Whenever a change adds or alters what the app does. Not for a refactor, a
move, a dependency update or documentation.

Features built before this rule have no spec. Write one the next time
the feature's behaviour changes, covering what it does at that point; do
not write specs for code nobody is changing.

## Template

Keep it to one screen. If it does not fit, the feature is too big for one
pull request: split it.

```markdown
# <Feature name>

Status: draft | agreed | built

## Purpose

Two or three sentences: who needs this and what for. Link the PRD
section.

## Acceptance criteria

Numbered, each one a single observable fact that a test can prove.

- AC1: Given <situation>, when <action or input>, then <what is seen or
  returned>.
- AC2: ...

## States and edge cases

Silence, bad input, missing permission, slow device, reduced motion:
whatever applies. Each either has a criterion above or is named here as
deliberately unhandled.

## Out of scope

What this feature does not do, so nobody builds it by accident.
```

## Rules for criteria

- **Observable.** "The alert names the swara to use instead", not "the
  hint logic is correct".
- **One fact each.** If it contains "and", it is probably two criteria.
- **No implementation.** Name what happens, not the function or
  component that makes it happen.
- **Numbers come from the source of truth.** Refer to the thresholds in
  `src/domain` or the tokens in `theme.css` by name; do not copy values.
- **Stable numbering.** A dropped criterion keeps its number and is
  marked removed, so test names stay meaningful.
