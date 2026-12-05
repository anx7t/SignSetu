import {
  HandLandmarker,
  FilesetResolver,
  type NormalizedLandmark,
} from '@mediapipe/tasks-vision'

export type LandmarkFrame = {
  landmarks: NormalizedLandmark[][]
  handedness: string[]   // parallel to landmarks: "Left" | "Right" per detected hand
  aspect: number         // frame width / height — lets normalisation undo per-axis distortion
}

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

let hl: Promise<HandLandmarker> | null = null

// GPU is fastest, but some budget Android GPUs can't run the model, so fall back to CPU.
// The promise is shared so two quick starts don't load the model twice; a failure is
// forgotten so "Try again" really retries.
function getHandLandmarker(): Promise<HandLandmarker> {
  hl ??= (async () => {
    const vision = await FilesetResolver.forVisionTasks(WASM_URL)
    const make = (delegate: 'GPU' | 'CPU') =>
      HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.2,
        minHandPresenceConfidence: 0.2,
        minTrackingConfidence: 0.2,
      })
    try { return await make('GPU') } catch { return await make('CPU') }
  })().catch((e) => { hl = null; throw e })
  return hl
}

export async function startCameraStream(
  video: HTMLVideoElement,
  onFrame: (frame: LandmarkFrame | null) => void,
): Promise<() => void> {
  // Start loading the model while the camera permission prompt is open.
  const landmarkerP = getHandLandmarker()
  landmarkerP.catch(() => {}) // handled below; avoids an unhandled rejection if the camera fails first

  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
    audio: false,
  })
  const release = () => {
    stream.getTracks().forEach((t) => t.stop())
    video.srcObject = null
  }

  let landmarker: HandLandmarker
  try {
    video.srcObject = stream
    await new Promise<void>((res) => {
      if (video.readyState >= 1) { res(); return }
      video.addEventListener('loadedmetadata', () => res(), { once: true })
    })
    await video.play()
    landmarker = await landmarkerP
  } catch (e) {
    release() // don't leave the camera light on when the model fails to load
    throw e
  }
  let alive = true

  ;(function loop() {
    if (!alive) return
    if (video.readyState < 2) { requestAnimationFrame(loop); return }
    try {
      const result = landmarker.detectForVideo(video, performance.now())
      if (result.landmarks.length > 0) {
        onFrame({
          landmarks: result.landmarks,
          handedness: result.handedness.map(h => h[0].categoryName),
          aspect: (video.videoWidth || 640) / (video.videoHeight || 480),
        })
      } else {
        onFrame(null)
      }
    } catch {
      // one bad frame must not stop recognition for the rest of the visit
    }
    requestAnimationFrame(loop)
  })()

  return () => {
    alive = false
    release()
  }
}
