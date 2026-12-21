# Practice screen design

The look and layout of the practice screen, agreed on 1 December 2026
after two rounds of mock-ups. The chosen direction is **"Rang bold"**: the
Rang theme from [ARCHITECTURE.md](ARCHITECTURE.md) ("Design tokens"), with
the screen rearranged around a large dial. Token values live in
`src/app/theme.css` and are not repeated here.

This document says what the screen contains and how it behaves. The build
order is in [TODO.md](TODO.md), section 2a.

## Regions

On a wide screen the page is three columns:

| Region | Feature | What it shows |
| --- | --- | --- |
| Header, beside the title | `language` | The language switch: two joined segments, "English" and "हिन्दी", each in its own script. The chosen one is filled. |
| Left column, full height | `sargam-ladder` (new) | The raga's swaras from Sa up to upper Sa, one block each, in Latin and Devanagari. Sa and upper Sa are outlined in the `secondary` colour. The block for the swara being sung is lit. |
| Centre | `sur-meter` | A circular dial with the swara in the display face, the cents value and a status pill. Below it: the listen button and the input level. |
| Right, top | `raga` | A card in the `secondary` colour: raga tabs, name, time of day and thaat, aroha, avaroha, vadi and samvadi. |
| Right, middle | `pitch-tape` | The last 10 seconds, one grid line per swara of the raga, about an octave and a half at a time, following the voice up and down the saptaks ([spec](specs/pitch-tape.md)). |
| Right, bottom | `tanpura`, `sa` | A board of four strings plucked in turn while the drone plays, play and stop, Sa, first-string choice, volume. |

The microphone picker and the Sa fine-tuning move behind their
controls; they are settings, not something to watch while singing. The
Sa fine-tuning is a section that opens in place
([spec](specs/sa.md)). The microphone's settings open in place too,
below the listen button ([spec](specs/microphone.md)).

## The dial

- A filled circle in the `primary` colour with a hard offset shadow and a
  ring around it. The ring carries tick marks that turn slowly.
- An arc at the top of the ring marks the in-tune zone. A needle on the
  ring shows the deviation in cents: straight up is exact, left is flat,
  right is sharp.
- The cut-offs between in tune, slightly off and off are the intonation
  thresholds in `src/domain/ragas.ts`. The dial draws its zone from
  those numbers; it does not define its own.

## States

Intonation is never shown by colour alone: the pill text, the hint line
and the shape of the ladder block change as well.

| State | Dial | Ladder block | Line under the dial |
| --- | --- | --- | --- |
| Silent | Face dimmed, no needle, pill "Listening" or "Paused" | None lit | None |
| In tune | In-tune arc filled, needle inside it, pill "In tune" with a pulsing dot | Filled in `primary`, wider than its neighbours, with a soft pulse | None |
| Slightly off | In-tune arc becomes a dashed outline, the stretch from the arc to the needle is filled in the `slightly-off` colour, pill "Slightly sharp" or "Slightly flat" with an arrow | Outlined in `slightly-off` with an arrow showing which way to move | "Ease down a little to settle on Ga." |
| Off | As slightly off, with the needle further out and the pill "Sharp" or "Flat" | As slightly off | "Come down to Ga." |
| Out of raga | Face turns dark with moving hatching, ring dashed in the `out-of-raga` colour, the swara shakes once, pill "Out of raga" with a cross | A dashed block for the varjit swara appears in the strip alongside the ladder, level with the gap between its neighbours, struck through; the swara to use instead is filled, with an arrow | The raga's hint from `ragas.ts`, as an alert |

## Phone

Below the `md` breakpoint the regions stack in this order:

1. Raga strip: tabs on the left, aroha on the right.
2. Sargam ladder as one horizontal row of eight blocks.
3. The dial, as wide as the screen allows.
4. Pitch tape, taking the remaining height.
5. Tanpura strip: play and stop, the four strings, Sa.
6. The listen button, full width.

Every control is at least the touch-target minimum from the tokens.

Until the tanpura strip and the listen button's place on a phone have
a spec of their own, the phone order is the one in
[practice-layout.md](specs/practice-layout.md), which keeps the
features as they are and the listen button under the dial.

## Raga colours

`primary` and `secondary` belong to the raga and swap when the raga
changes (see "Design tokens"). The dial, the lit ladder block and the
tape line use `primary`; the raga card and the Sa outlines use
`secondary`. No component names a raga.

## Motion

| What moves | When |
| --- | --- |
| Needle | Follows the cents value directly, with no easing. Easing restarted on every reading and left the needle about 10 degrees behind a voice with vibrato |
| Tick ring | Turns slowly while listening |
| Status dot and lit ladder block | Pulse while in tune |
| Tanpura strings | Plucked in turn while the drone plays |
| Swara in the dial | Shakes once when a varjit swara is held |
| Tape line | Scrolls with the reading |
| Tape window | Glides up or down when a held note leaves its middle half, and only then |

All of it stops under `prefers-reduced-motion`, except the tape line,
whose movement is the data; the tape window then jumps instead of
gliding. State changes swap without animation.

## Layout rules

The screen is read at a glance by someone who is singing, so it must
hold still. These rules apply to every component
([spec](specs/stable-layout.md) for how they are measured).

1. **Nothing moves when the state changes.** A region has the same box
   in every state: paused, silent, in tune, off, out of raga.
2. **What comes and goes has a place kept for it.** A hint, an alert, a
   reading or a level meter either sits in a slot of fixed size that is
   there when it is empty, or is laid over the layout. It is never put
   into the flow and taken out again.
3. **Stack, do not swap.** Two things that share a place (the hint and
   the alert) go in the same grid cell, one over the other. The cell is
   as big as the bigger one, and showing either changes nothing else.
4. **Size the slot for the longest content**, in both languages, at the
   narrowest screen. Text that might wrap gets the height of its
   wrapped form.
5. **Numbers that change keep their width**: tabular figures, in a box
   that does not grow with the number.
6. **Animate only `transform` and `opacity`.** They do not cause
   layout. Never animate `width`, `height`, `margin`, `top` or `left`,
   and never write `transition: all`.
7. **Drawings have a fixed shape**: an aspect ratio or a height from a
   token, so they take their space before they are drawn.
8. **Lay out with flex and grid, not with measured numbers.** No
   reading an element's size to set another's.
9. **It is measured.** A browser test records the browser's
   `layout-shift` entries over a loop of singing and fails above 0.01.

## Patterns

Two decorative patterns, both drawn as SVG and read from tokens: a
diamond lattice (jaali) on the dial face and a field of small dots behind
the centre column. They are decoration only and hidden from assistive
technology.
