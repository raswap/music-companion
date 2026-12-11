# Pitch tape

Status: built

## Purpose

The sur meter shows the singer where they are this instant. The pitch
tape shows where they have just been: the last ten seconds of their
pitch as a line across the raga's swaras, so a slide, a waver or a note
that never settled can be seen after it is sung (PRD section 7.3). This
spec moves the tape onto the theme and the two languages, and takes its
drawing logic out of the component.

## Acceptance criteria

The line.

- AC1: The tape shows the singer's pitch over the last 10 seconds as
  one line. The newest reading is at the right edge and the line moves
  left as time passes. A reading older than 10 seconds is not drawn.
- AC2: Height is pitch, measured in cents from the singer's Sa, on an
  even scale from 700 cents below Sa at the bottom to 1500 cents above
  it at the top. A reading beyond either end is drawn at that edge, so
  the line never leaves the tape.
- AC3: Where the singer was silent the line has a gap. It is never
  joined across a silence.
- AC4: When listening stops the line is cleared. With no readings the
  tape shows the grid alone.

The grid.

- AC5: There is one horizontal grid line for each of the twelve swara
  positions in each saptak that falls within the range in AC2.
- AC6: A line for a swara the raga allows is solid. A Sa line is drawn
  in the `tape-sa` colour and the other allowed lines in
  `tape-allowed`.
- AC7: A line for a swara the raga does not allow is dashed and drawn
  in `tape-varjit`, so the singer can see a varjit swara being touched.
- AC8: Each allowed line carries the swara's label at its left end,
  written in the script of the language
  ([swara-script.md](swara-script.md)): "Ga" and "Ma♯" in English, "ग"
  and "म" with its stroke above in Hindi. The labels stand in a column
  at the left that the grid lines start after, each level with its own
  line, so the line below a komal swara is not mistaken for the grid
  line. Varjit lines carry no label.
- AC9: Changing the raga redraws the grid for the new raga at once.

The theme.

- AC10: The line is drawn in `tape-line`. Every colour the tape draws
  with, and the typeface and size of its labels, come from the theme's
  tokens, so the tape follows the raga's colours when the raga changes.
- AC11: The drawing is sharp on a high-density screen: the canvas is
  drawn at the device's pixel ratio.

For everyone.

- AC12: The tape is one image named "Pitch over the last 10 seconds"
  ("पिछले 10 सेकंड का सुर" in Hindi), following the language in use.
  It is not a live region: the sur meter does the announcing.
- AC13: At a viewport 390 pixels wide the whole tape is visible and the
  page does not scroll sideways.

## States and edge cases

- Before listening has ever started the tape shows the grid alone.
- Changing Sa while listening moves the readings that follow. Readings
  already on the tape stay where they were drawn.
- The line is the instantaneous reading, like the dial. The 200 ms hold
  applies only to the raga alert.
- The tape does not stop for `prefers-reduced-motion`: its movement is
  the data, not decoration.
- The labels are set in the figures face in English and in the text
  face in Hindi: the figures face has no Devanagari.

## Out of scope

- Pausing the tape, scrolling back, zooming, or changing the 10 seconds
  or the range.
- Recording or saving what was sung. No audio leaves the device, and
  none is kept.
- Colouring the line by intonation.
- Drawing less often than every audio frame, and budgets for how long a
  draw may take. Both are to-do items under "Detection quality" and
  "Code health".
- Where the tape sits on the page and how tall it is. The three column
  layout has its own spec; until then it keeps its place under the dial.

## How it is built

- Pure helpers work out what to draw, in fractions of the tape's width
  and height: the grid lines for a raga, and the line's points for a
  history and a moment in time. They are unit-tested without a canvas.
- A hook in the feature draws them on the canvas whenever the history,
  the raga or the size changes. The component only places the canvas
  and gives it its name.
- The helpers use array methods, not loop statements: the tape is drawn
  once per audio frame from a few hundred points, which is not the
  per-sample audio path that hard rule 10 exempts.
