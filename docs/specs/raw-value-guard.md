# Raw value guard

Status: agreed

## Purpose

Every visual value in the app is a named token
([ARCHITECTURE.md](../ARCHITECTURE.md), "Design tokens"). Review alone
will not keep hex colours and pixel numbers out of pages, features and
kit components, so a check does it on every pull request. This is the
"CI guard" of UI kit step 4c.

## Acceptance criteria

What is reported, in any scanned file:

- AC1: A hex colour of 3, 4, 6 or 8 digits (`#fff`, `#241c16`,
  `#241c16cc`) is reported.
- AC2: A colour function with literal numbers (`rgb(36 28 22)`,
  `rgba(0, 0, 0, 0.4)`, `hsl(...)`, `oklch(...)`) is reported.
- AC3: A length in pixels (`11px`, `0.5px`) is reported.
- AC4: A Tailwind arbitrary value (`text-[13px]`, `bg-[#241c16]`,
  `w-[calc(100%-2rem)]`) is reported, once, as an arbitrary value and not
  again for the hex colour or pixel length inside it.
- AC5: Each finding gives the 1-based line number, the kind of value and
  the value itself.

What is not reported:

- AC6: Token utilities and scale utilities (`text-primary`, `h-control`,
  `px-6`, `translate-y-px`, `w-1/2`), note names (`C#3`), percentages and
  unitless numbers.

Which files are scanned:

- AC7: Files ending in `.ts`, `.tsx` or `.css` under `src/pages/`,
  `src/features/` and `src/components/` are scanned. Test files
  (`*.test.ts`, `*.test.tsx`) and everything else, including `src/app/`
  where the tokens are defined, are not.

The list of old files:

- AC8: Findings in a file on the legacy list are not reported.
- AC9: A file on the legacy list that has no findings, or no longer
  exists, is reported as stale, so the list can only shrink.

The command:

- AC10: `pnpm check:tokens` prints one line per finding as
  `path:line  kind  value`, then each stale entry, and exits with a
  non-zero status if there is any of either. With nothing to report it
  exits with status zero. CI runs it on every pull request.

## States and edge cases

- The guard reads text, not syntax: a raw value inside a comment is
  reported too. Reword the comment.
- Several raw values on one line give one finding each.
- There is no per-line opt-out. A file is either clean or on the legacy
  list.

## Out of scope

- Lengths in other units (`rem`, `em`) outside arbitrary values, and
  plain numbers passed to canvas or SVG drawing calls. Review covers
  these.
- Tailwind arbitrary variants (`[&_svg]:size-4`) and arbitrary
  properties.
- Checking that a utility class names a token that exists. Tailwind
  already drops unknown classes, and the default palette is removed in
  `theme.css`.
