# Raga card and raga alert

Status: agreed

## Purpose

The singer picks the raga to practise and sees its outline at a glance:
when it is sung, its scale going up and coming down, and its two
strongest swaras (PRD section 7.4). When they hold a swara the raga does
not use, an alert says so. This spec replaces the raga drop-down and the
line under the dial with the card and the alert in
[DESIGN.md](../DESIGN.md).

## Acceptance criteria

Choosing the raga.

- AC1: The card has one tab for each raga in the raga list, in that
  order, and the tab of the current raga is the selected one.
- AC2: Choosing a tab makes that raga current: the sur meter, the
  sargam ladder, the pitch tape and the alert all follow it.
- AC3: The tabs work from the keyboard: the arrow keys move between
  them and the focused tab can be chosen with Enter or Space.
- AC4: The chosen raga is still chosen after the page is reloaded.

What the card shows for the current raga.

- AC5: Its name, its time of day ("Evening", "Late morning") and its
  thaat.
- AC6: Its aroha and its avaroha, each as the swaras' Latin labels in
  order, with the komal line and the tivra stroke drawn as on the sur
  meter.
- AC7: Its vadi and its samvadi, named as such.
- AC8: Its one-line description from the raga definitions.

The raga's colours.

- AC9: The root element of the page carries the current raga's id as
  `data-raga`, so the `primary` and `secondary` colours are that raga's.
  It is set on load and updated when the raga changes.

The alert.

- AC10: While a swara the raga does not allow has been held for the
  hold time, an alert under the dial shows that raga's hint for the
  swara. If the raga has no hint for it, the alert reads "<swara name>
  is not used in <raga name>."
- AC11: At any other time there is no alert.

For everyone.

- AC12: At a viewport 390 pixels wide every tab is visible and the page
  does not scroll sideways.

## States and edge cases

- A saved raga id that no longer exists falls back to Yaman, as today.
- The hold time before the alert appears is unchanged (200 ms, in the
  practice page's `useHeldVarjit`).
- The alert is announced by assistive technology (`role="alert"`). The
  card is not a live region.
- Below the `md` breakpoint the card is a strip: the tabs and the
  aroha. The rest of the card is shown from `md` up.

## Out of scope

- Dots for the saptak in the aroha and avaroha ("Ṇ R G ..."). The raga
  definitions do not record the octave of each step.
- Pakad and other phrases; checking that the singer follows the aroha
  and avaroha.
- Adding ragas. That is data in `src/domain/ragas.ts`.
- Where the card sits on the page. The three column layout has its own
  spec.

## Depends on

- A time of day for each raga in `src/domain/ragas.ts`, as a member of
  an enum object, added as data first.
- A `Tabs` component in the UI kit, fetched with the shadcn tool and
  moved onto the tokens.
