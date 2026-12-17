# Sargam ladder

Status: built

## Purpose

The ladder shows the raga as a scale: which swaras it has, where the
singer is on it, and, when they stray, which swara to go to instead
(PRD section 7.4). It is the tall column on the left in
[DESIGN.md](../DESIGN.md), and a row across the top on a phone.

## Acceptance criteria

What the ladder lists.

- AC1: There is one block for each swara the raga allows, in rising
  order from Sa, and one more for the Sa an octave above. Yaman and Todi
  each give eight blocks.
- AC2: Each block shows the swara's Latin label and its Devanagari
  letter, with the komal line and the tivra stroke drawn as on the sur
  meter.
- AC3: From the `md` breakpoint up the blocks form a column with the
  lower Sa at the bottom. Below it they form a row with the lower Sa at
  the left.

Which block is marked. A block's state is a member of the
`LADDER_BLOCK` enum object and is exposed as its `data-state`.

- AC4: While paused or silent every block is `REST`.
- AC5: When the swara is allowed and in tune, its block is `IN_TUNE`.
  Every other block is `REST`.
- AC6: When the swara is allowed and slightly off or off, its block is
  `OFF_PITCH` and shows which way to move: an arrow down when the singer
  is sharp, up when flat.
- AC7: When the swara is not allowed, a `VARJIT` block for it appears
  in a strip kept for it alongside the ladder, level with the gap
  between the two swaras it lies between. The raga's own blocks do not
  move or change size ([stable-layout.md](stable-layout.md)). It shows
  the swara struck through and the word "varjit" ("वर्जित" in Hindi),
  which never covers the swara. It is not there in any other state.
  From `md` the strip is drawn as a quiet rail between the ladder and
  the dial, so the ladder reads as one column whether a varjit block is
  in it or not.
- AC8: With a `VARJIT` block showing, the allowed swara that has the
  same letter (tivra Ma for shuddh Ma in Yaman, komal Re for shuddh Re
  in Todi) is `USE_INSTEAD`, with an arrow pointing from the varjit
  block towards it. If the raga has no swara with that letter, no block
  is `USE_INSTEAD`.
- AC9: Sa sung in the taar saptak or above marks the upper Sa block; Sa
  sung lower marks the lower one. Every other swara marks its one block
  in whichever saptak it is sung.
- AC10: The ladder never disagrees with the sur meter: for the same
  reading, an `IN_TUNE` block means the meter is `IN_TUNE`, `OFF_PITCH`
  means `SLIGHTLY_OFF` or `OFF`, and a `VARJIT` block means
  `OUT_OF_RAGA`.

For everyone.

- AC11: The ladder is a list named "Sargam ladder" ("सरगम सीढ़ी" in
  Hindi) with one item per block, and the block for the swara being
  sung (`IN_TUNE`, `OFF_PITCH` or `VARJIT`) is the current item
  (`aria-current`). It is not a live region: the sur meter does the
  announcing.
- AC12: With `prefers-reduced-motion` nothing on the ladder pulses.
- AC13: At a viewport 390 pixels wide every block is visible and the
  page does not scroll sideways.
- AC14: The ladder is in English and Hindi ([i18n.md](i18n.md)): its
  name and the word on the varjit block follow the language in use. The
  swaras are shown in Latin and Devanagari in both languages, and the
  Devanagari is marked as Hindi (`lang="hi"`).

## States and edge cases

- Changing the raga redraws the ladder for the new raga at once.
- The marked block follows the instantaneous reading, like the dial.
  The 200 ms hold applies only to the raga alert.
- The two Sa blocks are drawn outlined in the `secondary` colour to mark
  the tonic. This is how they look, not a state.
- A swara and its neighbour can be close in pitch (komal Re and Sa in
  Todi). The ladder spaces blocks evenly, not by pitch.

## Out of scope

- Tapping a block to hear the swara.
- Showing the direction of travel (aroha or avaroha) or phrases.
- Dots or lines for the saptak.
- Where the ladder sits on the page. The page places it; the three
  column layout has its own spec.

## Depends on

- A function in `src/domain` that, given a raga and a swara it does not
  allow, returns the allowed swara with the same letter, or none.
- The komal line and tivra stroke are drawn by the sur meter today. The
  ladder is the second user, so they move to a shared place first.
