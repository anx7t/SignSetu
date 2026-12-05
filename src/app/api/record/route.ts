import { NextRequest, NextResponse } from 'next/server'
import { mkdir, readdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import { clipExemplars } from '@/lib/engine/normalise'

const SAMPLES_DIR = path.join(process.cwd(), 'src/data/samples')
const TRAINING_PATH = path.join(process.cwd(), 'src/data/training.json')

function devGuard() {
  return process.env.NODE_ENV !== 'development'
    ? NextResponse.json({ error: 'dev only' }, { status: 403 })
    : null
}

// GET /api/record             → { counts: { phraseId: n } }
// GET /api/record?download=1  → samples.json download
export async function GET(req: NextRequest) {
  const guard = devGuard(); if (guard) return guard

  await mkdir(SAMPLES_DIR, { recursive: true })
  let files: string[] = []
  try { files = await readdir(SAMPLES_DIR) } catch { /* empty dir */ }

  const all: Record<string, { phraseId: string; samples: unknown[] }> = {}
  for (const f of files) {
    if (!f.endsWith('.json')) continue
    try {
      all[f.replace('.json', '')] = JSON.parse(await readFile(path.join(SAMPLES_DIR, f), 'utf8'))
    } catch { /* skip corrupt file */ }
  }

  if (new URL(req.url).searchParams.get('download') === '1') {
    return new NextResponse(JSON.stringify(all, null, 2), {
      headers: {
        'content-type': 'application/json',
        'content-disposition': 'attachment; filename="samples.json"',
      },
    })
  }

  const counts = Object.fromEntries(
    Object.entries(all).map(([k, v]) => [k, v.samples?.length ?? 0])
  )
  return NextResponse.json({ counts })
}

// POST /api/record  body: { phraseId: string, frames: Lm[][], aspect?: number }
//                  → { count: n }
export async function POST(req: NextRequest) {
  const guard = devGuard(); if (guard) return guard

  const { phraseId, frames, aspect } = (await req.json()) as {
    phraseId: string
    frames: { x: number; y: number; z: number }[][]
    aspect?: number
  }

  if (!phraseId || !Array.isArray(frames)) {
    return NextResponse.json({ error: 'bad payload' }, { status: 400 })
  }

  await mkdir(SAMPLES_DIR, { recursive: true })
  const filePath = path.join(SAMPLES_DIR, `${phraseId}.json`)

  let existing: { phraseId: string; aspect?: number; samples: unknown[] } = { phraseId, samples: [] }
  try {
    existing = JSON.parse(await readFile(filePath, 'utf8'))
  } catch { /* new file */ }

  // Record the capture aspect ratio so normalisation can undo per-axis distortion
  // when this clip is replayed against live frames at a different resolution.
  if (typeof aspect === 'number' && aspect > 0) existing.aspect = aspect
  existing.samples.push(frames)
  await writeFile(filePath, JSON.stringify(existing))

  // Regenerate training.json from all samples
  await rebuildTraining()

  return NextResponse.json({ count: existing.samples.length })
}

// Reads all per-phrase sample files, expands each recorded clip into several
// per-frame exemplars, and writes the flat entry list to training.json for the
// client-side classifier.
async function rebuildTraining() {
  type SampleFile = {
    phraseId: string
    aspect?: number
    samples: { x: number; y: number; z: number }[][][]
  }
  let files: string[] = []
  try { files = await readdir(SAMPLES_DIR) } catch { return }

  const entries: { phraseId: string; vector: number[] }[] = []
  for (const f of files) {
    if (!f.endsWith('.json')) continue
    try {
      const { phraseId, aspect, samples } = JSON.parse(
        await readFile(path.join(SAMPLES_DIR, f), 'utf8')
      ) as SampleFile
      // Legacy clips carry no aspect field: they were all captured at 1280×720
      // (16:9), so default to that so their vectors match live frames.
      const a = typeof aspect === 'number' && aspect > 0 ? aspect : 16 / 9
      for (const frames of samples) {
        if (frames.length) {
          for (const vector of clipExemplars(frames, a)) entries.push({ phraseId, vector })
        }
      }
    } catch { /* skip */ }
  }

  await writeFile(TRAINING_PATH, JSON.stringify({ entries }))
}
