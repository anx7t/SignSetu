'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { NormalizedLandmark, HandLandmarker, DrawingUtils } from '@mediapipe/tasks-vision'
import phrases from '@/data/phrases.json'

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
const CAPTURE_MS  = 15000
const MIN_FRAMES  = 5
const TARGET      = 20
const STABLE_BUF  = 20
const STABLE_VAR  = 4e-5
const AUTO_DELAY  = 1200

type Lm = { x: number; y: number; z: number }
const ZERO21: Lm[] = Array.from({ length: 21 }, () => ({ x: 0, y: 0, z: 0 }))

function variance(arr: number[]): number {
  const m = arr.reduce((s, v) => s + v, 0) / arr.length
  return arr.reduce((s, v) => s + (v - m) ** 2, 0) / arr.length
}

export const RECORD_ROOT_CLASS = 'min-h-screen bg-zinc-950 text-zinc-100 p-4 font-mono text-sm'

export default function RecordClient() {
  const videoRef  = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const steadyRef = useRef<HTMLDivElement>(null)
  const countsRef = useRef<Record<string, number>>({})

  const ls = useRef({
    hl:          null as HandLandmarker | null,
    draw:        null as DrawingUtils | null,
    raf:         0,
    phraseId:    phrases[0].id,
    recording:   false,
    recStart:    0,
    frames:      [] as Lm[][],
    autoMode:    false,
    wristBuf:    [] as { x: number; y: number }[],
    steadySince: null as number | null,
  }).current

  const [phraseId,  setPhraseId]  = useState(phrases[0].id)
  const [counts,    setCounts]    = useState<Record<string, number>>({})
  const [recording, setRecording] = useState(false)
  const [progress,  setProgress]  = useState(0)
  const [hasHand,   setHasHand]   = useState(false)
  const [handCount, setHandCount] = useState(0)
  const [autoMode,  setAutoMode]  = useState(false)
  const [msg,       setMsg]       = useState<string | null>('Loading model…')
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => { ls.phraseId = phraseId },   [phraseId,  ls])
  useEffect(() => { ls.autoMode = autoMode },   [autoMode,  ls])
  useEffect(() => { countsRef.current = counts }, [counts])

  useEffect(() => {
    fetch('/api/record')
      .then(async r => {
        if (!r.ok) throw new Error(
          r.status === 403
            ? 'Recording is dev-only — run `npm run dev` and open http://localhost:3000/record'
            : `could not load counts (HTTP ${r.status})`,
        )
        return r.json()
      })
      .then(d => setCounts(d.counts ?? {}))
      .catch((e: Error) => setSaveError(e.message))
  }, [])

  const stopRecord = useCallback(() => {
    if (!ls.recording) return
    ls.recording = false
    setRecording(false)
    setProgress(0)
    const frames = ls.frames.splice(0)
    if (frames.length < MIN_FRAMES) return

    const pid = ls.phraseId
    const video = videoRef.current
    const aspect = video && video.videoHeight ? video.videoWidth / video.videoHeight : undefined
    fetch('/api/record', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phraseId: pid, frames, aspect }),
    })
      .then(async r => {
        // The API fails silently otherwise: a 403 (devGuard in production, where
        // the filesystem is read-only) or 400 still parses as JSON, so without
        // checking r.ok the count would be set to undefined with no sign of error.
        if (!r.ok) {
          const detail = await r.json().catch(() => ({}))
          throw new Error(
            r.status === 403
              ? 'Recording is dev-only — run `npm run dev` and use http://localhost:3000/record'
              : (detail as { error?: string }).error ?? `save failed (HTTP ${r.status})`,
          )
        }
        return r.json()
      })
      .then(d => {
        setCounts(c => ({ ...c, [pid]: d.count }))
        setSaveError(null)
      })
      .catch((e: Error) => setSaveError(e.message))
  }, [ls])

  const stopRecordRef = useRef(stopRecord)
  useEffect(() => { stopRecordRef.current = stopRecord }, [stopRecord])

  useEffect(() => {
    let alive = true
    let stream: MediaStream | null = null

    ;(async () => {
      try {
        const { HandLandmarker, FilesetResolver, DrawingUtils } =
          await import('@mediapipe/tasks-vision')

        const vision = await FilesetResolver.forVisionTasks(WASM)
        const hl = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' },
          runningMode: 'IMAGE',  // fresh detection every frame — more reliable for two hands than VIDEO tracking
          numHands: 2,
          minHandDetectionConfidence: 0.2,
        })
        if (!alive) return void hl.close()
        ls.hl = hl

        stream = await navigator.mediaDevices.getUserMedia({
          // Match /live (camera.ts) exactly: 640×480 (4:3). Recording at a
          // different resolution distorts landmarks per-axis and breaks matching.
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        })
        if (!alive) return void stream.getTracks().forEach(t => t.stop())

        const video = videoRef.current!
        video.srcObject = stream
        await video.play()

        const canvas = canvasRef.current!
        canvas.width  = video.videoWidth  || 640
        canvas.height = video.videoHeight || 480
        ls.draw = new DrawingUtils(canvas.getContext('2d')!)

        setMsg(null)

        const HAND_CONNECTIONS = HandLandmarker.HAND_CONNECTIONS

        const loop = () => {
          if (!alive) return
          ls.raf = requestAnimationFrame(loop)
          if (!video || video.readyState < 2) return

          const ts = performance.now()
          const result = ls.hl!.detect(video)
          const { landmarks, handedness: detected } = result
          const nHands = landmarks.length
          setHasHand(nHands > 0)
          setHandCount(nHands)

          // Draw all detected hands manually — bypasses DrawingUtils, different colour per hand
          const ctx = canvas.getContext('2d')!
          ctx.clearRect(0, 0, canvas.width, canvas.height)

          const HAND_COLOR = '#00ff88'
          let drawnHands = 0
          for (let hi = 0; hi < landmarks.length; hi++) {
            const lms = landmarks[hi]
            if (!lms?.length) continue
            drawnHands++
            const col = HAND_COLOR
            ctx.strokeStyle = col
            ctx.lineWidth = 2
            for (const conn of HAND_CONNECTIONS) {
              const a = lms[conn.start], b = lms[conn.end]
              if (!a || !b) continue
              ctx.beginPath()
              ctx.moveTo(a.x * canvas.width, a.y * canvas.height)
              ctx.lineTo(b.x * canvas.width, b.y * canvas.height)
              ctx.stroke()
            }
            ctx.fillStyle = col
            for (const lm of lms) {
              ctx.beginPath()
              ctx.arc(lm.x * canvas.width, lm.y * canvas.height, 4, 0, 2 * Math.PI)
              ctx.fill()
            }
          }

          // Debug overlay: hand count + wrist coords per hand
          ctx.font = `bold ${Math.round(canvas.height * 0.055)}px monospace`
          ctx.fillStyle = drawnHands >= 2 ? '#00ff88' : '#ff4444'
          ctx.fillText(`${drawnHands}/${nHands} hands`, 8, canvas.height * 0.07)
          for (let hi = 0; hi < landmarks.length; hi++) {
            const w = landmarks[hi]?.[0]
            if (!w) continue
            ctx.font = `${Math.round(canvas.height * 0.04)}px monospace`
            ctx.fillStyle = HAND_COLOR
            ctx.fillText(`H${hi}:(${w.x.toFixed(2)},${w.y.toFixed(2)})`, 8, canvas.height * (0.12 + hi * 0.07))
          }

          // Build 42-landmark two-hand frame (left=0-20, right=21-41)
          const buildFrame = (): Lm[] => {
            const hNames = detected.map((h: { categoryName: string }[]) => h[0].categoryName)
            const li = hNames.indexOf('Left')
            const ri = hNames.indexOf('Right')
            const lh = li >= 0 ? landmarks[li].map(({ x, y, z }: NormalizedLandmark) => ({ x, y, z })) : ZERO21
            const rh = ri >= 0 ? landmarks[ri].map(({ x, y, z }: NormalizedLandmark) => ({ x, y, z })) : ZERO21
            return [...lh, ...rh]
          }

          if (ls.recording) {
            if (nHands > 0) ls.frames.push(buildFrame())
            const elapsed = ts - ls.recStart
            setProgress(Math.min(elapsed / CAPTURE_MS, 1))
            if (elapsed >= CAPTURE_MS) stopRecordRef.current()

            ls.steadySince = null
            ls.wristBuf = []
            if (steadyRef.current) steadyRef.current.style.width = '0%'
          } else if (ls.autoMode && nHands > 0) {
            const wrist = landmarks[0][0]
            ls.wristBuf.push({ x: wrist.x, y: wrist.y })
            if (ls.wristBuf.length > STABLE_BUF) ls.wristBuf.shift()

            if (ls.wristBuf.length >= STABLE_BUF) {
              const xs = ls.wristBuf.map(p => p.x)
              const ys = ls.wristBuf.map(p => p.y)
              const steady = variance(xs) < STABLE_VAR && variance(ys) < STABLE_VAR

              if (steady) {
                if (!ls.steadySince) ls.steadySince = ts
                const pct = Math.min((ts - ls.steadySince) / AUTO_DELAY, 1)
                if (steadyRef.current) steadyRef.current.style.width = `${pct * 100}%`

                if (pct >= 1) {
                  ls.steadySince = null
                  ls.wristBuf = []
                  ls.recording = true
                  ls.recStart  = ts
                  ls.frames    = []
                  setRecording(true)
                  setProgress(0)
                }
              } else {
                ls.steadySince = null
                if (steadyRef.current) steadyRef.current.style.width = '0%'
              }
            }
          } else {
            ls.steadySince = null
            ls.wristBuf = []
            if (steadyRef.current) steadyRef.current.style.width = '0%'
          }
        }
        loop()
      } catch (e) {
        if (alive) setMsg(`Error: ${(e as Error).message}`)
      }
    })()

    return () => {
      alive = false
      cancelAnimationFrame(ls.raf)
      ls.hl?.close()
      ls.hl = null
      stream?.getTracks().forEach(t => t.stop())
    }
  }, [ls])

  const startRecord = useCallback(() => {
    if (!ls.hl || ls.recording) return
    ls.recording = true
    ls.recStart  = performance.now()
    ls.frames    = []
    setRecording(true)
    setProgress(0)
  }, [ls])

  const advancePhrase = useCallback((dir: 1 | -1) => {
    setPhraseId(prev => {
      const idx = phrases.findIndex(p => p.id === prev)
      return phrases[(idx + dir + phrases.length) % phrases.length].id
    })
  }, [])

  const skipToNext = useCallback(() => {
    setPhraseId(prev => {
      const idx = phrases.findIndex(p => p.id === prev)
      for (let i = 1; i < phrases.length; i++) {
        const next = phrases[(idx + i) % phrases.length]
        if ((countsRef.current[next.id] ?? 0) < TARGET) return next.id
      }
      return prev
    })
  }, [])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (e.code === 'Space') {
        e.preventDefault()
        if (ls.recording) stopRecordRef.current(); else startRecord()
      } else if (e.code === 'ArrowRight' && !ls.recording) {
        e.preventDefault()
        advancePhrase(1)
      } else if (e.code === 'ArrowLeft' && !ls.recording) {
        e.preventDefault()
        advancePhrase(-1)
      } else if (e.code === 'Tab' && !ls.recording) {
        e.preventDefault()
        skipToNext()
      }
    }
    window.addEventListener('keydown', down)
    return () => {
      window.removeEventListener('keydown', down)
    }
  }, [startRecord, advancePhrase, skipToNext, ls])

  const currentCount = counts[phraseId] ?? 0
  const disabled     = !hasHand || msg !== null
  const totalDone    = Object.values(counts).filter(n => n >= TARGET).length

  return (
    <div className={RECORD_ROOT_CLASS}>
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-bold tracking-tight">ISL sample recorder</h1>
          <span className="text-xs text-zinc-600">dev only · /record</span>
        </div>

        {saveError && (
          <div className="flex items-start justify-between gap-3 rounded-lg border border-red-900 bg-red-950/60 px-3 py-2 text-xs text-red-300">
            <span>⚠ {saveError}</span>
            <button onClick={() => setSaveError(null)} className="shrink-0 text-red-500 hover:text-red-300">dismiss</button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[640px_1fr]">
          {/* Camera */}
          <div className="relative bg-zinc-900 rounded-xl overflow-hidden" style={{ aspectRatio: '4/3' }}>
            <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" muted playsInline />
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
            {msg && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                <p className="text-zinc-400 text-xs">{msg}</p>
              </div>
            )}
            {recording && (
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 px-2 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-xs text-red-400">REC</span>
              </div>
            )}
            {autoMode && !recording && (
              <div className="absolute bottom-3 left-3 right-3">
                <p className="text-xs text-zinc-500 mb-1">hold steady to auto-capture</p>
                <div className="h-1 bg-zinc-700 rounded-full overflow-hidden">
                  <div ref={steadyRef} className="h-full bg-green-500 transition-none" style={{ width: '0%' }} />
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="space-y-5">
            <div className="text-xs text-zinc-500">
              {totalDone}/{phrases.length} phrases complete
              <span className="ml-2 text-zinc-700">({Object.values(counts).reduce((s, n) => s + n, 0)} total samples)</span>
            </div>

            {/* Phrase selector */}
            <div>
              <p className="text-xs text-zinc-500 mb-1">Phrase</p>
              <select
                value={phraseId}
                onChange={e => setPhraseId(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 focus:outline-none focus:border-zinc-500 text-sm"
              >
                {phrases.map(p => {
                  const n = counts[p.id] ?? 0
                  return (
                    <option key={p.id} value={p.id}>
                      {n >= TARGET ? '✓' : n > 0 ? `${n}` : '·'} [{p.id}] {p.text.en}
                    </option>
                  )
                })}
              </select>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-zinc-600">
                  {currentCount} saved
                  {currentCount >= TARGET ? ' ✓' : ` · need ${TARGET - currentCount} more`}
                </p>
                <div className="flex gap-2 text-xs text-zinc-700">
                  <span>← → navigate</span>
                  <span>Tab skip-to-next</span>
                </div>
              </div>
            </div>

            {/* Hand status */}
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${hasHand ? 'bg-green-400' : 'bg-zinc-700'}`} />
              <span className={hasHand ? 'text-zinc-300' : 'text-zinc-600'}>
                {hasHand ? `${handCount} hand${handCount !== 1 ? 's' : ''} detected${recording ? ' — recording…' : ''}` : 'No hand in frame'}
              </span>
            </div>

            {/* Auto-capture toggle */}
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoMode}
                onChange={() => setAutoMode(m => !m)}
                className="sr-only"
              />
              <div className={`w-10 h-5 rounded-full relative flex-shrink-0 transition-colors ${autoMode ? 'bg-green-600' : 'bg-zinc-700'}`}>
                <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${autoMode ? 'translate-x-5' : ''}`} />
              </div>
              <span className="text-xs text-zinc-400">
                Auto-capture <span className="text-zinc-600">(hold hand steady {AUTO_DELAY / 1000}s)</span>
              </span>
            </label>

            {/* Manual record button */}
            {!autoMode && (
              <div>
                <button
                  onClick={recording ? stopRecord : startRecord}
                  disabled={!recording && disabled}
                  className={`w-full py-5 rounded-xl font-bold tracking-widest select-none transition-transform ${
                    recording
                      ? 'bg-red-700 text-white scale-95'
                      : !disabled
                      ? 'bg-zinc-700 hover:bg-zinc-600 active:scale-95 cursor-pointer'
                      : 'bg-zinc-900 text-zinc-700 cursor-not-allowed'
                  }`}
                >
                  {recording ? '● STOP' : 'START RECORDING'}
                </button>
                <p className="text-center text-xs text-zinc-700 mt-1">
                  or press Space · auto-stops at {CAPTURE_MS / 1000}s
                </p>
              </div>
            )}

            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div className="h-full bg-red-600 transition-none" style={{ width: `${progress * 100}%` }} />
            </div>

            {/* All phrase counts */}
            <div className="bg-zinc-900 rounded-lg p-3">
              <p className="text-xs text-zinc-600 mb-2">Progress — target {TARGET}/phrase</p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-0.5 max-h-44 overflow-y-auto">
                {phrases.map(p => {
                  const n = counts[p.id] ?? 0
                  return (
                    <div key={p.id} className="flex items-center justify-between">
                      <span className={`text-xs truncate ${
                        p.id === phraseId
                          ? 'text-zinc-100 font-bold'
                          : n > 0 ? 'text-zinc-400' : 'text-zinc-700'
                      }`}>
                        {p.id}
                      </span>
                      <span className={`text-xs tabular-nums ml-2 ${
                        n >= TARGET      ? 'text-green-400'
                        : n >= TARGET / 2 ? 'text-yellow-400'
                        : n > 0           ? 'text-zinc-500'
                        :                   'text-zinc-800'
                      }`}>
                        {n}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            <a
              href="/api/record?download=1"
              download="samples.json"
              className="block w-full py-2 text-center text-xs bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-400 transition"
            >
              ↓ Download samples.json
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
