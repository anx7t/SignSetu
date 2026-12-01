import type { Lang, SignResult } from './types'
import type { LandmarkFrame } from './camera'
import { normaliseFrame } from './normalise'
import trainingRaw from '@/data/training.json'
import phrasesData from '@/data/phrases.json'

type TrainingEntry = { phraseId: string; vector: number[] }

const entries: TrainingEntry[] =
  (trainingRaw as { entries?: TrainingEntry[] }).entries ?? []

// ── tuning constants ──────────────────────────────────────────────────────────
const K = 5           // nearest neighbours
const DIST_MAX = 2.0  // L2 threshold for 84-dim two-hand vectors
const CONF_MIN = 0.5  // minimum confidence to emit a result
const WIN = 20        // smoothing window (frames)
const WIN_RATIO = 0.6 // fraction of window that must agree
// ─────────────────────────────────────────────────────────────────────────────

// 21 zero landmarks used when a hand is not detected
const ZERO21 = Array.from({ length: 21 }, () => ({ x: 0, y: 0, z: 0 }))

function l2(a: number[], b: number[]): number {
  let s = 0
  for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2
  return Math.sqrt(s)
}

function knn(vec: number[]): { phraseId: string; confidence: number } | null {
  if (!entries.length) return null

  const ranked = entries
    .map(e => ({ phraseId: e.phraseId, dist: l2(vec, e.vector) }))
    .sort((a, b) => a.dist - b.dist)
    .slice(0, K)

  const votes: Record<string, number> = {}
  for (const { phraseId } of ranked) votes[phraseId] = (votes[phraseId] ?? 0) + 1

  const [winner, winVotes] = Object.entries(votes).sort((a, b) => b[1] - a[1])[0]
  const confidence =
    (winVotes / K) * Math.max(0, 1 - ranked[0].dist / DIST_MAX)

  return confidence >= CONF_MIN ? { phraseId: winner, confidence } : null
}

class Smoother {
  private buf: (string | null)[] = []

  push(id: string | null): string | null {
    this.buf.push(id)
    if (this.buf.length > WIN) this.buf.shift()
    if (this.buf.length < WIN >> 1) return null

    const counts: Record<string, number> = {}
    for (const p of this.buf) if (p) counts[p] = (counts[p] ?? 0) + 1

    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
    return top && top[1] / this.buf.length >= WIN_RATIO ? top[0] : null
  }
}

// Factory — each camera session gets its own Smoother so stale state
// from a previous session never bleeds into the next.
export function createClassifier(): (
  frame: LandmarkFrame,
  lang: Lang,
) => SignResult | null {
  const smoother = new Smoother()

  return function classify({ landmarks, handedness }, lang): SignResult | null {
    if (!landmarks.length) return null

    // Sort detected hands into fixed left/right slots; missing hand → zeros.
    const leftIdx  = handedness.findIndex(h => h === 'Left')
    const rightIdx = handedness.findIndex(h => h === 'Right')
    const lh = leftIdx  >= 0 ? landmarks[leftIdx]  : ZERO21
    const rh = rightIdx >= 0 ? landmarks[rightIdx] : ZERO21

    // Build 42-landmark two-hand frame then normalise → 84-dim vector.
    const vec = normaliseFrame([...lh, ...rh])
    const raw = knn(vec)
    const smoothed = smoother.push(raw?.phraseId ?? null)
    if (!smoothed) return null

    const phrase = phrasesData.find(p => p.id === smoothed)
    if (!phrase) return null

    const confidence = raw?.phraseId === smoothed ? raw.confidence : CONF_MIN
    return {
      phraseId: smoothed,
      text: (phrase.text as Record<Lang, string>)[lang],
      confidence,
    }
  }
}
