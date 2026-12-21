# Pitch tape

Status: agreed

## Purpose

The sur meter shows the singer where they are this instant. The pitch
tape shows where they have just been: the last ten seconds of their
pitch as a line across the raga's swaras, so a slide, a waver or a note
that never settled can be seen after it is sung (PRD section 7.3).

This revision makes the tape readable and lets it follow the singer.
Measured in December 2026, it showed 2200 cents in 224 pixels, so
swaras a semitone apart were 10 pixels apart and their labels collided;
its labels had a contrast of 2.1:1; the pitch line ran through the
labels; and a student practising kharaj could not be shown below
mandra Ma♯. Now the tape shows about an octave and a half at a time,
follows the voice up and down the saptaks, and colours the line by
intonation, as the dial does.

## Acceptance criteria

The line.

- AC1: The tape shows the singer's pitch over the last 10 seconds as
  one line. The newest reading is at the right edge and the line moves
  left as time passes. A reading older than 10 seconds is not drawn.
- AC2: Height is pitch, in cents from the singer's Sa, on an even
  scale. The tape shows a window 1700 cents tall at a time, so swaras a
  semitone apart are at least 14 pixels apart.
- AC3: Where the singer was silent the line has a gap. It is never
  joined across a silence.
- AC4: When listening stops the line is cleared. With no readings the
  tape shows the grid alone.
- AC5: Each stretch of the line is coloured by the intonation of its
  reading, by the same rules as the dial: `in-tune` when in tune,
  `slightly-off` when slightly off or off, `out-of-raga` on a swara
  the raga does not allow.
- AC6: The line fades with age: a reading 10 seconds old is drawn at a
  quarter of the opacity of the newest. A dot in the newest reading's
  colour marks the newest reading.
- AC7: The line is never drawn in the label column.

Following the voice.

- AC8: Before any reading, the window runs from 300 cents below Sa to
  1400 cents above, about mandra Dha to taar Re. The swaras are tuned
  in just intonation, so mandra Dha (316 cents below) and taar Re (1404
  above) themselves fall just outside it.
- AC9: While a reading stays in the middle half of the window, the
  window does not move.
- AC10: When a reading that has been held for 150 milliseconds goes
  beyond the middle half, the window moves just far enough to bring it
  back to the edge of the middle half. A reading held for less than
  150 milliseconds never moves the window, so a glitch, an octave error
  or a breath does not.
- AC11: The window glides to its new place: for any move up to its own
  height it comes within 5 cents of it within 0.9 seconds, and it
  never goes past it. It moves the same at any frame rate.
- AC12: The window never shows below ati-mandra Sa (2400 cents below
  Sa) or above ati-taar Sa (2400 cents above). A reading beyond that is
  drawn at the tape's edge.
- AC13: In a silence the window stays where it is. When listening
  stops it goes back to where it started (AC8). Changing the raga or
  Sa does not move it.
- AC14: With `prefers-reduced-motion` set, the window does not glide.
  It jumps by half its height, in one step, only when a held reading
  comes within 150 cents of its top or bottom edge.

The grid.

- AC15: There is one horizontal line for each swara the raga allows,
  in every saptak the window shows. A Sa line is drawn in `tape-sa`
  and a little heavier; the others in `tape-allowed`. A swara the raga
  does not allow has no line: touching one shows in the line's colour
  (AC5).
- AC16: Each line carries the swara's label in a column at the left,
  level with its line, written in the script of the language
  ([swara-script.md](swara-script.md)), with the saptak marked as in
  Bhatkhande notation: one dot below for mandra, two for ati-mandra,
  one above for taar, two for ati-taar, none for madhya. Labels have a
  contrast of at least 4.5:1 against the tape.
- AC17: While there is a newest reading, the label of the swara
  nearest it is lit: in the line's colour, bold, with a bar at the
  column's edge. It takes no more room than an unlit label, so a
  neighbour a semitone away stays readable.
- AC18: Changing the raga redraws the grid for the new raga at once.

The theme.

- AC19: Every colour the tape draws with, and the typeface and size of
  its labels, come from the theme's tokens, so the tape follows the
  raga's colours when the raga changes.
- AC20: The drawing is sharp on a high-density screen: the canvas is
  drawn at the device's pixel ratio.

For everyone.

- AC21: The tape is one image named "Pitch over the last 10 seconds"
  ("पिछले 10 सेकंड का सुर" in Hindi), following the language in use.
  It is not a live region: the sur meter does the announcing.
- AC22: The tape is 16rem tall, from a token. At a viewport 390 pixels
  wide the whole tape is visible and the page does not scroll
  sideways, and at 1280 by 800 the practice layout's fold test
  ([practice-layout.md](practice-layout.md), AC3) still passes.
- AC23: Nothing outside the tape moves when the window does: the
  window moves inside the canvas ([stable-layout.md](stable-layout.md)).

## States and edge cases

- Before listening has ever started the tape shows the grid alone, in
  the window of AC8.
- Changing Sa while listening moves the readings that follow. Readings
  already on the tape stay where they were drawn.
- The line is the instantaneous reading, like the dial. The 150
  millisecond hold of AC10 decides only whether the window follows,
  not what is drawn.
- A fast taan across the edge of the middle half moves the window once
  the note under it has been held for 150 milliseconds; the line is
  drawn throughout, at the tape's edge while it is outside the window.
- With reduced motion, the line still moves left as time passes: that
  movement is the data, not decoration. Only the window's glide stops.
- The labels are set in the figures face in English and in the text
  face in Hindi: the figures face has no Devanagari. In Hindi the
  stroke above tivra Ma and the line below a komal swara are kept
  short enough not to touch the label a semitone away.
- The tape's height is provisional: it is to be judged on the built
  page before it is locked.

## Out of scope

- Pausing the tape, scrolling it by hand, zooming, or changing the 10
  seconds or the window's height.
- Recording or saving what was sung. No audio leaves the device, and
  none is kept.
- Going back to madhya Sa by itself after a long silence. The window
  stays where the singer left it.
- Where the tape sits on the page ([practice-layout.md](practice-layout.md)).

## How it is built

- Pure helpers work out what to draw, in fractions of the tape: the
  grid lines and labels for a raga and a window, the line's points and
  their colours for a history and a moment in time. They are
  unit-tested without a canvas.
- The window's movement is a pure function too: from where the window
  is, how fast it is moving, the newest reading and how long it has
  been held, and the time since the last frame, it gives where the
  window is next. It is a critically damped spring worked out from the
  elapsed time, so it is the same at 60 and 120 frames a second, and
  it is unit-tested at both.
- The tape draws on every animation frame from the latest history, in
  a hook, instead of when React re-renders: the window glides between
  readings. The component only places the canvas and gives it its name.
- It lands as several pull requests, each leaving the page working:
  the window's movement; the grid, labels and saptak dots; the line's
  colours, fading and dot; then drawing on every frame with the window
  following, on the page, with the new height.
