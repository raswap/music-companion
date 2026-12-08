# Sur meter

Status: built

## Purpose

The sur meter tells the singer which swara they are on and how far from
its exact pitch, at a glance and while singing (PRD sections 7.3 and
7.5). This spec replaces the swara readout and the horizontal cents bar
with the dial described in [DESIGN.md](../DESIGN.md).

## Acceptance criteria

Which state the meter is in. It exposes the state as text in its status
pill and as a `data-state` attribute on its root. The states are the
members of the `METER_STATE` enum object, so the attribute reads
`IN_TUNE`, not `in-tune`.

The criteria quote the English wording. The meter is in English and
Hindi ([i18n.md](i18n.md)); the Hindi for every piece of its text is in
the table under "Wording".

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
- AC8: With a reading, the frequency in hertz to one decimal place and
  the saptak's name are shown next to the dial: "173.2 Hz · madhya".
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
  when flat, with the swara's full name: "tivra Ma", not "Ma♯".
- AC14: In the `OFF` state the hint reads "Come down to Ga." when sharp
  and "Come up to Ga." when flat.
- AC15: In every other state the sur meter shows no hint.

For everyone.

- AC16: The meter is a group named "Sur meter" with a status region
  whose text is the swara's full name and the pill text, for example
  "tivra Ma, In tune". With no swara it is the pill text alone. The
  cents value is not part of it, so a screen reader is not interrupted
  on every small change.
- AC17: With `prefers-reduced-motion`, the tick ring does not turn and
  nothing pulses or shakes.
- AC18: At a viewport 390 pixels wide the whole dial is visible and the
  page does not scroll sideways.

In both languages.

- AC19: Every piece of the meter's text is shown in the language in use
  and changes at once when the language does: the pill, the hint, the
  saptak's name, the status region and the group's name. The wording is
  in the table below.
- AC20: The swara on the dial is shown in Latin and in Devanagari in
  both languages, and the Devanagari is marked as Hindi (`lang="hi"`).
  The cents value and the frequency keep Latin digits: "+4¢",
  "173.2 Hz".

The ring.

- AC21: In the `SLIGHTLY_OFF` and `OFF` states the stretch of ring
  between the in-tune zone and the needle is filled, on the needle's
  side. With the needle inside the zone, or with no needle, it is not
  drawn.

Holding still ([stable-layout.md](stable-layout.md)).

- AC22: The line beside the dial keeps its place and height in every
  state, and is empty with no reading.
- AC23: The line under the dial has one fixed height in every state. It
  shows the hint, or what the page hands the meter to show there (the
  raga alert), or nothing.

## Wording

| | English | Hindi |
| --- | --- | --- |
| Group's name | Sur meter | सुर मीटर |
| Pill | Paused | रुका हुआ |
| Pill | Listening | सुन रहा है |
| Pill | In tune | सुर में |
| Pill | Slightly sharp, Slightly flat | थोड़ा चढ़ा, थोड़ा उतरा |
| Pill | Sharp, Flat | चढ़ा, उतरा |
| Pill | Out of raga | राग से बाहर |
| Hint, slightly sharp | Ease down a little to settle on Ga. | ग पर टिकने के लिए थोड़ा नीचे आइए। |
| Hint, slightly flat | Ease up a little to settle on Ga. | ग पर टिकने के लिए थोड़ा ऊपर जाइए। |
| Hint, sharp | Come down to Ga. | नीचे ग पर आइए। |
| Hint, flat | Come up to Ga. | ऊपर ग पर जाइए। |
| Status region | tivra Ma, In tune | तीव्र म, सुर में |
| Next to the dial | 173.2 Hz · madhya | 173.2 Hz · मध्य |

The meter's text is the `surMeter` group of the locale files, and the
swara and saptak names come from their `music` group. The helper that describes the meter returns the name of
each message and the values for its places; a hook turns them into
words, and the component only places them.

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
