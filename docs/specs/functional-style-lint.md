# Functional style lint

Status: agreed

## Purpose

Hard rules 8 and 9 in [CONTRIBUTING.md](../../CONTRIBUTING.md) ask for
functional code: no loop statements, no `switch`, and closed sets of
values written as enum objects in a `constants` folder. This check makes
lint fail when new code breaks them, so review does not have to catch
it.

An **enum object** here is an object literal whose keys are all
`UPPER_SNAKE_CASE` and whose values are all string literals, for example
`{ IN_TUNE: 'IN_TUNE', OFF: 'OFF' }`. It may also spread another enum
object.

## Acceptance criteria

- AC1: Each `for`, `for...in`, `for...of`, `while` and `do...while`
  statement is reported.
- AC2: Each `switch` statement is reported.
- AC3: Array methods (`map`, `filter`, `reduce`, `forEach` and the like)
  and lookup tables are not reported.
- AC4: An enum object declared in a file that is not inside a folder
  named `constants` is reported. `src/constants/intonation.ts` and
  `src/features/sur-meter/constants/meter.ts` are fine;
  `src/features/sur-meter/helpers/meter.ts` and a lone `constants.ts`
  are not.
- AC5: An enum member whose value is not exactly its key is reported:
  `IN_TUNE: 'in-tune'` and `IN_TUNE: 'INTUNE'` are, `IN_TUNE: 'IN_TUNE'`
  is not.
- AC6: An object with any key that is not `UPPER_SNAKE_CASE`, or any
  value that is not a string literal, is not an enum object and is not
  reported by AC4 or AC5, wherever it is declared.
- AC7: `pnpm lint` reports all of the above as errors. Files written
  before the rule are listed in `.oxlintrc.json` with the loop and
  `switch` checks switched off; the list only shrinks.

## States and edge cases

- The checks read syntax, not text: the word `for` in a string or a
  comment is not reported.
- Recursion is not checked.
- The legacy list covers loops and `switch` only. No existing file has an
  enum object, so AC4 and AC5 apply everywhere from the start.

## Out of scope

- Mutation (`let`, `push`, assignment to a property). Review covers it.
- Turning existing string-literal union types into enum objects. That is
  a to-do of its own.
- Checking that a string literal elsewhere in the code should have been
  an enum member.
