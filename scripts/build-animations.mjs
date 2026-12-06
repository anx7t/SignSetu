// Builds src/data/animations.json — compact per-phrase frame sequences for the
// SignAvatar canvas component. For each phrase: picks the median recording,
// downsamples to TARGET_FRAMES evenly-spaced frames, strips to just [x, y]
// per landmark (z unused for 2-D canvas rendering).
import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { join, basename } from 'path'

const SAMPLES_DIR = new URL('../src/data/samples', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')
const OUT = new URL('../src/data/animations.json', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')
const TARGET_FRAMES = 24

function downsample(frames, n) {
  if (frames.length <= n) return frames
  return Array.from({ length: n }, (_, i) =>
    frames[Math.round(i * (frames.length - 1) / (n - 1))]
  )
}

const result = {}

for (const file of readdirSync(SAMPLES_DIR).filter(f => f.endsWith('.json'))) {
  const phraseId = basename(file, '.json')
  const { samples } = JSON.parse(readFileSync(join(SAMPLES_DIR, file), 'utf8'))

  // Pick median recording
  const rec = samples[Math.floor(samples.length / 2)]

  // Filter frames where at least one hand is visible (non-zero)
  const active = rec.filter(frame => frame.some(l => l.x !== 0 || l.y !== 0))
  if (!active.length) { console.warn('no active frames for', phraseId); continue }

  // Downsample and strip to [x, y] rounded to 4 dp
  const frames = downsample(active, TARGET_FRAMES).map(frame =>
    frame.map(l => [+l.x.toFixed(4), +l.y.toFixed(4)])
  )

  result[phraseId] = frames
  console.log(`${phraseId}: ${active.length} → ${frames.length} frames`)
}

writeFileSync(OUT, JSON.stringify(result))
console.log(`\nWrote ${Object.keys(result).length} phrases to animations.json`)
