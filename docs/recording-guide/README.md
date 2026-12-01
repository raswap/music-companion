# Recording a tanpura for the app

Step-by-step guide for producing the app's own tanpura recordings, so the
drone is one consistent instrument in every key, licensed to us, and
usable both as loops (today's player) and as per-string samples (the
sampler engine that lets tempo, pluck pattern and string tuning become
controls, the way iTanpura works).

Budget about half a day in the studio for one instrument, including setup
and tuning. Bring this guide and the checklist at the end.

## 1. What we are recording and why

Two deliverables from the same session:

| Deliverable | What it is | Used for |
| --- | --- | --- |
| **Per-string samples** | Each string plucked alone and left to ring to silence, in every recorded key | The sampler engine: any pluck tempo and pattern, Pa/Ma/Ni retuning, no loop seams, tiny download |
| **Drone loops** | The player plucking the full cycle continuously for about 2 minutes per key | Today's loop player, and a reference for how the instrument sounds when played |

Record the per-string samples first; they are the ones the loops cannot
be derived from.

## 2. Keys to record

Pitch-shifting by resampling stays transparent to about ±2 semitones, so
four keys spaced 3 semitones apart cover the whole vocal range with at
most 1.5 semitones of shift:

| Key | Sa (Hz, A=440) | Typical singers |
| --- | --- | --- |
| G#2 | 103.8 | low male voices (female Sa an octave up: G#3) |
| B2 | 123.5 | male baritone |
| D3 | 146.8 | male tenor, low female |
| F3 | 174.6 | female (and high male) |

If the instrument cannot hold the extremes comfortably, drop G#2 and
record A2, C3, D#3, F#3 instead. A female tanpura (smaller instrument, an
octave higher) recorded at G#3, B3 and D4 is a valuable second session but
not required: the app folds octaves, so a male instrument serves female
keys an octave down, which is what most female singers practise with.

Tune to A=440. Tune by electronic tuner, then by ear against the Sa
string, since jawari makes tuners wander. Note the exact Sa frequency the
tuner reads; the app measures it again later anyway.

## 3. Instrument and player

- A well-set-up male tanpura with fresh jawari. Ask the player to bring
  their own thread (jeeva) and adjust the jawari for each key; a buzz that
  is right at D3 is often wrong at G#2.
- An experienced tanpura player. Even, relaxed plucking matters more than
  anything in the signal chain. Fingernail or fingertip as the player
  prefers, but keep it the same across all keys.
- Change strings a week before, not the day before, so they hold tuning.

## 4. Room and signal chain

- A dry, quiet room: no audible air conditioning, traffic or computer
  fans. Reverb is added in the app, never recorded. Soft furnishings or
  a vocal booth are ideal; a large hard room is the worst case.
- Two matched small-diaphragm condensers in an AB pair (spaced ~20 cm),
  about 40 cm in front of the tumba (gourd), slightly below the bridge,
  angled toward it. A single large-diaphragm condenser at the same spot
  is an acceptable mono alternative; mono is fine for the app.
- Interface at 48 kHz, 24-bit. Gain set so the loudest pluck peaks around
  -12 dBFS. Headroom beats loudness; nothing may clip, ever.
- High-pass filter off at the mic and interface. The mandra Sa string
  sits near 50 to 90 Hz and we want all of it.
- Record a 30-second room-tone take at the start, with nobody moving, for
  noise profiling.

## 5. Per-string samples: procedure

For each key, after tuning and a short warm-up:

1. **Order:** string 1 (Pa), string 2 (Sa), string 3 (Sa jodi), string 4
   (kharaj, mandra Sa). Then retune string 1 to Ma and record it alone;
   then to Ni and record it alone. Komal Ni too if time allows.
2. **Per string:** damp all other strings with a soft cloth or the free
   hand. Pluck once, at normal playing strength, and let it ring until it
   is inaudible (15 to 25 seconds). Silence for 3 seconds. Repeat for
   **five plucks** so we can pick the cleanest and use the others for
   round-robin variation.
3. Slate each take by voice before the first pluck: "D3, string two, Sa",
   so files are self-identifying. The slate is cut out later.
4. Listen back once per string for buzzes, clothing noise or a muted
   neighbour string still ringing. Retake immediately if in doubt.

That is 4 strings × 5 plucks × ~25 seconds, plus Ma and Ni variants:
about 15 minutes of audio per key, 20 minutes of studio time.

## 6. Drone loops: procedure

For each key, strings back to the Pa tuning:

1. Player plucks the standard cycle, Pa Sa Sa Sa, at their natural tempo,
   continuously for **2 minutes 30 seconds**. No starts and stops, no
   talking, no retuning within the take. If anything goes wrong, stop and
   start the take again from silence.
2. Second take with the first string on Ma. Ni optional.

The app's loop uses a 50 to 75 second excerpt with a crossfade, so the
take only needs one clean stretch of that length, but a longer take gives
room to choose.

## 7. File naming and delivery

Deliver the raw, untrimmed takes as WAV, 48 kHz, 24-bit, plus a text note
with the tuner reading for each key.

```
tanpura-<instrument>-<key>-string<N>-<tuning>-take<K>.wav
tanpura-hemraj-d3-string1-pa-take3.wav
tanpura-hemraj-d3-string2-sa-take1.wav
tanpura-hemraj-d3-loop-pa-take1.wav
```

Keys as note name and octave (g#2, b2, d3, f3). Tunings: pa, ma, ni, kni.

## 8. Post-processing (done by us, not in the studio)

1. Trim each pluck to start 5 ms before the attack, keep the full decay,
   and end at the noise floor with a 50 ms fade.
2. Check every file with `node scripts/sample-check.mjs <file> <nominalSa>`.
   It reports the measured Sa and flags anything that is not a string.
3. Loudness-normalise loops to -20 LUFS; normalise plucks by peak to -3 dBFS
   so round-robins match.
4. Encode: MP3 160 kbps for loops, and for plucks either MP3 or, when the
   sampler engine lands, 48 kHz Opus. Keep the WAV masters in cold storage.
5. Register in `src/features/tanpura/data/samples.ts` with the measured Sa, and add the
   source and licence line to `public/tanpura/LICENSES.md`.

## 9. Rights

Before the session, agree in writing that the recordings are made for the
project and that both the player and the recordist assign or license all
rights to the project for any use, including commercial. A one-paragraph
email reply saying so is enough for a PoC; a signed release is better
before launch. Credit the player in the app regardless.

## Checklist for the day

- [ ] Instrument restrung a week ago, jawari thread available
- [ ] Tuner, spare strings, soft cloth for damping
- [ ] Room silent, HVAC off, phones silenced
- [ ] Mics 40 cm from the gourd, HPF off, 48 kHz / 24-bit, peaks at -12 dBFS
- [ ] 30 s room tone recorded
- [ ] For each key: tune, note the reading, 4 strings × 5 plucks, Ma and Ni variants, 2:30 loop
- [ ] Every take slated by voice and listened back once
- [ ] Rights agreement in writing
