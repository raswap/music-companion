# Stable layout

Status: agreed

## Purpose

While the singer sings, the screen jumps. The line beside the dial, the
hint under it and the raga alert each appear and vanish many times a
second, and every time they do, the dial, the listen button and the
pitch tape move. Measured on `main` over one 19-second loop of the test
singer, Chromium reports 208 layout shifts on a phone and 309 on a
desktop, a cumulative layout shift of 1.12 at both widths. Google
counts above 0.25 as poor and under 0.1 as good. The dial moves by 38
pixels, the listen button sits at eight different heights and the pitch
tape at three.

A practice tool is read at a glance, mid-phrase. Nothing may move
except what is showing the music. This spec sets the rule, the
measurement that enforces it, and what each feature changes to meet it.
The rules themselves are in [DESIGN.md](../DESIGN.md) under "Layout
rules".

## Acceptance criteria

The measurement.

- AC1: Over one full loop of the test singer, with listening on, the
  page's cumulative layout shift is at most 0.01, at a viewport 390
  pixels wide and at one 1280 pixels wide, in Yaman and in Todi. A
  browser test measures it with the browser's own `layout-shift`
  entries and fails above that.
- AC2: Over the same loop the dial, the listen button and the pitch
  tape each stay at one position on the page.

The sur meter.

- AC3: The line beside the dial that gives the frequency and the saptak
  keeps its place and its height in every state. With no reading it is
  empty.
- AC4: Under the dial there is one line of fixed height, tall enough
  for the longest hint and the longest alert in either language at 390
  pixels wide. It shows the hint, or the raga alert, or nothing. The
  page hands the alert to the sur meter to show there, as
  [DESIGN.md](../DESIGN.md) describes ("Line under the dial").
- AC5: Everything inside the dial (the swara in both scripts, the cents
  value and the pill) is laid over the dial's fixed square, so a longer
  label or a missing cents value moves nothing outside it.

The raga alert.

- AC6: The alert is shown in the sur meter's line under the dial and
  takes no space of its own on the page. It is still announced
  (`role="alert"`).

The sargam ladder.

- AC7: The eight blocks of the raga never move or change size. The
  block for a varjit swara is not put among them: it is drawn in a
  strip kept for it alongside the ladder (below the row on a phone,
  beside the column from `md` up), level with the gap between its two
  neighbours. The strip is there in every state.

The listen button's row.

- AC8: The row with the listen button keeps its height whether or not
  the input level is showing.

## States and edge cases

- A change the singer makes on purpose may move things: choosing the
  raga or the language, opening a control. The browser does not count a
  shift within half a second of a tap or a key, and neither does the
  test.
- Reserving a line that is often empty costs height on a phone: about
  64 pixels under the dial and 20 beside it. That is the price of a
  dial that stays still.
- The pitch tape's line moves, and the needle, the tick ring and the
  lit ladder block change. None of that is layout: they are drawn or
  transformed inside boxes that do not change.

## Out of scope

- The three column layout and where each region sits. This spec holds
  each region still wherever it is.
- The tanpura, microphone and Sa controls. They are not yet on the kit
  and do not change while the singer sings; each meets these rules when
  it is moved.
- Layout shift while the page first loads.
