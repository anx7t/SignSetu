import {
  HandLandmarker,
  FilesetResolver,
  type NormalizedLandmark,
} from '@mediapipe/tasks-vision'

export type LandmarkFrame = {
  landmarks: NormalizedLandmark[][]
  handedness: string[]   // parallel to landmarks: "Left" | "Right" per detected hand
}

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

let hl: HandLandmarker | null = null

async function getHandLandmarker(): Promise<HandLandmarker> {
  if (hl) return hl
  const vision = await FilesetResolver.forVisionTasks(WASM_URL)
  hl = await HandLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
    runningMode: 'VIDEO',
    numHands: 2,
  })
  return hl
}

export async function startCameraStream(
  video: HTMLVideoElement,
  onFrame: (frame: LandmarkFrame | null) => void,
): Promise<() => void> {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
    audio: false,
  })
  video.srcObject = stream
  await new Promise<void>((res) => {
    if (video.readyState >= 1) { res(); return }
    video.addEventListener('loadedmetadata', () => res(), { once: true })
  })
  await video.play()

  const landmarker = await getHandLandmarker()
  let alive = true

  ;(function loop() {
    if (!alive) return
    if (video.readyState < 2) { requestAnimationFrame(loop); return }
    const result = landmarker.detectForVideo(video, performance.now())
    if (result.landmarks.length > 0) {
      onFrame({
        landmarks: result.landmarks,
        handedness: result.handedness.map(h => h[0].categoryName),
      })
    } else {
      onFrame(null)
    }
    requestAnimationFrame(loop)
  })()

  return () => {
    alive = false
    stream.getTracks().forEach((t) => t.stop())
    video.srcObject = null
  }
}
