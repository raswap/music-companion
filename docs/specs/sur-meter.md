# Sur meter

Status: agreed

## Purpose

The sur meter tells the singer which swara they are on and how far from
its exact pitch, at a glance and while singing (PRD sections 7.2 and
7.3). This spec replaces the swara readout and the horizontal cents bar
with the dial described in [DESIGN.md](../DESIGN.md).

## Acceptance criteria

Which state the meter is in. It exposes the state as text in its status
pill and as a `data-state` attribute on its root. The states are the
members of the `METER_STATE` enum object, so the attribute reads
`IN_TUNE`, not `in-tune`.

- AC1: When the app is not listening, the state is `PAUSED` and the pill
  reads "Paused".
- AC2: When the app is listening and there is no sustained pitch, the
  state is `SILENT` and the pill reads "Listening".
- AC3: When the swara is allowed in the raga and within the in-tune
  threshold, the state is `IN_TUNE` and the pill reads "In tune".
- AC4: When the swara is allowed and between the in-tune and
  slightly-off thresholds, the state is `SLIGHTLY_OFF` and the pill
  reads "Slightly sharp" or "Slightly flat".
- AC5: When the swara is allowed and beyond the slightly-off threshold,
  the state is `OFF` and the pill reads "Sharp" or "Flat".
- AC6: When the swara is not allowed in the raga, the state is
  `OUT_OF_RAGA` and the pill reads "Out of raga", whatever the
  deviation.

What the dial shows.

- AC7: With a reading, the dial shows the swara's label in Latin (as in
  the swara table, for example "Ma♯") and its Devanagari name, with a
  line below the name for a komal swara and a stroke above it for tivra
  Ma. In the `PAUSED` and `SILENT` states it shows neither.
- AC8: With a reading, the saptak and the frequency in hertz to one
  decimal place are shown next to the dial.
- AC9: In the `IN_TUNE`, `SLIGHTLY_OFF` and `OFF` states the deviation
  is shown as a signed whole number of cents: "+4¢", "-12¢", "0¢".
- AC10: In those three states a needle shows the deviation: straight up
  at 0 cents, a quarter turn to the right at +50 cents, a quarter turn
  to the left at -50 cents, in proportion between, and held at the
  quarter turn beyond. The needle is drawn at the angle of the reading
  on screen, with no easing: it never lags the cents value beside it.
- AC11: The in-tune zone is drawn on the same scale as the needle and
  ends exactly at the in-tune threshold on each side.
- AC12: In the `OUT_OF_RAGA`, `PAUSED` and `SILENT` states there is no
  needle and no cents value.

The hint under the dial.

- AC13: In the `SLIGHTLY_OFF` state the hint reads "Ease down a little
  to settle on Ga." when sharp and "Ease up a little to settle on Ga."
  when flat, with the swara's label.
- AC14: In the `OFF` state the hint reads "Come down to Ga." when sharp
  and "Come up to Ga." when flat.
- AC15: In every other state the sur meter shows no hint.

For everyone.

- AC16: The meter is a status region whose text is the swara's full
  name and the pill text, for example "tivra Ma, in tune". The cents
  value is not part of it, so a screen reader is not interrupted on
  every small change.
- AC17: With `prefers-reduced-motion`, the tick ring does not turn and
  nothing pulses or shakes.
- AC18: At a viewport 390 pixels wide the whole dial is visible and the
  page does not scroll sideways.

## States and edge cases

- A reading that arrives while not listening is ignored: `PAUSED` wins.
- A deviation that rounds to zero shows "0¢", never "-0¢".
- The thresholds come from `src/domain`; the meter does not define its
  own. The 50-cent scale is the meter's, defined in one place.
- The swara shown is the instantaneous reading, as today. The 200 ms
  hold applies only to the raga alert.
- When the state becomes `OUT_OF_RAGA` the swara shakes once. It does
  not shake again until the state has left and re-entered.

## Out of scope

- The message that names the varjit swara and what to sing instead. It
  stays with the raga feature and is placed under the dial by the page.
- The listen button and the input level.
- The sargam ladder and setting the raga's colours on the page. Each
  has its own spec.
- Drawing less often than every audio frame (a to-do under "Detection
  quality").

## Depends on

- For each of the twelve swaras in the swara table
  (`src/domain/swaras.ts`), added as data before the dial is built: its
  Devanagari name as the plain letter, and whether it is shuddh, komal
  or tivra.
- The dial draws the komal line and the tivra stroke of Bhatkhande
  notation itself. The Unicode marks for them are not typed into the
  name: Yatra One and Hind have no glyphs for those marks, so the
  browser shows any letter carrying one in a different typeface.
