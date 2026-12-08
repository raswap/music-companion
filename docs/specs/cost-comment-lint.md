# Cost comment lint

Status: agreed

## Purpose

Hard rule 10 in [CONTRIBUTING.md](../../CONTRIBUTING.md) says every
algorithm states its time and space cost in its doc comment. A tool
cannot check that the stated cost is right, but it can check that the
line is there, so the question is never skipped. This is that check.

## Acceptance criteria

A **function** here is a function declaration, a function or arrow
function assigned to a top-level `const`, or a class method.

It **does more than a fixed amount of work** when its body, including
callbacks nested in it, has any of:

- a call to an iterating array method: `map`, `filter`, `reduce`,
  `reduceRight`, `forEach`, `find`, `findIndex`, `findLast`, `some`,
  `every`, `flatMap`, `sort`, `toSorted`, `matchAll`;
- a call to a function imported from `es-toolkit`, other than `clamp`;
- a loop statement;
- a call to itself.

The criteria:

- AC1: A function that does more than a fixed amount of work and has no
  comment directly above it is reported.
- AC2: It is also reported when the comment above it lacks either
  `Time: O(` or `Space: O(`.
- AC3: It is not reported when the comment directly above it contains
  both. The comment may be a block comment or a run of line comments,
  and may sit above `export`.
- AC4: A function that does a fixed amount of work is not reported,
  with or without a comment.
- AC5: Each function is reported at most once, however many iterating
  calls it contains.
- AC6: `pnpm lint` applies the check to `.ts` files under `src/` and
  `.mjs` files under `scripts/`. Components (`.tsx`), test files and the
  browser tests are not checked. Files written before the rule are
  exempt through the same list as the loop check until they are
  converted.

## States and edge cases

- The check reads the comment's text. It does not judge whether the
  stated cost is correct; review does.
- A callback passed inline belongs to the function it is written in, and
  needs no line of its own.
- Module-level data built with `map` and the like (a lookup table) is
  not a function and is not checked.

## Out of scope

- Functions stored as object properties.
- Deciding the cost automatically.
- Linear string methods (`includes`, `indexOf`, `split`, `join`): too
  common in fixed-size use to be a useful signal.
