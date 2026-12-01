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

// Mirror of src/lib/engine/normalise.ts
function normaliseLandmarks(lms) {
  const wx = lms[0].x, wy = lms[0].y
  const scale = Math.hypot(lms[9].x - wx, lms[9].y - wy) || 1
  const v = []
  for (const { x, y } of lms) v.push((x - wx) / scale, (y - wy) / scale)
  return v
}

function meanPoseVector(frames) {
  const n = frames.length
  const mean = frames[0].map((_, i) => ({
    x: frames.reduce((s, f) => s + f[i].x, 0) / n,
    y: frames.reduce((s, f) => s + f[i].y, 0) / n,
  }))
  return normaliseLandmarks(mean)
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
    const { phraseId, samples } = JSON.parse(
      readFileSync(join(SAMPLES_DIR, f), 'utf8')
    )
    for (const frames of samples) {
      if (Array.isArray(frames) && frames.length) {
        entries.push({ phraseId, vector: meanPoseVector(frames) })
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
