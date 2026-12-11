# Sa

Status: agreed

## Purpose

Everything the app shows is relative to the singer's Sa: the swara on
the dial, the ladder, the tape and the drone (PRD section 7.1). This
spec moves the Sa control onto the kit and into both languages, takes
its logic out of the component, and fixes two gaps: the Sa is forgotten
on every reload, and the one hint the control gives can only be seen by
hovering.

## Acceptance criteria

Choosing.

- AC1: The note is a choice of exactly one of the twelve, listed from A
  up to G# as the PRD asks. Each is shown with its harmonium name, the
  name most students know their Sa by: "C# · Kali 1".
- AC2: The octave is a choice of exactly one of 2, 3 and 4.
- AC3: One line always shows the Sa in use and its frequency: "C#3 ·
  138.6 Hz", or with a fine tuning "C#3 +12¢ · 139.6 Hz". The
  frequency has one decimal place.
- AC4: Changing the Sa takes effect at once, while listening and while
  the drone plays: the dial, the ladder, the tape and the tanpura
  follow. As today.

From the voice.

- AC5: One button sets the Sa to the pitch being sung at that moment:
  its note, its octave and its fine tuning to the nearest cent.
- AC6: The button can be pressed only while a pitch between C2 and B4
  is heard, the range the note and octave can show. Otherwise it is
  disabled, and a line under it says what to do: "Start listening and
  sing your Sa." The line is on the screen, not in a tooltip.

Fine tuning.

- AC7: The fine tuning is under "Fine tuning", which is closed until
  the singer opens it: a slider from -50 to +50 cents, with its value
  shown and spoken: "+12¢", "0¢", "-7¢".

Remembering.

- AC8: The Sa is still set after a reload: note, octave and fine
  tuning. New: today it goes back to C#3 on every visit.
- AC9: A saved Sa that cannot be read, or that names a note or an
  octave the control does not offer, is ignored: the Sa is C#3.

For everyone.

- AC10: Nothing the Sa control does moves anything on the page
  ([stable-layout.md](stable-layout.md)): the line in AC3 and the line
  in AC6 each have a slot of fixed height, and the figures in AC3 keep
  their width.
- AC11: The control is in English and Hindi ([i18n.md](i18n.md)); the
  wording is in the table below. Note letters and figures are the same
  in both.
- AC12: Every control can be reached and worked from the keyboard, has
  a name, and is at least 44 pixels tall on a touch screen.
- AC13: At a viewport 390 pixels wide the control fits and the page
  does not scroll sideways.

## Wording

| | English | Hindi |
| --- | --- | --- |
| Region's name | Sa | सा |
| Choice | Note | पट्टी |
| Choice | Octave | सप्तक |
| The line | {{sa}} · {{hertz}} Hz | {{sa}} · {{hertz}} Hz |
| Button | Set Sa from my voice | गाकर सा चुनें |
| Under the button, when it is disabled | Start listening and sing your Sa. | सुनना शुरू करें और अपना सा गाएँ। |
| Section | Fine tuning | बारीक मिलान |
| Slider | Cents | सेंट |
| Slider, value | +12¢, 0¢, -7¢ | +12¢, 0¢, -7¢ |

The notes, by their harmonium keys: white keys are counted from C,
black keys from C#.

| Note | English | Hindi |
| --- | --- | --- |
| C | C · Safed 1 | C · सफ़ेद 1 |
| C# | C# · Kali 1 | C# · काली 1 |
| D | D · Safed 2 | D · सफ़ेद 2 |
| D# | D# · Kali 2 | D# · काली 2 |
| E | E · Safed 3 | E · सफ़ेद 3 |
| F | F · Safed 4 | F · सफ़ेद 4 |
| F# | F# · Kali 3 | F# · काली 3 |
| G | G · Safed 5 | G · सफ़ेद 5 |
| G# | G# · Kali 4 | G# · काली 4 |
| A | A · Safed 6 | A · सफ़ेद 6 |
| A# | A# · Kali 5 | A# · काली 5 |
| B | B · Safed 7 | B · सफ़ेद 7 |

The button's Hindi is an instruction ("choose Sa by singing") because a
first-person sentence in Hindi would have to pick the singer's gender.

## States and edge cases

- The states of the voice button are: nothing heard (not listening, or
  silence); a pitch heard within range; a pitch heard out of range. The
  first and the third look the same: disabled, with the line under it.
  Each has a test that finds it by what it says or by a state
  attribute.
- The pitch captured is the one reading at the moment of the press. A
  wavering voice gives a wavering Sa; the singer presses again or fine
  tunes.
- Capturing sets the fine tuning too, so the slider under "Fine
  tuning" moves even while that section is closed.
- The Sa and the tanpura's settings are saved separately; clearing one
  does not clear the other.

## Out of scope

- Where the Sa control sits on the page. The three column layout has
  its own spec.
- Averaging the voice over a held note before capturing.
- A reference pitch other than A4 = 440 Hz.
- Friendlier names for the octaves than 2, 3 and 4.
- The microphone controls, which get their own spec.

## How it is built

- No new kit components: the note is the kit's select, the octave its
  segmented control, the fine tuning its slider inside its collapsible
  section, the button its button.
- The Sa moves out of the practice page's own state into a hook in the
  `sa` feature that saves it, like the raga's.
- A helper returns what to show as data: the line's parts, whether the
  voice can be captured, and the note names as message names. A hook
  turns them into words; the component only places them.
- It lands as three pull requests, each leaving the page working: the
  saved Sa; the logic and the messages; then the control on the kit,
  when the old markup goes.
