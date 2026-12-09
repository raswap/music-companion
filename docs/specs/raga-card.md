# Raga card and raga alert

Status: built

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

- AC5: Its name, and its time of day and thaat on one line: "Evening ·
  Kalyan thaat", "Late morning · Todi thaat".
- AC6: Its aroha and its avaroha, each as the swaras' Latin labels in
  order ("Ni Re Ga Ma♯ Dha Ni Sa").
- AC7: Its vadi and its samvadi, named as such and by the swara's full
  name: "Vadi Ga · Samvadi Ni", "Vadi komal Dha · Samvadi komal Ga".
- AC8: Its one-line description.

The raga's colours.

- AC9: The root element of the page carries the current raga's id as
  `data-raga`, so the `primary` and `secondary` colours are that raga's.
  It is set on load and updated when the raga changes.

The alert.

- AC10: While a swara the raga does not allow has been held for the
  hold time, an alert under the dial names it and the swara to sing in
  its place: "Ma is varjit in Yaman. Use tivra Ma." The swara to use is
  the one the raga allows with the same letter. If the raga has none,
  the alert reads "<swara> is not used in <raga>."
- AC11: At any other time there is no alert.
- AC14: The alert is shown in the sur meter's line under the dial,
  which has a fixed height, so it moves nothing when it appears
  ([stable-layout.md](stable-layout.md)).

For everyone.

- AC12: At a viewport 390 pixels wide every tab is visible and the page
  does not scroll sideways.
- AC13: The card and the alert are in English and Hindi
  ([i18n.md](i18n.md)), and change at once when the language does. The
  wording is in the table below. The aroha and the avaroha stay in
  Latin labels in both languages.

## Wording

| | English | Hindi |
| --- | --- | --- |
| Tab list's name | Raga | राग |
| Raga names | Yaman, Todi | यमन, तोड़ी |
| Time and thaat | Evening · Kalyan thaat | शाम · कल्याण थाट |
| Time and thaat | Late morning · Todi thaat | दिन का दूसरा प्रहर · तोड़ी थाट |
| Row titles | Aroha, Avaroha | आरोह, अवरोह |
| Vadi and samvadi | Vadi Ga · Samvadi Ni | वादी ग · संवादी नि |
| Yaman's description | All shuddh swaras with tivra Ma. Sampoorna, evening raga of the Kalyan thaat. | सभी स्वर शुद्ध, म तीव्र। संपूर्ण जाति का, कल्याण थाट का शाम का राग। |
| Todi's description | Komal Re, Ga and Dha with tivra Ma and shuddh Ni. Late-morning raga of the Todi thaat (Miyan ki Todi). | रे, ग और ध कोमल, म तीव्र और नि शुद्ध। तोड़ी थाट का, दिन के दूसरे प्रहर का राग (मियाँ की तोड़ी)। |
| Alert, with a swara to use | Ma is varjit in Yaman. Use tivra Ma. | यमन में म वर्जित है। तीव्र म लगाइए। |
| Alert, with none | Ma is not used in Yaman. | यमन में म नहीं लगता। |

The alert is one message with places for the swara, the raga and the
swara to use, so each raga needs no hint text of its own: a new raga is
its definition and four messages (name, thaat, time of day,
description). The swara names come from the `music` group.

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
- Adding ragas. That is data in `src/domain/ragas.ts` and its messages.
- Showing the aroha and the avaroha in Devanagari when the interface is
  in Hindi. The languages spec keeps script out of the language choice;
  it can be decided there for the whole app.
- Where the card sits on the page. The three column layout has its own
  spec.

## Depends on

- A time of day for each raga in `src/domain/ragas.ts`, as a member of
  an enum object, added as data first.
- A `Tabs` component in the UI kit, fetched with the shadcn tool and
  moved onto the tokens.
