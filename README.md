# Music Companion

A browser-based practice companion for Hindustani classical vocal students.
It plays a tanpura drone at your chosen Sa, listens through the microphone,
detects the swara you are singing in real time, shows how far you are from
the ideal pitch in cents, and warns when you sing a note that is varjit
(forbidden) in the raga. The proof of concept supports ragas Yaman and Todi.

See [docs/PRD.md](docs/PRD.md) for the full product requirements and
[docs/TODO.md](docs/TODO.md) for open work in priority order.

## Stack

- React 19, Vite, TypeScript
- Web Audio API with an AudioWorklet for microphone capture
- [Pitchy](https://github.com/ianprime0509/pitchy) (MIT) for pitch detection
- Vitest for unit tests, oxlint for linting

## Getting started

```bash
pnpm install
pnpm dev
```

Open the printed URL in Chrome, Safari or Firefox. Press **Start listening**
and allow microphone access. Press **Play** under Tanpura for the drone.

Other scripts:

```bash
pnpm test            # unit tests
pnpm typecheck       # tsc
pnpm lint            # oxlint, including the 500-line file limit
pnpm build           # production build to dist/
pnpm e2e             # browser tests against the build (run pnpm build first)
pnpm check:detection # detection accuracy simulation (needs ffmpeg)
```

Engineering rules (500-line file limit, SOLID, DRY, YAGNI) are in
[CONTRIBUTING.md](CONTRIBUTING.md). The folder structure, import rules and
UI kit are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## CI and deployment

GitHub Actions runs three jobs on every pull request and on `main`:
typecheck, lint, unit tests and build; browser integration tests in headless
Chromium with a generated recording as the microphone; and the detection
accuracy simulation. When all three pass on `main`, the build is deployed to
GitHub Pages at `https://raswap.github.io/music-companion/`.

## Project layout

```
src/
  app/          Shell: entry point and global styles
  pages/        Screens; today only the practice page
  features/     Sur meter, pitch tape, tanpura, microphone, raga, Sa
  services/     Global engines: audio context, microphone capture, pitch detection
  hooks/        Global hooks, such as the pitch hook
  domain/       Pure music theory: swaras, Sa, ragas, note stabilizer
public/tanpura/ Recorded tanpura loops and their licences
e2e/            Browser integration tests
scripts/        Sample tooling and the detection experiment
docs/           Product requirements, architecture, to-do list, research, recording guide
```

Each page and feature is imported only through its `index.ts`. The layers,
import rules and UI kit are defined in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). `domain/` has no browser
dependencies and is fully unit tested.

## How swara detection works

1. The AudioWorklet in `src/audio/worklets/capture-processor.ts` slices the mic
   stream into 2048-sample frames every 512 samples (about 11 ms at 48 kHz).
2. `PitchDetector` runs Pitchy's McLeod pitch method on each frame and gates
   out silence, low-clarity frames and frequencies outside the vocal range.
3. `frequencyToSwara` converts the frequency to cents above Sa and snaps to the
   nearest just-intonation swara, returning the swara, saptak and deviation.
4. `classify` grades the reading as in tune, slightly off, off, or out of raga.
5. `NoteStabilizer` requires a swara to be held for 200 ms before an
   out-of-raga warning fires, so meend and gamak do not trigger false alarms.

## Local tanpura playground

Real multi-key tanpura recordings that are free to listen to but carry no
redistribution licence (for example the Raga Junglism sets) can be used for
development on your own machine without committing them:

```bash
node scripts/fetch-local-tanpura.mjs   # needs ffmpeg
pnpm dev
```

The script downloads the first two minutes of each recording listed in
`scripts/local-tanpura-sets.json`, cuts a normalised excerpt, measures its Sa
and writes `public/tanpura/local/manifest.json`. That folder is gitignored.
When the manifest exists the app lists each set in the Instrument dropdown
and picks the nearest key automatically, so the pitch shift never exceeds
half a semitone. Do not ship these files: ask the author for a licence first.

## Privacy

All audio processing happens in the browser. Nothing is recorded or sent to
a server.

## Licence

Copyright (c) 2026 raswap. All rights reserved; see [LICENSE](LICENSE). The
code is published for viewing and evaluation only. The bundled tanpura
recordings are CC0 and listed in
[public/tanpura/LICENSES.md](public/tanpura/LICENSES.md).
