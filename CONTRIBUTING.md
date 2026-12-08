# Engineering rules

These rules apply to every change, whoever or whatever writes it. Where
code lives, how modules import each other and which UI kit to use are
defined in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), which is equally
binding.

## Hard rules

1. **No source file over 500 lines.** Enforced by the `max-lines` lint rule,
   which fails CI. When a file approaches the limit, split it by
   responsibility; do not raise the limit or disable the rule.
2. **SOLID.**
   - *Single responsibility:* one reason to change per module. Keep the
     layers and the component, hook, service and helper roles from the
     architecture document apart; do not mix them.
   - *Open/closed:* add a raga, a recording or an instrument by adding data
     (`ragas.ts`, the sample registry), not by editing the code that
     consumes it.
   - *Liskov substitution:* anything implementing an interface (for example
     a tanpura voice) must work wherever that interface is used, with no
     type checks at the call site.
   - *Interface segregation:* keep props, options and hook results small
     and specific; do not pass a whole settings object to code that needs
     one field.
   - *Dependency inversion:* components depend on hooks and plain data,
     never on `AudioContext` or engine classes directly.
3. **DRY.** One source of truth for every fact and every piece of logic:
   the swara table, the raga definitions, the sample registry, shared
   helpers in `scripts/lib/`. No copy-paste. Extract on the second real
   use, not in anticipation of one.
4. **YAGNI.** Build what the PRD or `docs/TODO.md` asks for now. No
   speculative options, flags, abstractions or parameters "for later", and
   delete code that is no longer used.

5. **Small, reviewable pull requests.** One concern per pull request, and
   at most 400 changed lines (added plus deleted), not counting the
   lockfile, Markdown or binary files. Enforced by the "Pull request size"
   check in CI. To stay under it:
   - separate moves and renames from behaviour changes;
   - separate refactoring from features;
   - land a large feature as a series of pull requests that each leave
     `main` working;
   - put research notes and documentation in their own pull request when
     they are not needed to review the code.

   A reviewer should be able to read a pull request in one sitting and
   say what it does in a sentence. The description says what changed and
   why, and how it was checked.

6. **Spec first** (spec-driven development). Behaviour is written down
   and agreed before it is built.
   - A change that adds or alters what the app does starts with a spec in
     `docs/specs/`, following [docs/specs/README.md](docs/specs/README.md):
     the purpose, numbered acceptance criteria that can each be tested,
     the states and edge cases, and what is out of scope.
   - The PRD says what the product needs and `docs/DESIGN.md` says what
     it looks like. A spec says exactly what one feature does.
   - A small change carries its spec in the same pull request, as the
     first commit. A large feature gets its spec agreed in a pull request
     of its own before any code.
   - When behaviour changes later, the spec changes first, in the same
     pull request. Code and spec that disagree are a bug in one of them.
   - No spec is needed for a refactor, a move, a dependency update or
     documentation: nothing the app does changes.

7. **Tests first** (test-driven development). Red, green, refactor.
   - Turn an acceptance criterion into a test, run it and see it fail
     for the right reason, write the least code that makes it pass, then
     tidy with the tests green.
   - Every acceptance criterion has at least one test, and the test's
     name starts with the criterion it proves, for example
     `it('AC3: a held varjit swara raises the alert', ...)`.
   - The pull request shows the order: the commit with the failing tests
     comes before the commit with the code, or the description quotes
     the failing output.
   - A bug fix starts with a test that reproduces the bug.
   - A refactor adds no tests and changes none; the existing ones must
     stay green throughout.

8. **Functional style.** Code is small pure functions and data, not
   statements that steer control flow.
   - No loop statements: no `for`, `for...in`, `for...of`, `while` or
     `do...while`. Use `map`, `filter`, `reduce`, `flatMap`, `some`,
     `every`, `forEach`, or a function from the utility library.
   - No `switch`. Choose by lookup: a table keyed by an enum object and
     typed `Record<TheEnum, ...>`, so a missing case is a compile error.
     The same goes for a chain of `if` that compares one value against
     several constants.
   - A closed set of values is an **enum object**, with its type derived
     from it:

     ```ts
     export const INTONATION = {
       IN_TUNE: 'IN_TUNE',
       OUT_OF_RAGA: 'OUT_OF_RAGA',
     } as const
     export type Intonation = (typeof INTONATION)[keyof typeof INTONATION]
     ```

     Keys are `UPPER_SNAKE_CASE` and each value is exactly its key.
     Refer to a member by name (`INTONATION.IN_TUNE`); never retype the
     string. TypeScript's own `enum` keyword is not used.
   - Enum objects live in a `constants/` folder, laid out like helpers
     and services: inside the page or feature that owns them, and in
     `src/constants/` once a second feature needs them.
   - Text shown to the singer is never an enum value. It comes from a
     lookup table keyed by the enum.
   - Enforced by lint ([spec](docs/specs/functional-style-lint.md)).
     Files written before the rule are listed in `.oxlintrc.json` with
     the loop and `switch` checks off. Take a file off the list when you
     change it; never add one.

9. **One utility library: es-toolkit.** Use it for collection, object,
   number and string helpers (`keyBy`, `groupBy`, `clamp`, `sum`, `uniq`
   and so on) instead of writing them by hand. A plain array method is
   fine when it says the same thing as clearly. Import the functions by
   name from `es-toolkit`, so only what is used is bundled. Do not add
   lodash or a second utility library.

