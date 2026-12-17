# Microphone

Status: agreed

## Purpose

Nothing works unless the singer is heard (PRD section 7.3). This
feature lets them choose the input, see that sound is arriving, and
know what to do when the app cannot listen. It is the last feature on
the old look. This spec moves it onto the kit and into both languages,
takes its logic out of the components, and fixes three things: the
reasons listening failed are English sentences built inside a service;
the echo cancellation switch promises something the research found it
does not do ([drone-bleed-research.md](../drone-bleed-research.md));
and starting to listen moves the page.

## Acceptance criteria

When the app cannot listen.

- AC1: If listening cannot start, an alert under the listen button
  says what happened and what to do, in the language in use. There is
  one message for each cause: access blocked; no microphone found; the
  microphone in use elsewhere; the page not secure; the browser unable
  to capture; and any other, with the browser's own words in brackets.
- AC2: The alert has a slot of fixed height that is there when it is
  empty. It clears when listening starts.

The level.

- AC3: While listening, a meter shows how loud the input is, on an
  even scale from -60 dBFS (empty) to 0 dBFS (full). As today.
- AC4: Beside it a word says which of two things is true: "Mic level"
  when sound is arriving, "No input" when the input is quieter than
  -50 dBFS. This is how a singer tells "nothing is arriving" from
  "sound arrives but no clear swara was found".
- AC5: The meter has a name and a value for assistive technology and
  is not a live region: it changes many times a second.
- AC6: The meter and its word keep their place while not listening,
  hidden, so starting and stopping move nothing. As today.

The settings.

- AC7: The input device and the echo cancellation are under
  "Microphone settings", below the listen button, closed until the
  singer opens it.
- AC8: The input device is a choice of one from the devices the
  browser offers, with "Browser default" first. While listening on the
  default, that choice names the device in use: "Browser default
  (MacBook Pro Microphone)".
- AC9: Until the browser gives device names, which it does only after
  the microphone has been allowed once, a line under the choice says
  so. The line has a slot of fixed height.
- AC10: A saved device that the browser no longer offers shows as
  "Browser default", and listening uses the browser's default: it does
  not fail as "no microphone found". Choosing a device while listening
  carries on listening with the new one, as today.
- AC11: Echo cancellation is a switch, named for what it is: "Browser
  echo cancellation". Changing it while listening carries on listening
  with the new setting. As today.
- AC12: One line under the switch says what the setting means now. It
  never says the tanpura will be removed: on, it says the browser will
  try and that headphones are the sure way; on but refused by the
  device, it says so; off, it recommends headphones, and says why when
  the tanpura is playing. The line has a slot of fixed height.
- AC13: The device and the switch are still set after a reload. As
  today.

For everyone.

- AC14: Nothing the microphone does moves anything on the page
  ([stable-layout.md](stable-layout.md)). Starting to listen is
  measured too: today it moves what is below the old controls by 24
  pixels.
- AC15: Everything is in English and Hindi ([i18n.md](i18n.md)); the
  wording is in the table below. Device names are the browser's and
  are shown as given.
- AC16: Every control can be reached and worked from the keyboard, has
  a name, and is at least 44 pixels tall on a touch screen.
- AC17: At a viewport 390 pixels wide everything fits and the page
  does not scroll sideways.

## Wording

