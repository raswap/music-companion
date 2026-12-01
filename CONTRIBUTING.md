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

When DRY and YAGNI pull in different directions, prefer the simpler code
and note the duplication in the pull request.

## Before opening a pull request

```bash
pnpm typecheck
pnpm lint            # includes the 500-line limit
pnpm test            # unit tests
pnpm build
pnpm e2e             # browser tests against the build
pnpm check:detection # detection accuracy simulation (needs ffmpeg)
```

CI runs the same commands on every pull request and on `main`, and deploys
`main` to GitHub Pages only when all of them pass.

## Tests

- Pure logic in `src/music/` and sample selection gets unit tests next to
  the code (`*.test.ts`).
- User-visible flows get a browser test in `e2e/`, driven by a generated
  recording played as the microphone.
- A bug fix comes with a test that fails without it.
