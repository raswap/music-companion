# Architecture

The structure of the app, agreed in December 2026. The files are in this
layout; the remaining work (the UI kit) is under "Migration" at the end
and in `docs/TODO.md`.

## Layers

Four layers. Each may import only from the layers below it.

| Layer | What it is | May import |
| --- | --- | --- |
| `app` | The shell: entry point, theme, providers, routing when needed | pages, global |
| `pages` | A screen. Lays out features and wires them together | features, global |
| `features` | One thing the singer uses on a screen: sur meter, pitch tape, tanpura | global |
| global | `components`, `services`, `hooks`, `helpers`, `constants`, `types`, `domain` | other global code |

Pages never import other pages, and features never import other features.
When two features must cooperate, the page connects them. Example: the
practice page takes the pitch reading, asks the raga rules whether the
held note is varjit, and passes the result to the sur meter and the raga
alert.

A **feature** has product meaning. A **component** is a UI building block
with none: a button, a slider, a text style. Features are built from
components.

## Folder layout

```
src/
  app/                  Shell: main.tsx, theme, providers, global styles

  pages/
    practice/           The practice screen (the only page today)

  features/
    sur-meter/          The dial: swara, cents needle and intonation state
    pitch-tape/         Scrolling pitch history
    tanpura/            Drone player and its controls
    microphone/         Input device picker and level meter
    raga/               Raga selector and out-of-raga alert
    sa/                 Sa selector
    sargam-ladder/      The raga's swaras as a ladder, current one lit
    language/           The switch between English and Hindi

  components/           Global UI kit (shadcn/ui): Button, SelectField,
                        SliderField, Panel, Text, Heading, ...
  services/             Global engines: microphone capture, pitch
                        detection, audio context, languages (i18n)
  hooks/                Global hooks, such as the pitch hook that feeds
                        both the sur meter and the pitch tape
  helpers/              Global pure functions, such as saved settings
  constants/            Enum objects shared across features
  types/                Types shared across features
  domain/               Music theory: swaras, Sa, ragas, note stabilizer
  assets/               Content, not code. `locales/` holds every message
                        of the app, one JSON file per language
```

## Inside a page or a feature

Every page and feature is a standalone library with the same internal
shape. Create a subfolder only when there is something to put in it.

```
features/tanpura/
  index.ts        The only public entry point
  components/     React components specific to this feature
  hooks/          React state and effects specific to this feature
  services/       Stateful engines and I/O; no React
  helpers/        Pure functions
  constants/      Enum objects: closed sets of named values
  data/           Static data, such as the sample registry
  types.ts        This feature's types
```

| Kind | Rule of thumb |
| --- | --- |
| component | Renders. Gets data through props or a hook. Holds no logic: see hard rule 11 in CONTRIBUTING.md |
| hook | Connects a service or state to React |
| service | Owns a resource (audio node, stream, timer). Plain TypeScript, testable without React |
| helper | Pure function: same input, same output, no side effects |
| constant | An enum object and the type derived from it. No logic. See hard rule 8 in CONTRIBUTING.md |
| types | Shapes shared by the files above |

Unit tests and styles sit next to the file they belong to.

**Promotion rule.** Code starts inside the feature that needs it. It moves
to the global level only when a second feature needs it, never in
anticipation.

## Imports

Each page, feature and UI component is imported **only through its index**,
as if it were a package:

```ts
import { Tanpura, useTanpura } from '@/features/tanpura' // yes
import { SampleLoop } from '@/features/tanpura/services/sample-loop' // no: lint error
```

- `@/` is an alias for `src/`. Use it to cross a boundary; use relative
  paths inside a page or feature.
- An index exports only what other code needs. Internal helpers,
  components and types stay unexported.
- Subfolders inside a page or feature are one level deep
  (`components/`, `hooks/`, ...), so a relative import never needs
  `../../`. Lint rejects a relative import that climbs two levels.
- Global modules follow the same idea: `@/domain`, `@/constants`,
  `@/services/microphone` and the other service folders expose an index;
  a global hook is imported by its file, for example `@/hooks/usePitch`.
- The layer table above and the index-only rule are enforced by lint
  (`no-restricted-imports`), so a violation fails CI.

## UI kit

- The kit is **shadcn/ui**: component source lives in `src/components/`, is
  ours to change, and is built on Base UI primitives and styled with
  Tailwind 4. The warm dark palette, type scale and spacing are theme
  tokens defined in `src/app/`.
- **Pages and features do not use raw HTML elements**, not even for text.
  Layout, typography and controls come from `@/components`. The one
  exception is a drawing surface (`<canvas>`, `<svg>`) inside the feature
  component that owns it.
- **The browser's own element first.** Where an HTML element does the
  whole job and can be styled with tokens, the kit component wraps it
  and costs nothing: `Select` is a `<select>` (and opens the phone's
  own picker), `Collapsible` is a `<details>`. A Base UI primitive is
  for what HTML cannot do or cannot be styled to the design: the
  segmented control, the tabs, the slider. Measured in December 2026,
  Base UI's select would have added 33 kB gzipped for a list of four.
