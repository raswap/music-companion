# Music Companion

Practice companion for Hindustani vocal students: tanpura drone, real-time
swara detection, raga feedback. Product scope is in `docs/PRD.md`; open work
is in `docs/TODO.md`.

The engineering rules below are mandatory for every change:

@CONTRIBUTING.md

@docs/ARCHITECTURE.md

Notes for agents:

- Package manager is pnpm. Run the checks listed above before committing.
- Order of work for anything that changes behaviour: the spec in
  `docs/specs/`, then the failing tests, then the code. Commit them in
  that order.
- Work lands through small pull requests, one concern each. Never bundle
  unrelated changes to save a round trip.
- `public/tanpura/local/` is a gitignored development playground of
  recordings with no redistribution licence. Never commit or deploy it.
- Research notes live in `docs/`; update them when findings change.

Skills for agents live in `.claude/skills/`:

- `web-design-guidelines`: Vercel's Web Interface Guidelines, an audit
  of UI code against about a hundred rules (accessibility, focus,
  forms, animation, typography, touch, layout). Third party, MIT
  licence, copied unchanged; its `SKILL.md` pins the upstream commit
  and a checksum of the rules, and says how to update them. Run it over
  the files a pull request changes whenever the pull request touches a
  component or a style. It reads code and measures nothing, so it does
  not replace the browser tests. Where one of its rules disagrees with
  this project's documents (it asks for Title Case and curly quotes;
  this project writes sentence case), this project's documents win.
- `everyday-ui-pitfalls`: this project's own. The mistakes that really
  go wrong when building an interface (layout that jumps, animation
  that lags, text that does not fit, fonts, missing states, small
  screens, accessibility, CSS that fights back, drawings, speed), each
  with its cause, what to do and how to check. Read it before writing
  or changing any component, style or interface text, and when someone
  reports that the screen jumps, lags or looks wrong. When a new kind
  of mistake is found and fixed here, add it.
