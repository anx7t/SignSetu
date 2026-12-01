type Lm2 = { x: number; y: number }

// Translate single hand to wrist origin, scale by wrist→middle-MCP distance.
// Returns flattened [x0,y0, …, x20,y20] — 42 numbers.
export function normaliseLandmarks(lms: Lm2[]): number[] {
  const wx = lms[0].x, wy = lms[0].y
  const scale = Math.hypot(lms[9].x - wx, lms[9].y - wy) || 1
  const v: number[] = []
  for (const { x, y } of lms) v.push((x - wx) / scale, (y - wy) / scale)
  return v
}

// Normalise a two-hand frame: lms[0..20] = left hand, lms[21..41] = right hand.
// Missing hand is all-zero at wrist (lms[0] or lms[21]) → 42 zeros for that half.
// Returns 84-dim vector: [leftNorm(42), rightNorm(42)].
export function normaliseFrame(lms42: Lm2[]): number[] {
  const lh = lms42.slice(0, 21)
  const rh = lms42.slice(21, 42)
  const lhPresent = lh[0].x !== 0 || lh[0].y !== 0
  const rhPresent = rh[0].x !== 0 || rh[0].y !== 0
  const lv = lhPresent ? normaliseLandmarks(lh) : new Array(42).fill(0)
  const rv = rhPresent ? normaliseLandmarks(rh) : new Array(42).fill(0)
  return [...lv, ...rv]
}

// Collapse a sequence of two-hand frames into a single mean-pose vector (84-dim).
// Each frame must have 42 landmarks: indices 0-20 = left, 21-41 = right, zeros for missing hand.
export function meanPoseVector(
  frames: { x: number; y: number; z: number }[][],
): number[] {
  const n = frames.length
  const mean = frames[0].map((_, i) => ({
    x: frames.reduce((s, f) => s + f[i].x, 0) / n,
    y: frames.reduce((s, f) => s + f[i].y, 0) / n,
  }))
  return normaliseFrame(mean)
}
