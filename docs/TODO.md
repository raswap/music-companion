# To-do list

Open work for the Music Companion PoC, in priority order within each
section. Each item links to the document that explains it. Tick items off
here as they land. Last updated: 1 December 2026.

Legend: **P1** blocks real practice or student testing, **P2** needed for
the PoC's success metrics, **P3** improvement, **Later** beyond the PoC.

## 1. Hearing the singer over the tanpura (P1)

Background and numbers: [drone-bleed-research.md](drone-bleed-research.md).

- [ ] Show "use headphones for best results" next to the tanpura controls,
      with the tip to keep the built-in mic as input.
- [ ] Stopgap string gate: ignore Sa and Pa readings that are no louder than
      the measured bleed, so the drone is not shown as the singer in pauses.
- [x] Relabel the "Cancel tanpura bleed" switch honestly: plain browser echo
      cancellation does not cancel Web Audio output in Chrome. Specified in
      [specs/microphone.md](specs/microphone.md), AC11 and AC12.
- [ ] Bleed subtraction in the detector: feed the tanpura output into the
      capture worklet as a second input, learn the bleed transfer when the
      tanpura starts and whenever no voice is present, subtract before pitch
      detection. Port from `scripts/experiments/drone-bleed.mjs`.
- [ ] Try `echoCancellation: "all"` in Chrome 141+ behind a guard that falls
      back if the track ends or goes silent within a second; explain the
      macOS System Audio Recording permission.
- [ ] Real-hardware test on a MacBook with speakers at three volumes; record
      the results in the research doc.

## 2. Getting it to students (P1)

- [ ] Merge pull request #1 into `main`.
- [x] GitHub Actions: typecheck, lint, unit tests, build, browser
      integration tests and the detection simulation on every pull request.
- [ ] Switch on GitHub Pages (Settings, Pages, source "GitHub Actions") so
      the deploy job can publish `main`.
- [ ] Offline support: service worker that caches the app shell and the
      tanpura files after first load (PRD section 8).
- [ ] Short "how to practise with this" page for students: allow the mic,
      pick the input device, set Sa, headphones.
- [ ] Pilot: five students from the guru's class use it for a week and rate
      it (PRD section 10). Prepare a five-question feedback form.

## 2-i. Hindi interface (P1)

Spec: [specs/i18n.md](specs/i18n.md). Comes before the remaining
features, so each one is built in both languages from the start.

