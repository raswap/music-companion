# Tanpura

Status: agreed

## Purpose

The tanpura is the drone the singer sings against (PRD section 7.2).
This spec moves its controls onto the kit and the design in
[DESIGN.md](../DESIGN.md), with the board of four strings, into both
languages, and takes its logic out of the component. It does not change
how the drone sounds, which recording is chosen for a Sa, or how the
loop is made seamless.

## Acceptance criteria

Playing.

- AC1: One button starts and stops the drone. It is named for what it
  will do: "Play tanpura" when stopped, "Stop tanpura" when playing.
- AC2: After Play, while the recording is fetched and decoded, the
  button reads "Loading…" and cannot be pressed again. When the
  recording is ready the drone plays. There is no such state today: the
  button does nothing visible until the sound starts.
- AC3: If the recording cannot be loaded, the synthesized drone plays
  in its place and the tanpura says so: "Synthesized drone: the
  recording could not be loaded."
- AC4: If the drone cannot start at all, the tanpura stays stopped and
  an alert says what happened, in the browser's own words when it gives
  any.
- AC5: The drone follows the singer's Sa. Changing Sa, the first
  string, the recording, the volume or the brightness while it plays
  takes effect without stopping it. As today.

The string board.

- AC6: The board shows four strings in the order they are plucked: the
  first string (Pa, Ma or Ni), Sa, Sa and the low Sa. Each is labelled
  with its swara. The first and the last string sound in the mandra
  saptak, and their labels carry the dot below that sargam notation
  gives a mandra swara.
- AC7: While the drone plays, the strings are shown plucked in turn,
  one after another, round and round. The board is decoration: it is
  not timed to the recording and says so nowhere.
- AC8: While stopped or loading, the strings are at rest.
- AC9: With `prefers-reduced-motion` nothing on the board moves; the
  board is lit while the drone plays and dim while it does not.
- AC10: Changing the first string changes the first label at once.

The controls.

- AC11: The first string is a choice of exactly one of Pa, Ma and Ni.
- AC12: The volume is a slider from silent to full, spoken as a
  percentage.
- AC13: The recording and the brightness are under "Sound", which is
  closed until the singer opens it. The recording is a choice of one
  from the list, which ends with "Auto: nearest recording to my Sa".
  The brightness is a slider from -18 dB to +6 dB, with its value
  shown; 0 is the recording as it is.
- AC14: While a recording plays, one line names it and says how far it
  has been shifted to reach the singer's Sa: "Acoustic tanpura
  (recorded in C#), as recorded", "…, down 4 semitones", "…, up 1
  semitone". The number has at most one decimal place.
- AC15: Every setting is still set after a reload. As today.

For everyone.

- AC16: Nothing the tanpura does moves anything on the page
  ([stable-layout.md](stable-layout.md)): the line in AC14, the message
  in AC3 and the alert in AC4 share one slot of fixed height, and
  opening "Sound" is the singer's own act. The layout tests run with
  the tanpura playing as well.
- AC17: The tanpura is in English and Hindi ([i18n.md](i18n.md)); the
  wording is in the table below. The strings' labels stay in Latin in
  both languages, like the aroha on the raga card.
- AC18: Every control can be reached and worked from the keyboard, has
  a name, and is at least 44 pixels tall on a touch screen.
- AC19: At a viewport 390 pixels wide the tanpura fits and the page
  does not scroll sideways.

## Wording

| | English | Hindi |
| --- | --- | --- |
| Region's name | Tanpura | तानपूरा |
| Button | Play tanpura, Stop tanpura | तानपूरा बजाएँ, तानपूरा रोकें |
| Button, loading | Loading… | लोड हो रहा है… |
| Choice | First string | पहला तार |
| Slider | Volume | आवाज़ |
| Section | Sound | ध्वनि |
| Choice | Recording | रिकॉर्डिंग |
| Slider | Brightness | चमक |
| Brightness, shown | +3 dB, 0 dB, -6 dB | +3 dB, 0 dB, -6 dB |
| Recording names | Acoustic tanpura (recorded in C#) | तानपूरा (C# में रिकॉर्ड) |
| | 8-string tambura (recorded in D#) | आठ तार का तंबूरा (D# में रिकॉर्ड) |
| | Flat tanpura (recorded in E) | चपटा तानपूरा (E में रिकॉर्ड) |
| | Auto: nearest recording to my Sa | अपने आप: मेरे सा के सबसे पास की रिकॉर्डिंग |
| Shift | as recorded | जैसा रिकॉर्ड हुआ |
| | up 1 semitone, up 2.5 semitones | 1 सेमीटोन ऊपर, 2.5 सेमीटोन ऊपर |
| | down 1 semitone, down 4 semitones | 1 सेमीटोन नीचे, 4 सेमीटोन नीचे |
| The line | {{recording}}, {{shift}} | {{recording}}, {{shift}} |
| Fallback | Synthesized drone: the recording could not be loaded. | कृत्रिम स्वर: रिकॉर्डिंग लोड नहीं हो सकी। |
| Could not start | The tanpura could not start. Check your device's sound and try again. | तानपूरा शुरू नहीं हो सका। अपने डिवाइस की आवाज़ जाँचकर फिर कोशिश करें। |
| | The tanpura could not start. Check your device's sound and try again. ({{reason}}) | तानपूरा शुरू नहीं हो सका। अपने डिवाइस की आवाज़ जाँचकर फिर कोशिश करें। ({{reason}}) |

English needs "semitone" for exactly one and "semitones" otherwise, so
there is one message for each, and a helper picks by the number. Hindi
uses the same word in both.

The alert in AC4 always starts with our own sentences, in the singer's
language: what happened, then what to do next. `{{reason}}` is what the
browser said, as it said it, in brackets at the end so that its own
punctuation does not matter; when it said nothing, the first form is
used. The alert shows at most three lines.

## States and edge cases

- The states are: stopped; loading; playing a recording; playing the
  synthesized drone; and could not start. Each has a test that finds it
  by what it says or by a state attribute, not by how it looks.
- There is no Stop while loading: the one button is disabled (AC2). A
  change of Sa, first string or recording made while loading is not
  lost: what plays once loading ends is the latest choice.
- A recording that plays in development only (from
  `public/tanpura/local/`) has no message: it is listed under the name
  in its file. That folder is never deployed.
- The volume and the brightness move the sound as the slider moves, not
  when it is let go.
- The tanpura and listening are independent: either can run without
  the other.

## Out of scope

- How the drone sounds: the recordings, the loop, the synthesized
  drone, and the tanpura bleeding into the microphone. Each has its own
  to-do entry.
- Timing the plucks on the board to the recording.
- The Sa control. It is its own feature and gets its own spec, although
  the design shows it beside the tanpura.
- Where the tanpura sits on the page. The three column layout has its
  own spec.
- Devanagari labels on the strings. Script by language is one decision
  for the whole app.

## How it is built

- The kit gains three components, each when the tanpura first needs it:
  a slider, a select and a section that opens and closes. The first
  string uses the segmented control the language switch already uses.
- Helpers return what to show as data: the board's four strings, the
  state, and the shift as a message name and a number. A hook turns
  them into words; the components only place them.
- It lands as several pull requests, each leaving the page working: the
  kit components; the loading state; the board; then the controls on
  the kit, when the old markup and its styles are deleted.
