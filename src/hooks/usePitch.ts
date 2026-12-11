import { useCallback, useEffect, useRef, useState } from 'react'
import { ensureAudioRunning, isMicrophoneSupported } from '@/services/audio-context'
import { MicrophoneInput, listMicrophones, microphoneProblem, type MicrophoneDevice, type MicrophoneProblem } from '@/services/microphone'
import { PitchDetector, rootMeanSquare } from '@/services/pitch-detection'
import { MIC_PROBLEM } from '@/constants'
import { frequencyToSwara, type SwaraReading } from '@/domain'
import { readSetting, writeSetting } from '@/helpers/saved-setting'

const FRAME_SIZE = 2048
const HOP_SIZE = 512
export const HISTORY_SECONDS = 10
const DEVICE_STORAGE_KEY = 'music-companion.micDeviceId'
const AEC_STORAGE_KEY = 'music-companion.micEchoCancellation'

/** On unless the singer turned it off. */
function loadSavedEchoCancellation(): boolean {
  return readSetting(AEC_STORAGE_KEY) !== 'false'
}

function loadSavedDevice(): string {
  return readSetting(DEVICE_STORAGE_KEY) ?? ''
}

export interface PitchPoint {
  /** performance.now() in ms. */
  time: number
  /** Cents above madhya Sa, or null for silence. */
  centsFromSa: number | null
}

export interface PitchState {
  listening: boolean
  /** Why listening could not start; null while it is not being tried or has started. */
  problem: MicrophoneProblem | null
  /** Input level 0..1 (RMS), updated while listening even when no pitch is found. */
  level: number
  /** Input devices the browser offers; labels appear after the first permission grant. */
  devices: readonly MicrophoneDevice[]
  /** Selected device id, '' for the browser default. */
  deviceId: string
  /** Label of the device currently open, if listening. */
  activeDevice: string | null
  /** Requested browser echo cancellation (removes the tanpura bleeding from speakers). */
  echoCancellation: boolean
  /** What the browser actually applied on the open track, if known. */
  activeEchoCancellation: boolean | null
  /** Latest reading, or null when silent / unvoiced. */
  reading: SwaraReading | null
  /** Ring of recent points for the scrolling tape, oldest first. */
  history: readonly PitchPoint[]
}

/**
 * Opens the microphone on demand and turns frames into swara readings.
 * `saHz` can change while listening; the mapping updates on the next frame.
 *
 * Per audio frame, with h the points kept (ten seconds' worth, under a thousand):
 * Time: O(h), to drop the points that have aged out and copy the history for React.
 * Space: O(h) for that copy. The copy on every frame is the cost the to-do list
 * means by "stop re-rendering React on every audio frame".
 */
export function usePitch(saHz: number) {
  const [listening, setListening] = useState(false)
  const [problem, setProblem] = useState<MicrophoneProblem | null>(null)
  const [reading, setReading] = useState<SwaraReading | null>(null)
  const [history, setHistory] = useState<readonly PitchPoint[]>([])
  const [level, setLevel] = useState(0)
  const [devices, setDevices] = useState<readonly MicrophoneDevice[]>([])
  const [deviceId, setDeviceIdState] = useState<string>(loadSavedDevice)
  const [activeDevice, setActiveDevice] = useState<string | null>(null)
  const [echoCancellation, setEchoCancellationState] = useState<boolean>(loadSavedEchoCancellation)
  const [activeEchoCancellation, setActiveEchoCancellation] = useState<boolean | null>(null)

  const micRef = useRef<MicrophoneInput | null>(null)
  const detectorRef = useRef<PitchDetector | null>(null)
  const saRef = useRef(saHz)
  const historyRef = useRef<PitchPoint[]>([])
  const deviceRef = useRef(deviceId)
  const aecRef = useRef(echoCancellation)
  useEffect(() => {
    saRef.current = saHz
  }, [saHz])

  const refreshDevices = useCallback(async () => {
    setDevices(await listMicrophones())
  }, [])

  // Keep the list current when devices are plugged in or removed.
  useEffect(() => {
    const md = navigator.mediaDevices
    if (!md?.addEventListener) return
    md.addEventListener('devicechange', refreshDevices)
    return () => md.removeEventListener('devicechange', refreshDevices)
  }, [refreshDevices])

  const start = useCallback(async () => {
    if (micRef.current?.running) return
    if (!isMicrophoneSupported()) {
      setProblem({ kind: MIC_PROBLEM.CANNOT_CAPTURE, reason: '' })
      return
    }
    try {
      const ctx = await ensureAudioRunning()
      detectorRef.current ??= new PitchDetector(FRAME_SIZE)
      const mic = new MicrophoneInput(ctx, {
        frameSize: FRAME_SIZE,
        hopSize: HOP_SIZE,
        deviceId: deviceRef.current || undefined,
        echoCancellation: aecRef.current,
      })
      await mic.start((frame, sampleRate) => {
        setLevel(rootMeanSquare(frame))
        const estimate = detectorRef.current!.detect(frame, sampleRate)
        const next = estimate ? frequencyToSwara(estimate.frequency, saRef.current) : null
        const now = performance.now()
        const cutoff = now - HISTORY_SECONDS * 1000
        const hist = historyRef.current
        hist.push({ time: now, centsFromSa: next?.centsFromSa ?? null })
        // Drop the points that have aged out. They are at the front, so the search stops at the first one kept.
        const kept = hist.findIndex((point) => point.time >= cutoff)
        hist.splice(0, kept === -1 ? hist.length : kept)
        setReading(next)
        setHistory([...hist])
      })
      micRef.current = mic
      setActiveDevice(mic.activeLabel)
      setActiveEchoCancellation(mic.activeEchoCancellation)
      setProblem(null)
      setListening(true)
      // Labels become available once permission has been granted.
      void refreshDevices()
    } catch (err) {
      setProblem(microphoneProblem(err))
      setListening(false)
    }
  }, [refreshDevices])

  const stop = useCallback(() => {
    micRef.current?.stop()
    micRef.current = null
    historyRef.current = []
    setHistory([])
    setReading(null)
    setLevel(0)
    setActiveDevice(null)
    setActiveEchoCancellation(null)
    setListening(false)
  }, [])

  /** Choose an input device. If listening, the microphone is reopened on it. */
  const setDeviceId = useCallback(
    async (id: string) => {
      deviceRef.current = id
      setDeviceIdState(id)
      writeSetting(DEVICE_STORAGE_KEY, id)
      if (micRef.current?.running) {
        stop()
        await start()
      }
    },
    [start, stop],
  )

  useEffect(() => () => micRef.current?.stop(), [])

  /** Toggle browser echo cancellation. If listening, the microphone is reopened. */
  const setEchoCancellation = useCallback(
    async (on: boolean) => {
      aecRef.current = on
      setEchoCancellationState(on)
      writeSetting(AEC_STORAGE_KEY, String(on))
      if (micRef.current?.running) {
        stop()
        await start()
      }
    },
    [start, stop],
  )

  return {
    listening,
    problem,
    level,
    devices,
    deviceId,
    activeDevice,
    echoCancellation,
    activeEchoCancellation,
    reading,
    history,
    start,
    stop,
    setDeviceId,
    setEchoCancellation,
    refreshDevices,
  } satisfies PitchState & {
    start: () => Promise<void>
    stop: () => void
    setDeviceId: (id: string) => Promise<void>
    setEchoCancellation: (on: boolean) => Promise<void>
    refreshDevices: () => Promise<void>
  }
}
