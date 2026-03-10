import { useEffect, useRef, useState } from 'react'
import './App.css'

const MIN_BPM = 20
const MAX_BPM = 240
const MIN_BEATS = 1
const MAX_BEATS = 12
const TEMPO_PRESETS = [
  { name: 'Larghissimo', min: 20, max: 24 },
  { name: 'Grave', min: 25, max: 45 },
  { name: 'Lento', min: 40, max: 60 },
  { name: 'Largo', min: 40, max: 60 },
  { name: 'Larghetto', min: 60, max: 66 },
  { name: 'Adagissimo', min: 46, max: 54 },
  { name: 'Adagio', min: 55, max: 76 },
  { name: 'Adagietto', min: 70, max: 80 },
  { name: 'Andante', min: 76, max: 108 },
  { name: 'Andantino', min: 80, max: 108 },
  { name: 'Marcia moderato', min: 83, max: 85 },
  { name: 'Andante moderato', min: 92, max: 112 },
  { name: 'Moderato', min: 108, max: 120 },
  { name: 'Allegretto', min: 112, max: 120 },
  { name: 'Allegro moderato', min: 116, max: 120 },
  { name: 'Allegro', min: 120, max: 156 },
  { name: 'Vivace', min: 156, max: 176 },
  { name: 'Vivacissimo', min: 172, max: 176 },
  { name: 'Allegrissimo', min: 172, max: 176 },
  { name: 'Presto', min: 168, max: 200 },
  { name: 'Prestissimo', min: 200, max: 240 },
] as const

function App() {
  const [bpm, setBpm] = useState(100)
  const [isPlaying, setIsPlaying] = useState(false)
  const [beatsPerMeasure, setBeatsPerMeasure] = useState(4)
  const [accentBeat, setAccentBeat] = useState(1)
  const [accentEnabled, setAccentEnabled] = useState(false)
  const [currentBeat, setCurrentBeat] = useState<number | null>(null)
  const audioContext = useRef<AudioContext | null>(null)
  const intervalRef = useRef<number | undefined>(undefined)
  const beatIteratorRef = useRef(0)
  const intervalMs = Math.round(60000 / bpm)
  const [selectedTempo, setSelectedTempo] = useState('custom')

  useEffect(() => {
    beatIteratorRef.current = 0
    setCurrentBeat(null)
    if (accentEnabled) {
      setAccentBeat((prev) => Math.min(prev, beatsPerMeasure))
    }
  }, [beatsPerMeasure, accentEnabled])

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current)
      }
      audioContext.current?.close()
    }
  }, [])

  useEffect(() => {
    if (!isPlaying) {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current)
        intervalRef.current = undefined
      }
      setCurrentBeat(null)
      return
    }

    const ensureContext = () => {
      if (!audioContext.current) {
        audioContext.current = new AudioContext()
      }
      if (audioContext.current.state === 'suspended') {
        void audioContext.current.resume()
      }
      return audioContext.current
    }

    const tick = () => {
      const beatIndex = beatIteratorRef.current
      setCurrentBeat(beatIndex)
      const ctx = ensureContext()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const isAccentBeat = accentEnabled && beatIndex + 1 === accentBeat
      osc.frequency.value = isAccentBeat ? 1320 : 880
      gain.gain.value = isAccentBeat ? 0.22 : 0.18
      osc.connect(gain)
      gain.connect(ctx.destination)
      const now = ctx.currentTime
      osc.start(now)
      osc.stop(now + 0.07)
      beatIteratorRef.current = (beatIndex + 1) % beatsPerMeasure
    }

    tick()
    intervalRef.current = window.setInterval(tick, intervalMs)

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current)
      }
    }
  }, [isPlaying, intervalMs, accentEnabled, accentBeat, beatsPerMeasure])

  const tempoLabel =
    TEMPO_PRESETS.find((preset) => bpm >= preset.min && bpm <= preset.max)
      ?.name ?? 'Custom'

  const beatOptions = Array.from(
    { length: beatsPerMeasure },
    (_, index) => index + 1,
  )

  return (
    <div className="app-shell">
      <section className="metronome-card">
        <p className="tempo-label">{tempoLabel}</p>

        <label className="input-field tempo-select-field">
          <span>Tempo preset</span>
          <select
            value={selectedTempo}
            onChange={(event) => {
              const selected = event.target.value
              setSelectedTempo(selected)
              if (selected === 'custom') {
                return
              }
              const preset = TEMPO_PRESETS.find(({ name }) => name === selected)
              if (preset) {
                setBpm(preset.min)
              }
            }}
          >
            <option value="custom">Custom</option>
            {TEMPO_PRESETS.map((preset) => (
              <option key={preset.name} value={preset.name}>
                {`${preset.name} (${preset.min}-${preset.max} BPM)`}
              </option>
            ))}
          </select>
        </label>

        <div className="meter">
          {beatOptions.map((beat) => {
            const isCurrent = currentBeat === beat - 1 && isPlaying
            const isAccent = accentEnabled && beat === accentBeat
            return (
              <div
                key={beat}
                className={`meter__beat ${
                  isCurrent ? 'meter__beat--active' : ''
                } ${isAccent ? 'meter__beat--accent' : ''}`}
              >
                {beat}
              </div>
            )
          })}
        </div>

        <div className="controls">
          <div className="range">
            <div className="range-label">
              <span>{bpm} BPM</span>
              <span>
                {MIN_BPM} - {MAX_BPM}
              </span>
            </div>
            <input
              type="range"
              min={MIN_BPM}
              max={MAX_BPM}
              value={bpm}
              onChange={(event) => {
                setSelectedTempo('custom')
                setBpm(Number(event.target.value))
              }}
            />
          </div>
          <button
            className={isPlaying ? 'secondary' : 'primary'}
            onClick={() => setIsPlaying((state) => !state)}
          >
            {isPlaying ? 'Stop' : 'Start'}
          </button>
        </div>

        <div className="signature-grid">
          <label className="input-field">
            <span>Beats per measure</span>
            <input
              type="number"
              min={MIN_BEATS}
              max={MAX_BEATS}
              value={beatsPerMeasure}
              onChange={(event) =>
                setBeatsPerMeasure(
                  Math.min(
                    MAX_BEATS,
                    Math.max(MIN_BEATS, Number(event.target.value)),
                  ),
                )
              }
            />
          </label>
          <label className="input-field">
            <div className="accent-field__header">
              <span>Accent beat</span>
              <label className="accent-toggle">
                <input
                  type="checkbox"
                  checked={accentEnabled}
                  onChange={(event) => setAccentEnabled(event.target.checked)}
                />
                Accent
              </label>
            </div>
            <input
              type="number"
              min={1}
              max={beatsPerMeasure}
              value={accentBeat}
              disabled={!accentEnabled}
              onChange={(event) =>
                setAccentBeat(
                  Math.min(
                    beatsPerMeasure,
                    Math.max(1, Number(event.target.value)),
                  ),
                )
              }
            />
          </label>
        </div>
      </section>
    </div>
  )
}

export default App

