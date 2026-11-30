import type { NormalizedLandmark } from '@mediapipe/tasks-vision'
import type { Lang, SignResult } from './types'

// Task 4: KNN classifier over normalised landmark sequences
export function classify(
  _landmarks: NormalizedLandmark[][],
  _lang: Lang,
): SignResult | null {
  return null
}
