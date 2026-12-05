/**
 * Rebuilds training.json from recorded samples in src/data/samples/.
 * Run after recording real ISL data via /record page and downloading samples.json,
 * or anytime you want to regenerate without the dev server running.
 *
 *   npm run rebuild
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const ROOT        = join(dirname(fileURLToPath(import.meta.url)), '..')
const SAMPLES_DIR = join(ROOT, 'src/data/samples')
const OUT_PATH    = join(ROOT, 'src/data/training.json')

// Mirror of src/lib/engine/normalise.ts — `aspect` (frame width/height) converts
// the per-axis MediaPipe coords to a square space so clips captured at one
// resolution match live frames at another.
function normaliseLandmarks(lms, aspect = 1) {
  const wx = lms[0].x * aspect, wy = lms[0].y
  const mx = lms[9].x * aspect, my = lms[9].y
  const scale = Math.hypot(mx - wx, my - wy) || 1
  const v = []
  for (const { x, y } of lms) v.push((x * aspect - wx) / scale, (y - wy) / scale)
  return v
}

// lms42: 42 landmarks (0-20 left, 21-41 right; zeros for missing hand) → 84-dim vector
function normaliseFrame(lms42, aspect = 1) {
  const lh = lms42.slice(0, 21)
  const rh = lms42.slice(21, 42)
  const lhPresent = lh[0].x !== 0 || lh[0].y !== 0
  const rhPresent = rh[0].x !== 0 || rh[0].y !== 0
  const lv = lhPresent ? normaliseLandmarks(lh, aspect) : new Array(42).fill(0)
  const rv = rhPresent ? normaliseLandmarks(rh, aspect) : new Array(42).fill(0)
  return [...lv, ...rv]
}

// Pad legacy single-hand frames (21 landmarks) to a full 42-landmark frame.
function padFrame(frame) {
  if (frame.length >= 42) return frame
  return [...frame, ...Array.from({ length: 42 - frame.length }, () => ({ x: 0, y: 0 }))]
}

const EXEMPLARS_PER_CLIP = 6

// Expand a recorded clip into up to EXEMPLARS_PER_CLIP normalised vectors,
// sampled evenly across the clip (signs have motion — one averaged pose is lossy).
function clipExemplars(frames, aspect = 1) {
  const padded = frames.map(padFrame)
  const n = Math.min(EXEMPLARS_PER_CLIP, padded.length)
  const out = []
  for (let i = 0; i < n; i++) {
    out.push(normaliseFrame(padded[Math.floor((i * padded.length) / n)], aspect))
  }
  return out
}

let files
try {
  files = readdirSync(SAMPLES_DIR).filter(f => f.endsWith('.json'))
} catch {
  console.error(`samples dir not found: ${SAMPLES_DIR}`)
  console.error('Record real data via /record first.')
  process.exit(1)
}

if (!files.length) {
  console.error('No sample files found. Record real data via /record first.')
  process.exit(1)
}

const entries = []
let skipped = 0

for (const f of files) {
  try {
    const { phraseId, aspect, samples } = JSON.parse(
      readFileSync(join(SAMPLES_DIR, f), 'utf8')
    )
    // Legacy clips carry no aspect: they were captured at 1280×720 (16:9).
    const a = typeof aspect === 'number' && aspect > 0 ? aspect : 16 / 9
    for (const frames of samples) {
      if (Array.isArray(frames) && frames.length) {
        for (const vector of clipExemplars(frames, a)) entries.push({ phraseId, vector })
      }
    }
  } catch {
    skipped++
  }
}

writeFileSync(OUT_PATH, JSON.stringify({ entries }))

const byPhrase = {}
for (const { phraseId } of entries) byPhrase[phraseId] = (byPhrase[phraseId] ?? 0) + 1

console.log(`✓ wrote ${entries.length} entries from ${files.length - skipped} files`)
Object.entries(byPhrase)
  .sort((a, b) => a[0].localeCompare(b[0]))
  .forEach(([id, n]) => console.log(`  ${n >= 20 ? '✓' : n >= 10 ? '~' : '!'} ${id}: ${n}`))
if (skipped) console.warn(`  ${skipped} file(s) skipped (parse error)`)