10. **Know the cost.** Time and memory are part of correctness.
    - Every algorithm states its cost. A function that does more than a
      fixed amount of work (it walks a collection, sorts, searches or
      calls itself) says so in its doc comment, in big-O terms, and says
      what `n` is:

      ```ts
      /**
       * The ladder's blocks from the lower Sa up.
       * Time: O(n log n) in the raga's swaras, for the sort. Space: O(n).
       */
      ```

      A function that does a fixed amount of work needs no such line.
    - Choose the cheapest approach that stays simple, and say so when a
      cheaper one was passed over for clarity.
    - No accidental quadratic work. No linear search (`find`,
      `includes`, `indexOf`, `filter`) inside a pass over the same data:
      build a `Map` or a `Set` first, or use `keyBy` or `groupBy`. No
      rebuilding an array or an object on every step of a `reduce`.
    - Data bounded by the music (twelve swaras, one raga's scale) still
      states its cost, but is not worth optimising: clarity wins there.
    - The audio path, meaning code that runs for every sample or every
      audio frame, must not allocate per sample. It may use loop
      statements over typed arrays. This is the one standing exception
      to rule 8: a function call per sample and garbage collection are
      both audible. It covers the capture worklet, the pitch detector,
      the synth drone and the sample loop.
    - A tool cannot prove a complexity class. What is enforced: lint
      rejects a spread accumulator in `reduce`, and fails when a
      function that walks a collection, sorts or recurses has no cost
      line ([spec](docs/specs/cost-comment-lint.md)). Whether the stated
      cost is right is for review. CI measurements of the paths where
      input grows are in the to-do list (section 2a).

11. **No logic in components.** A `.tsx` file says what is on screen. It
    does not work anything out.
    - A component may: call hooks and helpers and use what they return;
      lay out elements; render a ready list with `map`; show or hide
      with `&&` or `? :` on a value it was given; pick class names from
      a lookup table keyed by a state; and hand an event's value to a
      handler.
    - Everything else lives elsewhere:
      - calculations, formatting, searching, sorting and filtering go
        in a **helper** (a pure function in `helpers/`);
      - React state, effects, refs and memoisation go in a **hook** in
        `hooks/`. A component never calls `useState`, `useEffect`,
        `useMemo`, `useRef`, `useReducer` or `useCallback` itself; it
        calls the hook that does;
      - a lookup table of anything other than class names goes in the
        messages (text), a constant or a helper (data).
    - A component file holds components and nothing else: no other
      functions.
    - Class names stay with the component. They are how it looks, and a
      helper that returned them would have to know the styling.
    - Helpers are this project's utilities, with es-toolkit as the
      library (rule 9). There is no separate `utils/` folder.
    - Why: logic in a helper or a hook is tested without rendering
      anything, reused without copying, and read without markup around
      it.
    - Enforced by lint for the plain cases
      ([spec](docs/specs/component-logic-lint.md)): one of React's own
      hooks, a function that is not a component, arithmetic, and
      searching, sorting or formatting. Components written before the
      rule are listed in `.oxlintrc.json` with the checks off; take a
      file off the list when you move its logic, and never add one.
      The rest, such as a lookup table of data, is for review.

When DRY and YAGNI pull in different directions, prefer the simpler code
and note the duplication in the pull request.

## Before opening a pull request

```bash
pnpm typecheck
pnpm lint            # includes the 500-line limit; a warning fails it too
pnpm check:tokens    # no hex colours, pixel values or arbitrary Tailwind values
pnpm test            # unit tests
pnpm build
pnpm e2e             # browser tests against the build
pnpm check:detection # detection accuracy simulation
```

CI runs the same commands on every pull request and on `main`, and deploys
`main` to GitHub Pages only when all of them pass.

## Security

CI runs these on every pull request and on `main`:

- **Dependency audit** (`pnpm audit --audit-level=high`): fails on a known
  high or critical vulnerability anywhere in the lockfile, and blocks the
  deploy.
- **Dependency review:** fails a pull request that introduces a dependency
  with a known high or critical vulnerability.
- **CodeQL:** static analysis of the TypeScript and JavaScript sources with
  the extended security queries, also run weekly. Findings appear under
  the repository's Security tab.
- **Dependabot** opens weekly pull requests for dependency and action
  updates.

Rules for contributors:

- Never commit secrets, tokens or personal data. The app has no backend
  and needs none.
- No audio leaves the device (PRD section 8). Do not add network calls
  that carry microphone data or anything derived from it.
- Add a dependency only when it earns its place, and check its licence
  (MIT or Apache 2.0 preferred, no GPL) and maintenance first.
- Workflows keep least-privilege `permissions` and do not persist
  credentials in checkouts.

## Tests

Written before the code they cover (hard rule 7). Which kind of test
proves a criterion:

- Pure logic (anything in `src/domain/`, helpers, sample selection) gets
  a unit test next to the code (`*.test.ts`).
- What the singer sees or does gets a browser test in `e2e/`, driven by a
  generated recording played as the microphone.
- How something looks is checked by its visible state in a browser test
  (the label, the role, the state attribute), not by pixel values. Add a
  screenshot to the pull request for the reviewer.