- Inside the kit, each component is one file in `src/components/ui/`
  and `src/components/index.ts` is the only way in. To add one, run
  `pnpm dlx shadcn@latest add <name>` (settings are in
  `components.json`), then make it ours: replace every raw value and
  default Tailwind colour with a token, import `cn` from `../lib/cn`
  and drop the `cn` package the tool installs, keep only the variants a
  feature needs today, and export it from the index.
- `cn` joins class names and resolves conflicts, so a caller's
  `className` overrides a kit default. It has to be told about token
  names Tailwind does not ship; a test fails when one is missing.
- Tailwind's reset is on, and there is no other global stylesheet: the
  theme file styles the page itself (colour scheme, background, text
  colour and font) from tokens, and everything else is the kit's
  classes.
- Only `src/components/` imports the primitive library (lint rejects it
  elsewhere). Everything else goes through the kit, so the primitives
  stay swappable.
- Add kit components when a feature needs them, a few per pull request.
- What the practice screen looks like, region by region and state by
  state, is in [DESIGN.md](DESIGN.md).
- Chosen over Mantine for long-term control: no forced migrations, a
  design system we own, and a kit that matches the index-only module
  rule. The cost is Tailwind as a dependency and owning the component
  code.

## Design tokens

Every visual value in the app is a named token. Tokens are defined once,
in `src/app/theme.css`, using Tailwind 4's `@theme static` block, which
turns each token into both a CSS variable and a utility class. That file
is the single source of truth; this section defines what must be in it and
how it is used, and does not repeat the values.

**The theme is "Rang"** (colour): flat blocks of saturated colour on deep
aubergine, sharp corners with only pills rounded, hard offset shadows for
raised layers, and a large display face for the swara, shown in Latin and
Devanagari. The accent belongs to the raga: `primary` and `secondary` are
dusk rose and marigold for Yaman and swap to turmeric and rose for Todi.
The practice page sets `data-raga` on `<html>` and the theme file
redefines those tokens per raga, so no component knows which raga is
active. Type is Yatra One for display and Hind for text, self-hosted so
the app makes no third-party requests and works offline.

