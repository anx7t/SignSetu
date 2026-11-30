type Lm2 = { x: number; y: number }

// Translate to wrist origin, scale by wrist→middle-MCP distance.
// Returns flattened [x0,y0, x1,y1, …, x20,y20] — 42 numbers.
export function normaliseLandmarks(lms: Lm2[]): number[] {
  const wx = lms[0].x, wy = lms[0].y
  const scale = Math.hypot(lms[9].x - wx, lms[9].y - wy) || 1
  const v: number[] = []
  for (const { x, y } of lms) v.push((x - wx) / scale, (y - wy) / scale)
  return v
}

// Collapse a sequence of frames to a single mean-pose vector.
export function meanPoseVector(
  frames: { x: number; y: number; z: number }[][],
): number[] {
  const n = frames.length
  const mean = frames[0].map((_, i) => ({
    x: frames.reduce((s, f) => s + f[i].x, 0) / n,
    y: frames.reduce((s, f) => s + f[i].y, 0) / n,
  }))
  return normaliseLandmarks(mean)
}