| | English | Hindi |
| --- | --- | --- |
| Meter's name | Microphone input level | माइक्रोफ़ोन इनपुट स्तर |
| Beside the meter | Mic level | माइक का स्तर |
| | No input | कोई आवाज़ नहीं आ रही |
| Section | Microphone settings | माइक्रोफ़ोन सेटिंग |
| Choice | Input device | इनपुट डिवाइस |
| | Browser default | ब्राउज़र का डिफ़ॉल्ट |
| | Browser default ({{device}}) | ब्राउज़र का डिफ़ॉल्ट ({{device}}) |
| Under the choice | Device names appear after you allow the microphone once. | एक बार माइक्रोफ़ोन की अनुमति देने पर डिवाइसों के नाम दिखेंगे। |
| Switch | Browser echo cancellation | ब्राउज़र इको कैंसलेशन |
| Under the switch, on | On. The browser tries to remove speaker sound from the microphone. It may not remove the tanpura; headphones are the sure way. | चालू। ब्राउज़र स्पीकर की आवाज़ को माइक्रोफ़ोन से हटाने की कोशिश करता है। हो सकता है तानपूरा न हटे; हेडफ़ोन ही पक्का उपाय है। |
| On, refused | This device could not turn echo cancellation on. Use headphones so the tanpura does not reach the microphone. | इस डिवाइस पर इको कैंसलेशन चालू नहीं हो सका। हेडफ़ोन लगाएँ ताकि तानपूरा माइक्रोफ़ोन तक न पहुँचे। |
| Off | Off. Headphones give the best accuracy. | बंद। हेडफ़ोन से सबसे सही नतीजा मिलता है। |
| Off, tanpura playing | Off. Use headphones, or the tanpura from your speakers may be heard as your voice. | बंद। हेडफ़ोन लगाएँ, नहीं तो स्पीकर का तानपूरा आपकी आवाज़ समझा जा सकता है। |
| Alert, blocked | Microphone access is blocked. Allow the microphone for this site in the browser's address bar, then try again. | माइक्रोफ़ोन की अनुमति नहीं है। ब्राउज़र की एड्रेस बार में इस साइट के लिए माइक्रोफ़ोन की अनुमति दें, फिर दोबारा कोशिश करें। |
| Alert, none found | No microphone was found. Check that one is connected and chosen as the input device. | कोई माइक्रोफ़ोन नहीं मिला। देखें कि माइक्रोफ़ोन जुड़ा है और इनपुट डिवाइस में चुना गया है। |
| Alert, in use | The microphone is in use by another app or could not be opened. Close other apps using it and try again. | माइक्रोफ़ोन किसी और ऐप में इस्तेमाल हो रहा है या खुल नहीं सका। उसे इस्तेमाल करने वाले ऐप बंद करके दोबारा कोशिश करें। |
| Alert, not secure | The microphone only works on a secure page. Open the app over https. | माइक्रोफ़ोन केवल सुरक्षित पेज पर चलता है। ऐप को https पर खोलें। |
| Alert, cannot capture | This browser cannot capture the microphone. Try a recent Chrome, Safari or Firefox. | यह ब्राउज़र माइक्रोफ़ोन की आवाज़ नहीं ले सकता। नया Chrome, Safari या Firefox आज़माएँ। |
| Alert, other | The microphone could not be opened. ({{reason}}) | माइक्रोफ़ोन खुल नहीं सका। ({{reason}}) |

## States and edge cases

- Asking for the microphone has four states: not asked, asking,
  allowed and refused. Not asked and asking look the same here; the
  browser shows its own prompt. Refused is the "blocked" alert. Each
  cause in AC1 has a test that finds it by a state attribute or by what
  it says.
- A microphone unplugged while listening ends the listening; the
  device list follows, as today.
- The level is drawn from every audio frame. It is moved with a
  transform, not a width, so it does not lay the page out again.
- The echo line is the same height in all four of its wordings, sized
  for the longest in both languages at 390 pixels.

## Out of scope

- Removing the tanpura from the microphone: the string gate, bleed
  subtraction and the `"all"` setting of Chrome 141. Each has its own
  to-do entry.
- The listen button's own wording, which is the practice page's.
- A noise suppression or automatic gain setting.
- Where these sit on the page. The three column layout has its own
  spec.

## How it is built

- The microphone service reports a cause as an enum object, not as a
  sentence, and the listening hook passes it on. A helper returns what
  to show as message names; a hook turns them into words.
- The settings open in place, in the kit's collapsible section, like
  the tanpura's "Sound" and the Sa's "Fine tuning". No popover: it
  measured at 30 kB gzipped.
- The kit gains one component, a switch, on the browser's own
  checkbox with the switch role if that can be styled to the theme;
  otherwise on Base UI's, with the cost stated.
- It lands as several pull requests, each leaving the page working:
  the causes as an enum object; the logic and the messages; the kit
  switch; the level meter; the settings; then the swap on the page,
  when the old markup, its styles and the last lint exemptions go.