| Category | Tokens | Notes |
| --- | --- | --- |
| Colour, surfaces | `background`, `foreground`, `card`, `card-foreground`, `popover`, `popover-foreground`, `muted`, `muted-foreground`, `border`, `input`, `ring` | shadcn/ui's names, so kit components work unchanged |
| Colour, actions | `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `accent`, `accent-foreground`, `destructive`, `destructive-foreground` | `primary` is the warm gold used for active controls |
| Colour, intonation | `in-tune`, `slightly-off`, `out-of-raga`, each with a `-foreground` and a `-subtle` background | The app's own semantic colours; never use raw green, amber or red |
| Colour, pitch tape | `tape-line`, `tape-sa`, `tape-allowed` | Read by the canvas from CSS variables; the labels use `muted-foreground` |
| Typography | Font families `sans`, `mono`, `display`; a size scale from `xs` to `5xl` with paired line heights; weights `regular`, `medium`, `semibold`; letter spacing for headings | `display` is for the large swara readout; `mono` uses tabular figures for cents and hertz |
| Spacing | One 4-pixel-based scale for padding, margin and gap | Tailwind's default scale, kept as is |
| Sizing | Content widths (`page`), control heights (`control-sm`, `control`, `control-lg`), touch target minimum | Controls are at least 44 px tall on touch screens |
| Radius | `sm`, `md`, `lg`, `xl`, `full` | Panels use `xl`, controls `md`, pills `full` |
| Shadows | `sm`, `md`, `lg`, plus `glow-in-tune` and `glow-out-of-raga` | Glows mark intonation state on the sur meter |
| Borders | Widths `hairline` and `thick` | |
| Motion | Durations `fast`, `base`, `slow`; easings `standard`, `emphasized` | Honour `prefers-reduced-motion` |
| Layering | `z-base`, `z-sticky`, `z-overlay`, `z-toast` | No ad-hoc `z-index` numbers |
| Breakpoints | `sm`, `md`, `lg` | Phone first |

Rules:

- **Name by role, not by look.** `text-muted-foreground`, not
  `text-stone-400`. Components must still make sense if the palette
  changes.
- **No raw values in pages, features or kit components:** no hex colours,
  no pixel numbers, no Tailwind arbitrary values such as `text-[13px]` or
  `bg-[#241c16]`. If a value is missing, add a token. `pnpm check:tokens`
  enforces this in CI ([spec](specs/raw-value-guard.md)), and no file
  is exempt.
- **Canvas and SVG read tokens** through CSS variables, so drawings follow
  the theme.
- **One theme today, dark.** Tokens are semantic so that a light theme can
  be added later by redefining variables, without touching components. Do
  not build the light theme until it is asked for.
- **Contrast:** body text meets WCAG AA against its surface, and
  intonation is never signalled by colour alone (the label and the alert
  text carry it too).

A token only becomes a utility class if its name starts with a namespace
Tailwind knows: `--transition-duration-fast` gives `duration-fast`, while
`--duration-fast` would be a variable and nothing more. A test in
`src/app/theme.test.ts` fails for a token outside the known namespaces.

A new raga gets its colours by adding one `:root[data-raga='<id>']` block
to the theme file.

## Text and languages

The interface is in English and Hindi ([spec](specs/i18n.md)), using
i18next and react-i18next.

- **No text in components.** Everything the singer reads or a screen
  reader speaks is a message. Lint enforces it
  ([spec](specs/interface-text-lint.md)), and no component is exempt.
- **The messages are an asset: one JSON file per language**,
  `src/assets/locales/en.json` and `hi.json`, each with the same groups:

  ```json
  {
    "practice": { "startListening": "Start listening" },
    "language": { "label": "Language" }
  }
  ```

  A group belongs to a page, a feature or a subject several features
  share. The files are imported into the app, never fetched, so both
  languages work offline. This is the one thing a feature does not own:
  all the Hindi can be read and corrected in one place.
- **A component asks for a message by group and name.**
  `const say = useMessages('practice')` and then
  `say('startListening')`. A group or a name that does not exist is a
  type error, because TypeScript reads the keys of `en.json`.
- **Message names are camelCase**, and a place for a value is written
  `{{swara}}`. A sentence is one message, never pieces joined in code.
- **Helpers return data, not words:** the name of the message and the
  values for its places. Only a component or a hook calls `say`. When
  a view needs several messages put together, a hook in the feature's
  `hooks/` does it (`useMeterWords`), so the component only places the
  words.
- **Messages about the music are shared.** Swara and saptak names are
  the `music` group, and `src/domain` has `SWARA_NAME` and
  `SAPTAK_NAME` to find a name from the domain's ids.
- `src/services/i18n/` owns the i18next instance, the choice of
  language and where it is saved. Nothing else imports i18next.
  `src/hooks/useMessages.ts` is the only file that imports
  react-i18next.
- `src/hooks/useLanguage.ts` gives a component the current language
  and the function that changes it.
- A unit test compares the two files and fails when they differ in
  their groups, their messages or a message's places.

## State

State lives in hooks, owned by the feature that uses it; shared readings
come from global hooks. The app does not use Redux and should not adopt it
until several features need to read and write the same state.

If that day comes, the convention is: a `store/` folder inside each
feature with `actions.ts`, `reducer.ts` and `selectors.ts`, exported
through the feature's index, and a global `src/store/` that combines the
reducers.

## Where the original files went

| Before the restructure | Now |
| --- | --- |
| `src/main.tsx`, `src/index.css` | `src/app/` |
| `src/App.tsx`, `src/App.css` | `src/pages/practice/` (layout, plus `hooks/useHeldVarjit` for the cross-feature wiring) |
| `src/music/*` | `src/domain/` |
| `src/audio/audio-context.ts` | `src/services/audio-context/` |
| `src/audio/mic.ts`, `src/audio/worklets/*` | `src/services/microphone/` |
| `src/audio/pitch-detector.ts` | `src/services/pitch-detection/` |
| `src/hooks/usePitch.ts` | `src/hooks/` |
| `src/audio/tanpura.ts`, `src/hooks/useTanpura.ts`, `TanpuraControls` | `src/features/tanpura/`, split into types, data, helpers, services (player, sample loop, synth drone, local samples), hook and controls; the controls since replaced by `Tanpura` with its string board |
| `SwaraDisplay`, `CentsMeter` | `src/features/sur-meter/`, since replaced by the `SurMeter` dial |
| `PitchTape` | `src/features/pitch-tape/` |
| `MicSelector`, `InputLevel` | `src/features/microphone/`, since replaced by `MicSettings` and `LevelMeter` |
| `RagaSelector`, `RagaAlert` | `src/features/raga/` |
| `SaSelector` | `src/features/sa/`, since replaced by `SaControl` |

## Migration

One small pull request per step, each leaving `main` working:

1. Done: `@/` path alias and the import lint rules.
2. Done: pure file moves into the layout above, with an index per page
   and feature. No behaviour change.
3. Done: the tanpura feature is split by responsibility, each feature
   owns its saved settings, and the cross-feature wiring lives in the
   practice page's hooks.
4. Done: Tailwind and shadcn/ui setup, with every token category from
   "Design tokens" defined in `src/app/theme.css`, the kit set up with
   Button, Heading and Text, and a CI guard against raw values.
5. Done: kit components and one feature at a time moved onto them,
   removing raw HTML elements and the global stylesheet.
