import type { MicrophoneDevice } from '@/services/microphone'

interface Props {
  devices: readonly MicrophoneDevice[]
  deviceId: string
  activeDevice: string | null
  listening: boolean
  onChange: (deviceId: string) => void
  echoCancellation: boolean
  activeEchoCancellation: boolean | null
  onEchoCancellationChange: (on: boolean) => void
  /** True while the tanpura is playing, to show the headphones advice. */
  tanpuraPlaying: boolean
}

/**
 * Lets the singer pick which input the app listens to. Browsers often default
 * to a virtual or loopback device (meeting tools, audio routers) rather than
 * the built-in microphone, which looks like "no input" in the app.
 */
export function MicSelector({
  devices,
  deviceId,
  activeDevice,
  listening,
  onChange,
  echoCancellation,
  activeEchoCancellation,
  onEchoCancellationChange,
  tanpuraPlaying,
}: Props) {
  const known = devices.some((d) => d.deviceId === deviceId)
  const aecUnavailable = listening && echoCancellation && activeEchoCancellation === false
  return (
    <div className="mic-settings">
      <label className="mic-selector">
        Input device
        <select id="mic-device" value={known ? deviceId : ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Browser default{listening && activeDevice && !known ? ` (${activeDevice})` : ''}</option>
          {devices.map((d) => (
            <option key={d.deviceId} value={d.deviceId}>
              {d.label}
            </option>
          ))}
        </select>
        {devices.length === 0 && (
          <span className="hint">Device names appear after you allow the microphone once.</span>
        )}
      </label>
      <label className="radio">
        <input
          id="mic-echo-cancellation"
          type="checkbox"
          checked={echoCancellation}
          onChange={(e) => onEchoCancellationChange(e.target.checked)}
        />
        Cancel tanpura bleed from speakers
      </label>
      <span className="hint">
        {aecUnavailable
          ? 'This browser could not enable echo cancellation on this device. Use headphones so the tanpura does not reach the microphone.'
          : echoCancellation
            ? 'Browser echo cancellation removes the drone your speakers feed back into the mic. Turn it off when using headphones for the most accurate pitch tracking.'
            : tanpuraPlaying
              ? 'Off: use headphones, or the tanpura from your speakers will be detected instead of your voice.'
              : 'Off: best accuracy with headphones.'}
      </span>
    </div>
  )
}
