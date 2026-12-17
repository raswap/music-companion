# Practice layout

Status: built

## Purpose

The singer watches the dial, the ladder and the tape while singing
(PRD section 7). On a wide screen today the page is one column 928
pixels wide and 2220 pixels tall, so at 1280 by 800 the tape is below
the fold and the tanpura two screens down. This spec puts the practice
page into the three columns of [DESIGN.md](../DESIGN.md) ("Regions") on
wide screens, keeps one column on phones, and moves the page's own
markup onto the kit. Every feature keeps its own look; only where each
one sits changes.

## Acceptance criteria

Wide screens, from the `lg` breakpoint (1024 pixels) up.

- AC1: Under the header, the page is three columns side by side: the
  sargam ladder on the left; the sur meter in the centre, with under it
  the listen button and the input level, the listen alert and the
  microphone settings; on the right the raga card, then the pitch tape,
  then the Sa control, then the tanpura.
- AC2: The three columns start at the same height. The ladder column is
  as wide as the ladder, the centre column is as wide as the dial up to
  its token width, and the right column takes the rest. The dial is
  centred between the ladder, with its rail, and the raga card: the
  space on either side of it is the same.
- AC3: At a viewport of 1280 by 800, without scrolling, the singer sees
  the whole ladder, the whole dial with the line under it, the listen
  button and the whole pitch tape.
- AC4: The page is no wider than the `page` content width and is
  centred.

Below `lg`.

- AC5: The page is one column, in this order: the header, the raga
  card, the sargam ladder, the sur meter, the listen button with the
  input level, the listen alert, the microphone settings, the pitch
  tape, the Sa control, the tanpura. From `md` the ladder stands beside
  the dial, as today.
- AC6: Below `md` the listen button is as wide as the row beside the
  input level. From `md` the listen button is centred under the dial,
  with the input level centred under the button.

At every width.

- AC7: The privacy line is at the foot of the page, under everything
  else.
- AC8: Keyboard focus moves in the same order at every width, the
  order of AC5: the language switch, the raga tabs, the listen button,
  the microphone settings, the Sa control, the tanpura. On a wide
  screen this goes from the raga tabs at the top right to the listen
  button in the centre: the raga is chosen before listening starts.
- AC9: The page has a main landmark, a banner for the header and a
  content information landmark for the privacy line.
- AC10: The page does not scroll sideways at 390, 768, 1024 and 1280
  pixels wide, in English and in Hindi, in Yaman and in Todi.
- AC11: Nothing moves while singing: the stable-layout tests
  ([stable-layout.md](stable-layout.md)) pass at 390, 1024 and 1280
  pixels wide.

## States and edge cases

- Resizing the window across `lg` moves the regions. That is the
  singer's own act, not a state change, so it is allowed.
- The raga card is narrower in the right column, so its description
  wraps over more lines. It is measured in both languages for AC3; if
  it pushes the tape below the fold at 1280 by 800, the card's wide
  form is what changes, in this work.
- The Sa control and the tanpura are taller than the centre column, so
  on a wide screen the right column is the longest and the page
  scrolls for them. They are set before singing, not watched.
- Reduced motion changes nothing here: the layout has no motion of its
  own.

## Out of scope

- The tanpura as a compact strip on phones (DESIGN.md, "Phone"), and
  moving the listen button to the foot of the phone layout. Both are
  changes to a feature, not to where it sits; each needs its own spec.
- A layout between `md` and `lg` other than the one column of AC5.
- Turning on Tailwind's base reset and deleting the old stylesheets,
  which is the next step in the to-do list.

## How it is built

- The page is a CSS grid with named areas, one set for below `lg` and
  one from `lg`. The features are placed into areas; their order in the
  document is the order of AC5, which is also the focus order of AC8.
- The kit's `Stack` gains a choice of element, so the page can be a
  `main` with a `header` and a `footer` without raw HTML. The page's old
  classes (`.app`, `.app-header`, `.feedback`, `.controls`, `.row`)
  and their styles go.
- It lands as two pull requests, each leaving the page working: the
  kit's landmarks; then the grid on the page, with its browser tests.