- [x] Agree the spec and the fixed Hindi terms in it.
- [x] Foundation: i18next set up with typed message names, the choice
      of language (the saved choice, else the browser's), the `lang`
      attribute, and the practice page's own text as the first messages.
- [x] The unit test that both languages have the same messages, with
      the same places (AC12).
- [x] The language switch on the practice page, with the browser tests
      for switching while listening, Hindi at 390 pixels and no network
      request.
- [x] The messages as an asset: one JSON file per language in
      `src/assets/locales/`, grouped by feature, in place of a
      `messages/` folder in each feature.
- [x] Lint: fail on interface text written straight into a component
      ([spec](specs/interface-text-lint.md)). The components not yet
      converted are on its legacy list in `.oxlintrc.json`.
- [ ] Global messages for the music: swara names, saptak names, raga
      names, thaats, times of day, descriptions and hints. The raga
      definitions lose their prose.
- [x] Swara and saptak names as the `music` group of the locale files.
- [x] The sur meter in both languages, with its logic out of the
      component (hard rule 11).
- [x] The sargam ladder in both languages, with its logic out of the
      component.
- [x] The raga card in both languages, with its logic out of the
      component: raga names, thaats, times of day and descriptions as
      music messages.
- [x] The raga alert on the kit and in both languages, as one sentence
      with places (spec: [specs/raga-card.md](specs/raga-card.md)).
- [x] The raga card on the practice page in place of the drop-down,
      with the raga's colours.
- [x] The raga definitions lose their `name`, `thaat`, `description`
      and `hints` text, and the swara table its `name`: all of it is in
      the locale files now. Raga names, thaats, times of day,
      descriptions and hints come with the raga card.
- [ ] Every later feature is built in both languages as it moves onto
      the kit.

## 2-ii. A screen that holds still (P1)

Spec: [specs/stable-layout.md](specs/stable-layout.md); the rules are in
[DESIGN.md](DESIGN.md) under "Layout rules". Measured on `main`: a
cumulative layout shift of 1.12 over one loop of singing.

- [x] Agree the spec.
- [x] A browser test that watches where layout puts the dial, its two
      lines, what is inside it, the listen button and the tape through
      a loop of singing, and fails if any of them moves.
- [x] Sur meter: the line beside the dial and the line under it keep
      their place; the raga alert is shown in the line under the dial;
      the swara, the cents value and the pill have fixed places inside
      the dial.
- [x] The listen button's row keeps its height.
- [x] Sargam ladder: the varjit block in its own strip, so the eight
      blocks never move.
- [x] The input level: its label keeps one width and its bar is scaled
      with a transform, where it used to animate `width`.
- [x] The cents value in a box of fixed width, so it does not slide as
      it gains or loses a digit.
- [x] The browser test for the whole budget: cumulative layout shift at
      most 0.01 over a loop (AC1), on a phone and a desktop, in Yaman
      and Todi. Measured after the fixes: zero shifts.

## 2a. Code health (P2)

Rules: [CONTRIBUTING.md](../CONTRIBUTING.md). Target structure and UI kit:
[ARCHITECTURE.md](ARCHITECTURE.md).

- [x] Restructure step 1: `@/` path alias and import lint rules.
- [x] Restructure step 2: move files into pages, features and global
      folders with an index each. No behaviour change.
- [x] Restructure step 3: split the tanpura engine; move cross-feature
      wiring from `App.tsx` into the practice page.
- [x] UI kit step 4a: Tailwind and all design tokens (colour, typography,
      spacing, sizing, radius, shadows, motion, layering) in
      `src/app/theme.css`, with the "Rang" theme values.
- [x] UI kit step 4b: shadcn/ui setup and the first kit components
      (Button, Text, Heading), used by the page header and the listen
      button.
- [x] UI kit step 4c: CI guard against hex colours, pixel values and
      Tailwind arbitrary values in pages, features and kit components
      (`pnpm check:tokens`). Its legacy list is empty since the practice
      page's grid (December 2026).
- [x] UI kit step 5: one feature at a time moved onto the kit and the
      "Rang bold" design in [DESIGN.md](DESIGN.md), until no raw HTML
      elements remain in pages and features. One pull request each,
      starting from a spec in `docs/specs/` and its failing tests:
  - [x] Sur meter as the dial, with the paused, silent, in-tune,
        slightly-off, off and out-of-raga states. Spec:
        [specs/sur-meter.md](specs/sur-meter.md).
  - [x] Sargam ladder, a new feature; the practice page tells it which
        swara is lit. Spec: [specs/sargam-ladder.md](specs/sargam-ladder.md).
  - [x] Raga card: tabs, aroha, avaroha, vadi and samvadi, and the
        raga's colours on the page. Spec:
        [specs/raga-card.md](specs/raga-card.md). Done so far: each
        raga's time of day, the Tabs kit component, the card in both
        languages, the card on the practice page with the raga's
        colours, and the alert on the kit.
  - [x] Pitch tape restyled, reading its colours from the tokens, in
        both languages and with its drawing logic out of the
        component. Spec: [specs/pitch-tape.md](specs/pitch-tape.md).
  - [x] Tanpura with the string board, on the kit and in both
        languages, with a loading state. Spec:
        [specs/tanpura.md](specs/tanpura.md).
  - [x] Sa control on the kit, in both languages, saved across
        visits. Spec: [specs/sa.md](specs/sa.md).
  - [x] Microphone controls on the kit, in both languages. Spec:
        [specs/microphone.md](specs/microphone.md).
  - [x] Swara labels in Devanagari when the interface is in Hindi:
        raga card, pitch tape, tanpura. Spec:
        [specs/swara-script.md](specs/swara-script.md).
  - [x] Practice page layout: three columns on wide screens, one
        column below the `lg` breakpoint. Spec:
        [specs/practice-layout.md](specs/practice-layout.md).
  - [x] Turn on Tailwind's base reset and delete the old stylesheets.
- [x] DRY: the "read a saved setting, fall back on error, write it back"
      pattern was repeated for raga, tanpura settings, microphone device and
      echo cancellation. Now one helper, `src/helpers/saved-setting.ts`.
- [ ] DRY: `scripts/experiments/drone-bleed.mjs` re-implements audio
      decoding and the detector settings that exist in `scripts/lib/` and
      `src/services/`. Share them when the subtraction is ported into the app.
- [ ] YAGNI: remove exports nothing uses (for example `isAudioSupported`)
      and review `Raga` fields the app does not read yet (aroha, avaroha,
      vadi, samvadi) against the phrase-rules item below. The raga card
      in DESIGN.md will read all four.
- [x] SOLID: the page component owned persistence, raga state and varjit
      detection as well as layout. Persistence now lives in each feature's
      hook and varjit detection in the practice page's `useHeldVarjit`.
- [ ] Functional style (hard rule 8): 20 files written before the rule
      still have loops, and `mic.ts` a `switch`. They are listed in
      `.oxlintrc.json`. Convert them a few per pull request and take each
      off the list. The per-sample audio loops (capture worklet, pitch
      detector, synth drone, sample loop) stay as loops under hard rule
      10; move those four to a list of their own with that reason.
- [ ] Know the cost (hard rule 10): measure in CI what lint cannot see.
      A `pnpm check:perf` with, for each path where input grows, a
      scaling test (run it on n and on 10n and fail if the time grows
      faster than its stated cost allows) and a time budget: one pitch
      detection frame, and drawing the pitch tape from a full history.
      Add a size budget for the script bundle. Spec first.
- [x] Know the cost (hard rule 10): a lint rule fails when a function
      that walks a collection, sorts or recurses has no "Time: ...
      Space: ..." line ([spec](specs/cost-comment-lint.md)), and every
      such function in `src/` and the lint tooling has one.
- [ ] Cost comment lint: its spec says the browser tests are not
      checked, but the rule only skips `*.test.*` files, so it does
      check `e2e/*.spec.ts`. Decide which is right and make them agree
      (a test that reproduces it first).
- [ ] Know the cost (hard rule 10): add the cost line to the 16
      functions in the three files still exempt in `.oxlintrc.json`: the
      drone-bleed experiment, the tanpura audio script library and the
      test singer.
- [x] No logic in components (hard rule 11): lint rules for `.tsx`
      files ([spec](specs/component-logic-lint.md)). They fail on one
      of React's own hooks, a function that is not a component,
      arithmetic, and searching, sorting or formatting. The eleven
      components that break them today are on a legacy list in
      `.oxlintrc.json`.
- [ ] No logic in components (hard rule 11): move what is there today.
      Known cases: the decibel sum in the input level, the stray arc in
      the dial, the saptak wording in the sur meter, the raga lookup in
      the raga card and selector, the shift wording and first-string
      list in the tanpura controls, the drawing effect in the pitch
      tape, and the state and memo in the practice page. The lint's
      legacy list is empty since the microphone moved (December 2026);
      what lint cannot see, such as a lookup table of data, is for review.
- [ ] Enum objects (hard rule 8): closed sets still written as string
      unions, such as the saptak names and the swara forms, become enum
      objects in `constants/` folders. The swara ids need a decision:
      `r` and `R` differ only by case, so they cannot be
      `UPPER_SNAKE_CASE` keys as they are.
- [ ] Browser tests cover Chromium only; add Firefox and WebKit page-load
      checks when cross-browser work starts.

## 2b. Security (P2)

Pipeline checks are described in [CONTRIBUTING.md](../CONTRIBUTING.md).

- [ ] In the repository settings, turn on secret scanning with push
      protection, and Dependabot alerts (Settings, Code security).
- [x] Protect `main`: a ruleset requires a pull request, the seven CI
      checks to pass and the branch to be up to date before merging, and
      blocks force pushes and deletion (Settings, Rules, Rulesets).
- [ ] Add a Content-Security-Policy meta tag that limits the app to its own
      origin (scripts, worklet, audio files), then verify in all browsers.
- [ ] Pin third-party actions to commit SHAs once Dependabot is managing
      them.

## 3. Detection quality (P2)

- [ ] Accuracy harness: run the detector over recordings of a trained singer
      with annotated swaras and report the score. Target is 90% (PRD section
      10). Candidate material: the CC BY alap and bandish recordings by
      sankalp on Freesound, listed in
      [tanpura-samples-research.md](tanpura-samples-research.md).
- [ ] Tune the clarity threshold, silence gate and the 200 ms hold against
      real singing, including meend and gamak (PRD section 11).
- [ ] Measure end-to-end latency from voice to display; target about 100 ms
      (PRD section 8). The bleed-subtraction frame adds roughly 40 ms.
- [ ] Stop re-rendering React on every audio frame. Matters on phones. The
      pitch tape's part is in the tape redesign below.
- [ ] Noise gate for traffic and fan noise (PRD section 11).
- [ ] Fallback or clear message for browsers without AudioWorklet.

## 4. Tanpura sound (P2)

Background: [tanpura-samples-research.md](tanpura-samples-research.md),
[recording-guide/](recording-guide/README.md).

- [ ] Email George Howlett (Raga Junglism) for permission to bundle the
      12-key Sa-Pa and Sa-Ma sets, with credit. Until then they stay in the
      gitignored local playground.
- [ ] Studio session following the recording guide: per-string samples and
      loops in four keys, with a written rights agreement.
- [ ] Sampler engine: play per-string samples from a sequencer so pluck
      tempo, pattern (5-beat, 6-beat) and first-string tuning become
      controls and there is no loop seam. Depends on the studio session.
- [ ] First-string choice with the bundled recordings: Ma and Ni currently
      change the sound only for the synth and the local Sa-Ma set. Either
      hide the option when no matching recording exists or say so.
- [ ] Replace the three bundled MP3s, cut from Freesound previews, with cuts
      from the lossless originals (needs a free Freesound account).
- [ ] Optional: loop-length choice and a light room reverb.
- [ ] Parked: the GPL "Tambura" physical model. Timbre judged not good
      enough and the licence conflicts with a commercial product.

## 5. Ragas and feedback (P2 to P3)

- [ ] Confirm the just-intonation ratio table with the guru, in particular
      tivra Ma (45/32 or 64/45) and komal Ni (9/5 or 16/9).
- [ ] Aroha and avaroha checking and pakad recognition (PRD section 7.4).
      First case: Pa in Todi, which is skipped in aroha.
- [ ] More ragas: Bhupali, Bihag, Bhairav, Bageshree (PRD phase 2). Each is a
      definition plus hints in `src/domain/ragas.ts`.
- [ ] Pitch tape redesign: about an octave and a half at a time, following
      the voice up and down the saptaks; the line coloured by intonation;
      readable labels with saptak dots. Spec:
      [specs/pitch-tape.md](specs/pitch-tape.md). It also fixes the label
      overlap where swaras sit close together, which mattered most in
      Hindi (Todi's Re over Sa, Dha over Pa), and draws the tape on
      animation frames instead of on every React render.
- [ ] Session summary: time in tune, most frequent slips.

## 6. Browsers and devices (P2)

- [ ] Test Safari on macOS and iOS: audio start on user gesture, worklet
      loading, mic permission, device switching.
- [ ] Test Firefox desktop and Chrome on Android.
- [ ] Check the phone layout now that the mic and tanpura panels have grown.

## 7. Later phases (from the PRD)

- [ ] Voice companion: streaming speech-to-text, LLM and text-to-speech.
- [ ] Native mobile apps with native audio modules.
- [ ] Teacher dashboard, accounts, subscriptions.
- [ ] Automatic raga identification from free singing.

## 8. Project template

The rules here are meant to start other projects too. When the template
repository exists it carries:

- [ ] `CONTRIBUTING.md` with hard rules 1 to 11, `CLAUDE.md`, and the
      architecture document's layers, folder shape and import rules.
- [ ] The lint config with the import boundaries, the 500-line limit and
      the functional style plugin (`scripts/lint/`); the raw value guard.
- [ ] `es-toolkit` as the utility library.
- [ ] The spec template (`docs/specs/README.md`) and the pull request
      template.
- [ ] The CI and security workflows, and Dependabot.
- [ ] The agent skills in `.claude/skills/`.
- [ ] Tailwind, the token file and the shadcn/ui kit setup.

## Done

- [x] Project scaffold: pnpm, Vite, React, TypeScript, tests, lint.
- [x] Sa selection with fine tuning and capture from voice.
- [x] Real-time swara detection with saptak and cents deviation.
- [x] Ragas Yaman and Todi with out-of-raga hints; raga selector.
- [x] Feedback UI: swara readout, cents meter, 10-second pitch tape.
- [x] Microphone device selector and input level meter.
- [x] Tanpura with three CC0 recordings, octave-folded pitch shift,
      instrument selector, brightness control, synth fallback.
- [x] Sample tooling: Sa measurement and speech check
      (`scripts/sample-check.mjs`), local playground fetcher.
- [x] Research: open tanpura sources, how iTanpura sources its sound,
      studio recording guide, tanpura bleed into the microphone.
- [x] Pitch library licence confirmed (Pitchy, MIT).
- [x] Repository licence: all rights reserved, copyright raswap.
- [x] Engineering rules: 500-line file limit enforced by lint, SOLID, DRY,
      YAGNI (CONTRIBUTING.md, loaded by CLAUDE.md).
- [x] Engineering rules: spec first and tests first (CONTRIBUTING.md hard
      rules 6 and 7), with the spec template in `docs/specs/`.
- [x] Engineering rules: functional style and one utility library
      (CONTRIBUTING.md hard rules 8 and 9), enforced by lint.
- [x] Engineering rules: know the cost (CONTRIBUTING.md hard rule 10).
- [x] Browser integration tests (Playwright) and CI workflow.
- [x] Security checks in CI: dependency audit, dependency review, CodeQL,
      Dependabot updates.
