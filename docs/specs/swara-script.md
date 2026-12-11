# Swara script

Status: agreed

## Purpose

A student who reads the interface in Hindi reads sargam in Devanagari.
Today three places write the swaras in Latin whatever the language: the
raga card's aroha and avaroha, the pitch tape's grid, and the tanpura's
strings. This spec puts those in Devanagari when the interface is in
Hindi, with the marks of Bhatkhande notation, as decided in December
2026. It replaces the line in [i18n.md](i18n.md) that left script out
of the language choice.

## Acceptance criteria

In Hindi.

- AC1: The raga card's aroha and avaroha show each swara as its
  Devanagari letter: "नि रे ग म ध नि सा".
- AC2: The pitch tape's grid lines carry the swara's Devanagari letter.
- AC3: The tanpura's four strings are labelled in Devanagari, with the
  mandra dot below the first and the last as today, and the first
  string is a choice of प, म and नि.
- AC4: Wherever a Devanagari letter stands for a komal swara it has the
  line below it, and tivra Ma has the stroke above it, drawn as on the
  sargam ladder. A shuddh swara has no mark.

In English.

- AC5: All three are as today: the Latin labels of the swara table,
  "Re♭" and "Ma♯" among them.

Changing language.

- AC6: Choosing the other language changes all three at once, with no
  reload and no network request.

What does not change.

- AC7: The sur meter and the sargam ladder show the swara in Latin and
  in Devanagari together in both languages, as today.
- AC8: Note letters and figures are the same in both languages: "C#3",
  "138.6 Hz", "+4¢".
- AC9: What a screen reader says is unchanged: the full names from the
  `music` messages where a swara is named in a sentence, and the label
  as shown elsewhere.

For everyone.

- AC10: In both languages, at a viewport 390 pixels wide, the raga
  card, the tape and the tanpura fit and the page does not scroll
  sideways. A place that holds a swara label is sized for the wider of
  its two scripts, so choosing a language moves nothing but the text.

## States and edge cases

- The tape draws on a canvas, so its komal line and tivra stroke are
  drawn by the painter, placed from the measured width of the letter.
  The geometry is tested as numbers; the browser test reads back pixels.
- The tape's labels are set in the theme's text face in Hindi. Its
  figures face has no Devanagari, and a borrowed glyph from a fallback
  font is the bug the pitfalls list warns about.
- A varjit swara's line on the tape has no label in either language, as
  today.
- The language can change while listening and while the drone plays.
  Neither stops.

## Out of scope

- Swapping which script leads on the dial and the ladder in Hindi. They
  keep both, Latin first.
- Devanagari digits, and Devanagari for the Sa's note letters.
- A choice of script separate from the choice of language.
- Saptak dots other than the tanpura's mandra dot.

## How it is built

- One helper for the whole app says how to write a swara in a
  language: the text, and the form whose mark to draw, if any. A global
  hook gives a component that helper for the language in use. Features
  do not each decide.
- It lands as four pull requests, each leaving the page working: the
  helper and the hook; the raga card; the tanpura; the pitch tape. Each
  changes its own feature's spec first, where that spec says "Latin".
