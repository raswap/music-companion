# Tanpura bleed into the microphone: research

**Problem.** With the tanpura playing through speakers, the app tracks the
drone instead of the singer, even with the "Cancel tanpura bleed" switch
(browser echo cancellation) on. Researched December 2026.

## Findings in brief

1. **The browser's echo cancellation was never cancelling our tanpura.**
   In Chrome, `echoCancellation: true` only removes audio that arrives over
   a WebRTC call. Audio a page plays itself through the Web Audio API, which
   is how the tanpura plays, is not used as the echo reference. The switch
   we shipped therefore does nothing useful in Chrome.
2. **The current detector needs the voice 15 to 20 dB louder than the
   bleed.** In simulation its accuracy falls from 100% to about 50% when the
   voice is 5 dB above the drone at the microphone and to about 30% when
   they are equal. On a laptop, whose speakers sit a hand's width from the
   mic, equal levels are normal.
3. **We can cancel the drone ourselves, better than a generic canceller
   could, because the app knows exactly what it is playing.** Subtracting a
   prediction of the bleed from each frame's spectrum before pitch detection
   keeps accuracy at 97 to 98% at +5 dB and 85 to 91% at equal levels, with almost
   no false readings in silence. That is roughly 15 dB of extra tolerance
   and works in every browser.
4. **Headphones remain the only complete fix** and should be the stated
   recommendation for serious practice.

## Why browser echo cancellation fails here

