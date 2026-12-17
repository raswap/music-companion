# Component logic lint

Status: agreed

## Purpose

Hard rule 11 in [CONTRIBUTING.md](../../CONTRIBUTING.md) says a `.tsx`
file holds no logic: calculations live in helpers and React state and
effects in hooks. A tool cannot tell every kind of logic from markup,
but it can catch the plain cases, so they never reach review. This is
that check.

## Acceptance criteria

All criteria are about `.tsx` files. Three rules, each with its own
message, so a finding says where the code belongs.

**`component-logic/no-react-hook`: state and effects go in a hook.**

- AC1: Importing one of React's own hooks from `react` is reported, at
  the name imported: `useState`, `useEffect`, `useLayoutEffect`,
  `useMemo`, `useCallback`, `useRef`, `useReducer`,
  `useSyncExternalStore`, `useImperativeHandle`, `useTransition`,
  `useDeferredValue`, `useContext`.
- AC2: `useId` is not reported: a component needs it to tie a label to
  its control, and it holds no state. A hook of our own (`usePitch`,
  `useMessages`) is not reported, wherever it is imported from.

**`component-logic/components-only`: other functions go in a helper.**

- AC3: A function declared at the top of the file whose name does not
  start with a capital letter is reported, whether written with
  `function` or as an arrow function in a `const`.
- AC4: A component (a name starting with a capital letter) is not
  reported, and neither is a `const` that is not a function, such as a
  table of class names.

**`component-logic/no-computation`: working things out goes in a helper.**

- AC5: Arithmetic is reported: the operators `+`, `-`, `*`, `/`, `%`
  and `**` between two values, and any use of `Math`.
- AC6: Searching, sorting, filtering and folding a collection are
  reported: calls to `filter`, `find`, `findIndex`, `findLast`,
  `findLastIndex`, `includes`, `indexOf`, `some`, `every`, `reduce`,
  `reduceRight`, `sort`, `toSorted`, `flatMap` and `forEach`.
- AC7: Formatting a value is reported: calls to `toFixed`,
  `toPrecision`, `toLocaleString`, `toUpperCase`, `toLowerCase`,
  `replace`, `replaceAll`, `slice`, `substring`, `split`, `join`,
  `trim`, `padStart` and `padEnd`.
- AC8: What a component is for is not reported: `map` over a list, a
  comparison (`===`, `>`, `<`), `&&`, `||`, `??`, `? :`, a negative
  number (`-1`), a call to a helper or a hook, and a template literal.

Where it applies.

- AC9: `pnpm lint` applies the three rules to every `.tsx` file. Test
  files are not checked. Components written before the rule are listed
  in `.oxlintrc.json` with the three rules off. A file comes off the
  list when its logic has moved, and none is ever added. The list
  emptied in December 2026, when the microphone moved: no file has the
  rules off, and adding one fails the unit tests.
- AC10: A file on that list that no longer breaks any of the three
  rules fails the unit tests, so the list cannot go stale.

## States and edge cases

- A handler written inline is part of the component it is in, so the
  same rules apply to its body.
- The check reads names. A method of our own called `find` or `join`
  would be reported too; rename it or move the call into a helper.

## Out of scope

- Telling a lookup table of class names (allowed) from one of text or
  data (not allowed). Text is caught by the interface text rule; data is
  for review.
- `if` statements, and how long a component is.
- Deciding that a helper is well named or a hook well shaped.
