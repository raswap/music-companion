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