- Chrome's canceller takes its reference from WebRTC playout. A long-open
  Chromium issue (687574, also tracked as 40445233, "Cancel echo from
  non-WebRTC output streams") and a WebRTC samples thread say it plainly:
  "the only audio that is cancelled is audio received on the
  RTCPeerConnection audio track" ([webrtc/samples #1243][samples]).
- Chrome 141 (September 2025) added string values to the constraint.
  `"remote-only"` is the old behaviour; `"all"` asks the browser to cancel
  everything the system plays, including this page's own Web Audio output
  ([Chrome 141 release notes][c141], [MDN][mdn]). Older builds coerce the
  string to `true`.
- `"all"` has a macOS catch. Chrome implements it with a loopback tap of
  system audio, which needs the macOS "System Audio Recording" permission.
  One project found that without it Chrome 155 reports `"all"` as active and
  then ends the microphone track about 0.1 s later with no audio, and went
  back to plain `true` ([Stellarr #72][stellarr]). Another reports `"all"`
  working well on Chromium 153 with speakers ([pi-web #1][piweb]). Both are
  single-developer reports.
- The classic workaround for older Chrome is a loopback: send the Web Audio
  output through a local `RTCPeerConnection` and play the "remote" stream in
  an `<audio>` element so the canceller treats it as call audio. The WebRTC
  thread calls it a last resort; it also puts the tanpura through a speech
  codec.
- Safari is reported to cancel non-WebRTC audio; desktop Firefox only when
  mic and playback share an audio graph at the native rate (2020 to 2022
  comments in the same thread; not re-verified).
- Not established: how well any speech-tuned canceller copes with a
  continuous drone while the singer holds Sa or Pa, the very notes the drone
  is made of. No source addressed it. This "permanent double-talk on the
  same pitches" case is the hardest one for an echo suppressor, so even
  `"all"` should be treated as a helper, not a guarantee.

Caveat: the Chromium tracker, MDN and the Chrome release notes could not be
opened from the research environment. Statements about them come from search
excerpts and the two pull requests above, which quote them.

## How the literature handles a drone

Melody extraction for Indian art music has dealt with the tanpura for over a
decade. The standard approach is predominant-melody extraction by harmonic
summation with contour tracking ([Salamon and Gómez 2012][melodia]), used
throughout the CompMusic work on tonic identification and melodic analysis
([Gulati et al.][gulati], [ISMIR 2012 tonic paper][ismir]). Those methods
separate voice from drone by salience and by contour shape: the drone is
static, a voice moves. Neural models trained for vocal pitch in mixtures
exist too, such as [RMVPE][rmvpe], but the available ONNX export is about
186 MB, far too heavy for a browser PoC.

All of these solve a harder problem than ours. They only have the mixture.
We also have the exact drone signal, sample for sample, which makes direct
subtraction possible.

## Experiment

`scripts/experiments/drone-bleed.mjs` (run from the repo root; needs ffmpeg).
CI runs it with `--check` (`pnpm check:detection`) and fails if accuracy
drops below floors set a few points under the figures here.

- **Voice:** a synthetic sung Yaman phrase on the tanpura's Sa with exact
  ground-truth pitch: meend between notes, vibrato, slow drift, an /a/
  formant envelope and breath noise.
- **Bleed:** a real tanpura recording passed through a laptop-speaker model
  (high-pass at 180 Hz), 70 ms of output latency and a sparse room response.
- **Mix:** voice plus bleed at voice-to-drone ratios from +30 to -10 dB,
  plus a noise floor. The first 4 s contain only the drone, for calibration.
- **Metrics:** overall accuracy (frames that are right: correct pitch within
  50 cents, or correctly silent) and false alarms (silent frames where a
  pitch is reported).

Methods:

| Method | What it does |
| --- | --- |
| Current detector | Pitchy (McLeod) on the raw mic signal, as shipped |
| String gate | Current detector, but ignore pitches on Sa/Pa unless the level is 6 dB above the calibrated bleed |
| Static subtraction | Learn the drone's average spectrum while the singer is silent; subtract it from every frame; pitch from the autocorrelation of what is left |
| Reference subtraction | Learn, per frequency bin, how the played signal maps to the mic; predict the bleed in each frame from the signal being played at that moment; subtract; pitch as above |

### Overall accuracy (%), CC0 acoustic tanpura, fixed room

| Voice vs drone at mic | clean | +20 dB | +10 dB | +5 dB | 0 dB | -5 dB |
| --- | --- | --- | --- | --- | --- | --- |
| Current detector | 100 | 87 | 80 | 48 | 32 | 21 |
| String gate | 100 | 100 | 93 | 51 | 26 | 25 |
| Static subtraction | 97 | 87 | 86 | 83 | 76 | 36 |
| **Reference subtraction** | 97 | 99 | 98 | **98** | **88** | 46 |

### False alarms in silence (%)

| | clean | +20 dB and below |
| --- | --- | --- |
| Current detector | 0 | 49 to 50 |
| String gate | 0 | 0 |
| Static subtraction | 5 | 45 to 47 |
| **Reference subtraction** | 5 | **0** |

### Robustness of reference subtraction

| Scenario | +5 dB | 0 dB | -5 dB |
| --- | --- | --- | --- |
| Fixed room (above) | 98 | 88 | 46 |
| Speaker soft-clipping, and the room response changes after calibration | 97 | 85 | 49 |
| Different tanpura (Raga Junglism C#, local set) | 98 | 91 | 42 |

Reading the tables:

- The current detector is fine with headphones and collapses once the
  bleed is within about 10 dB of the voice. The false-alarm rate, 40 to 50%
  depending on the room, is the "it hears the tanpura as me" symptom.
- The string gate removes the false alarms cheaply but does nothing for
  accuracy while singing.
- Static subtraction recovers pitch but cannot tell plucks from a voice,
  because a tanpura's spectrum swings through each pluck cycle.
- Reference subtraction follows those swings, since it predicts the bleed
  from what is being played right now. It tolerates a changed room and a
  distorting speaker because it works on magnitudes per frequency band, not
  on exact waveforms.
- Below about -5 dB nothing here works. If the drone is much louder than
  the voice at the mic, turn it down or use headphones.

Limits of the evidence: this is a simulation with a synthetic voice. Real
rooms, real speakers and real voices will be less tidy, and the 4096-sample
analysis frame adds about 40 ms of latency over the current 2048. The method
needs a listening test on real hardware before the numbers are trusted.

## Recommendation

1. **Say "use headphones" up front**, next to the tanpura controls. With a
   laptop's own mic as input and headphones as output this is free and
   exact. (Bluetooth earbuds are fine as output; using their microphone
   drops them into low-quality call mode, so keep the built-in mic.)
2. **Build reference subtraction into the detector** for speaker use. Feed
   the tanpura's output into the capture worklet as a second input, so both
   signals share one clock; learn the bleed transfer in the first seconds
   after the tanpura starts and keep refining it whenever no voice is
   present; subtract before pitch detection. Works in Chrome, Safari and
   Firefox alike. Estimated effort: two days, plus a real-world test.
3. **Add the string gate now** as a stopgap: it is a few lines and removes
   the drone-as-voice readings in pauses.
4. **Try `echoCancellation: "all"` opportunistically** in Chrome 141+, behind
   a guard that falls back to the current behaviour if the track ends or is
   silent within a second, and explain the macOS permission. It stacks with
   our own subtraction. Rename the current switch honestly in the meantime,
   since plain `true` does not cancel the tanpura in Chrome.
5. **Do not pursue** the RTCPeerConnection loopback (fragile, recodes the
   tanpura) or a neural melody model (two orders of magnitude too large)
   for the PoC.

[samples]: https://github.com/webrtc/samples/issues/1243
[c141]: https://developer.chrome.com/release-notes/141
[mdn]: https://developer.mozilla.org/en-US/docs/Web/API/MediaTrackConstraints/echoCancellation
[stellarr]: https://github.com/Arkazzae/Stellarr/pull/72
[piweb]: https://github.com/LabidySabidy/pi-web/pull/1
[melodia]: https://www.iiia.csic.es/media/filer_public/31/a0/31a042b4-71e1-4243-bdc7-87d07e245750/5296.pdf
[gulati]: https://es.slideshare.net/SankalpGulati/phdsankalpgulati
[ismir]: https://archives.ismir.net/ismir2012/paper/000499.pdf
[rmvpe]: https://arxiv.org/abs/2306.15412
