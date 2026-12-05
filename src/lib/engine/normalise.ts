type Lm2 = { x: number; y: number }

// MediaPipe returns landmarks normalised per-axis: x is a fraction of the frame
// WIDTH, y a fraction of the HEIGHT. So the same physical hand yields different
// x/y proportions at different aspect ratios (e.g. 16:9 recording vs 4:3 live),
// which shifts the KNN vectors enough to miss. Multiplying x by the aspect ratio
// (width/height) converts both axes to the same unit (frame heights), making the
// normalised vector aspect-invariant — the same hand matches regardless of the
// capture resolution. `aspect` defaults to 1 for callers that already work in a
// square space; real callers pass video.videoWidth / video.videoHeight.

// Translate single hand to wrist origin, scale by wrist→middle-MCP distance.
// Returns flattened [x0,y0, …, x20,y20] — 42 numbers.
export function normaliseLandmarks(lms: Lm2[], aspect = 1): number[] {
  const wx = lms[0].x * aspect, wy = lms[0].y
  const mx = lms[9].x * aspect, my = lms[9].y
  const scale = Math.hypot(mx - wx, my - wy) || 1
  const v: number[] = []
  for (const { x, y } of lms) v.push((x * aspect - wx) / scale, (y - wy) / scale)
  return v
}

// Normalise a two-hand frame: lms[0..20] = left hand, lms[21..41] = right hand.
// Missing hand is all-zero at wrist (lms[0] or lms[21]) → 42 zeros for that half.
// Returns 84-dim vector: [leftNorm(42), rightNorm(42)].
export function normaliseFrame(lms42: Lm2[], aspect = 1): number[] {
  const lh = lms42.slice(0, 21)
  const rh = lms42.slice(21, 42)
  const lhPresent = lh[0].x !== 0 || lh[0].y !== 0
  const rhPresent = rh[0].x !== 0 || rh[0].y !== 0
  const lv = lhPresent ? normaliseLandmarks(lh, aspect) : new Array(42).fill(0)
  const rv = rhPresent ? normaliseLandmarks(rh, aspect) : new Array(42).fill(0)
  return [...lv, ...rv]
}

// Pad a frame to a full 42-landmark two-hand frame. Legacy single-hand
// recordings have only 21 landmarks; the missing hand becomes zeros (absent).
function padFrame(frame: Lm2[]): Lm2[] {
  if (frame.length >= 42) return frame
  return [...frame, ...Array.from({ length: 42 - frame.length }, () => ({ x: 0, y: 0 }))]
}

// How many per-frame exemplars to keep per recorded clip. Most ISL signs have
// motion, so collapsing a clip to one averaged pose loses the hand's trajectory
// and barely matches any single live frame. Keeping a few evenly-spaced frames
// lets a live frame match whichever moment of the sign it lands on.
export const EXEMPLARS_PER_CLIP = 6

// Turn a recorded clip (sequence of frames) into up to EXEMPLARS_PER_CLIP
// normalised 84-dim vectors, sampled evenly across the clip. `aspect` is the
// capture aspect ratio of the clip so its vectors land in the same space as live.
export function clipExemplars(frames: Lm2[][], aspect = 1): number[][] {
  const padded = frames.map(padFrame)
  const n = Math.min(EXEMPLARS_PER_CLIP, padded.length)
  const out: number[][] = []
  for (let i = 0; i < n; i++) {
    out.push(normaliseFrame(padded[Math.floor((i * padded.length) / n)], aspect))
  }
  return out
}
