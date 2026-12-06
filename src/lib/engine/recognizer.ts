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
const DIST_MAX = 2.2  // L2 ceiling: beyond this a frame matches no known sign
const MARGIN = 0.07   // the runner-up sign must be this much farther, else too confusable → null
const WIN = 16        // smoothing window (frames)
const WIN_RATIO = 0.6 // fraction of window that must agree to emit a result
const CONF_MIN = 0.6  // confidence reported when agreement is exactly WIN_RATIO
// ─────────────────────────────────────────────────────────────────────────────

// 21 zero landmarks used when a hand is not detected
const ZERO21 = Array.from({ length: 21 }, () => ({ x: 0, y: 0, z: 0 }))

function l2(a: number[], b: number[]): number {
  let s = 0
  for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2
  return Math.sqrt(s)
}

// Nearest-neighbour vote for a single frame. Training holds several per-frame
// exemplars per sign, so a live frame is matched against actual poses, not an
// averaged blob. Returns null when the closest exemplar is too far to trust.
function knn(vec: number[]): string | null {
  if (!entries.length) return null

  const ranked = entries
    .map(e => ({ phraseId: e.phraseId, dist: l2(vec, e.vector) }))
    .sort((a, b) => a.dist - b.dist)

  if (ranked[0].dist > DIST_MAX) return null

  const votes: Record<string, number> = {}
  for (const { phraseId } of ranked.slice(0, K)) votes[phraseId] = (votes[phraseId] ?? 0) + 1
  const winner = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0]

  // Confusion guard: the nearest exemplar of any *other* sign must be clearly
  // farther than the winner's. If two signs are near-tied, stay silent rather
  // than confidently emit the wrong one.
  const winnerNear = ranked.find(r => r.phraseId === winner)!.dist
  const otherNear = ranked.find(r => r.phraseId !== winner)
  if (otherNear && otherNear.dist - winnerNear < MARGIN) return null

  return winner
}

class Smoother {
  private buf: (string | null)[] = []

  // Returns the phrase that dominates the recent window, with a confidence
  // from how strongly it dominates. A jittery or unknown gesture never forms a
  // majority, so this stays null — the honest "not sure" case.
  push(id: string | null): { phraseId: string; confidence: number } | null {
    this.buf.push(id)
    if (this.buf.length > WIN) this.buf.shift()
    if (this.buf.length < WIN >> 1) return null

    const counts: Record<string, number> = {}
    for (const p of this.buf) if (p) counts[p] = (counts[p] ?? 0) + 1

    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
    if (!top) return null

    const frac = top[1] / this.buf.length
    if (frac < WIN_RATIO) return null

    const confidence = Math.min(
      1,
      CONF_MIN + ((frac - WIN_RATIO) / (1 - WIN_RATIO)) * (1 - CONF_MIN),
    )
    this.buf = [] // reset so the next sign needs a fresh window, not leftover frames
    return { phraseId: top[0], confidence }
  }
}

// Factory — each camera session gets its own Smoother so stale state
// from a previous session never bleeds into the next.
export function createClassifier(): (
  frame: LandmarkFrame,
  lang: Lang,
) => SignResult | null {
  const smoother = new Smoother()

  return function classify({ landmarks, handedness, aspect }, lang): SignResult | null {
    if (!landmarks.length) return null

    // Sort detected hands into fixed left/right slots; missing hand → zeros.
    const leftIdx  = handedness.findIndex(h => h === 'Left')
    const rightIdx = handedness.findIndex(h => h === 'Right')
    const lh = leftIdx  >= 0 ? landmarks[leftIdx]  : ZERO21
    const rh = rightIdx >= 0 ? landmarks[rightIdx] : ZERO21

    // Build 42-landmark two-hand frame then normalise → 84-dim vector. Passing
    // the live aspect ratio keeps the vector in the same space as the training
    // exemplars, which were captured at a different resolution.
    const vec = normaliseFrame([...lh, ...rh], aspect)
    const result = smoother.push(knn(vec))
    if (!result) return null

    const phrase = phrasesData.find(p => p.id === result.phraseId)
    if (!phrase) return null

    return {
      phraseId: result.phraseId,
      text: (phrase.text as Record<Lang, string>)[lang],
      confidence: result.confidence,
    }
  }
}
