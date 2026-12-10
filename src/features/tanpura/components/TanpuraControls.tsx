import { TANPURA_STATE, type TanpuraState } from '../constants/tanpura'
import { instrumentOptions } from '../helpers/instruments'
import type { ActiveSample, FirstString, TanpuraSample, TanpuraSettings } from '../types'

interface Props {
  settings: TanpuraSettings
  onChange: (settings: TanpuraSettings) => void
  state: TanpuraState
  playing: boolean
  activeSample: ActiveSample | null
  samples: readonly TanpuraSample[]
  error: string | null
  onStart: () => void
  onStop: () => void
}

const FIRST_STRINGS: ReadonlyArray<{ id: FirstString; label: string }> = [
  { id: 'P', label: 'Pa' },
  { id: 'm', label: 'Ma' },
  { id: 'N', label: 'Ni' },
]

const BUTTON_TEXT: Record<TanpuraState, string> = {
  [TANPURA_STATE.STOPPED]: 'Play',
  [TANPURA_STATE.LOADING]: 'Loading…',
  [TANPURA_STATE.RECORDING]: 'Stop',
  [TANPURA_STATE.SYNTHESIZED]: 'Stop',
  [TANPURA_STATE.FAILED]: 'Play',
}

function shiftLabel(semitones: number): string {
  if (Math.abs(semitones) < 0.05) return 'as recorded'
  const n = Math.abs(semitones).toFixed(1).replace(/\.0$/, '')
  return `${semitones > 0 ? 'up' : 'down'} ${n} semitone${n === '1' ? '' : 's'}`
}

export function TanpuraControls({ settings, onChange, state, playing, activeSample, samples, error, onStart, onStop }: Props) {
  const options = instrumentOptions(samples)
  const known = options.some((o) => o.value === settings.instrument)
  return (
    <section className="panel" aria-labelledby="tanpura-heading" data-state={state}>
      <h2 id="tanpura-heading">Tanpura</h2>
      <div className="row between">
        <button
          type="button"
          className={playing ? 'tanpura-play active' : 'tanpura-play'}
          disabled={state === TANPURA_STATE.LOADING}
          onClick={playing ? onStop : onStart}
        >
          {BUTTON_TEXT[state]}
        </button>
        {state === TANPURA_STATE.SYNTHESIZED && <span className="hint">synthesized drone (sample unavailable)</span>}
        {state === TANPURA_STATE.RECORDING && activeSample && (
          <span className="hint">
            {activeSample.label}, {shiftLabel(activeSample.shiftSemitones)}
          </span>
        )}
      </div>
      <label>
        Instrument
        <select
          id="tanpura-instrument"
          value={known ? settings.instrument : 'auto'}
          onChange={(e) => onChange({ ...settings, instrument: e.target.value })}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="row">
        <legend>First string</legend>
        {FIRST_STRINGS.map((s) => (
          <label key={s.id} className="radio">
            <input
              type="radio"
              name="first-string"
              value={s.id}
              checked={settings.firstString === s.id}
              onChange={() => onChange({ ...settings, firstString: s.id })}
            />
            {s.label}
          </label>
        ))}
      </fieldset>
      <label>
        Brightness <span className="mono">{settings.brightness > 0 ? '+' : ''}{settings.brightness} dB</span>
        <input
          id="tanpura-brightness"
          type="range"
          min={-18}
          max={6}
          step={1}
          value={settings.brightness}
          onChange={(e) => onChange({ ...settings, brightness: Number(e.target.value) })}
        />
      </label>
      <label>
        Volume
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={settings.volume}
          onChange={(e) => onChange({ ...settings, volume: Number(e.target.value) })}
        />
      </label>
      {error && <p className="error">{error}</p>}
    </section>
  )
}
