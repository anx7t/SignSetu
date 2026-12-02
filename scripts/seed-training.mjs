/**
 * Generates synthetic training data so the KNN classifier is non-empty.
 * Each phrase gets 20 samples clustered around a unique point in 42-dim
 * normalised landmark space. This proves the pipeline fires end-to-end.
 *
 * REPLACE with real ISL recordings before the demo:
 *   npm run dev  →  /record page  →  record 15-20 real samples per phrase
 */

import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const phrases = JSON.parse(readFileSync(join(ROOT, 'src/data/phrases.json'), 'utf8'))

// Minimal LCG so clusters are reproducible across runs
function rng(seed) {
  let s = seed >>> 0
  return () => { s = Math.imul(s, 1664525) + 1013904223 >>> 0; return s / 0xffffffff }
}

const SAMPLES = 20   // samples per phrase
const NOISE   = 0.06 // std-dev of cluster spread (small → tight, easy to classify)
const DIM     = 84   // 2 hands × 21 landmarks × (x, y)

const entries = []

for (let pi = 0; pi < phrases.length; pi++) {
  const rand = rng(pi * 7919 + 42)

  // Phrase-unique centroid — spread phrases evenly around a sphere-ish surface
  const centroid = Array.from({ length: DIM }, (_, j) => {
    const a1 = (pi / phrases.length) * 2 * Math.PI
    const a2 = (j  / DIM)            * 2 * Math.PI
    return Math.sin(a1 + a2 * 0.3) * 0.35 + Math.cos(a1 * 1.7 + j * 0.11) * 0.2
  })

  for (let s = 0; s < SAMPLES; s++) {
    const vector = centroid.map(v => v + (rand() - 0.5) * 2 * NOISE)
    entries.push({ phraseId: phrases[pi].id, vector })
  }
}

const out = JSON.stringify({ entries }, null, 2)
writeFileSync(join(ROOT, 'src/data/training.json'), out)

console.log(`✓ wrote ${entries.length} entries (${phrases.length} phrases × ${SAMPLES} samples)`)
console.log('  Replace with real recordings via /record before the demo.')
