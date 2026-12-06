'use client'
import { useEffect, useRef } from 'react'
import animationsData from '@/data/animations.json'

// MediaPipe hand skeleton connections (0-indexed within a single hand)
const CONNECTIONS: [number, number][] = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [0,9],[9,10],[10,11],[11,12],
  [0,13],[13,14],[14,15],[15,16],
  [0,17],[17,18],[18,19],[19,20],
  [5,9],[9,13],[13,17],
]

type Frame = number[][]
const animations = animationsData as unknown as Record<string, Frame[]>
const FPS = 12

function drawHand(
  ctx: CanvasRenderingContext2D,
  W: number, H: number,
  landmarks: number[][],
  color: string,
) {
  if (landmarks.every(([x, y]) => x === 0 && y === 0)) return
  const pad = 24
  const toCanvas = (lm: number[]): [number, number] => [
    pad + lm[0] * (W - pad * 2),
    pad + lm[1] * (H - pad * 2),
  ]

  ctx.strokeStyle = color
  ctx.lineWidth = 2.5
  ctx.globalAlpha = 0.75
  for (const [a, b] of CONNECTIONS) {
    const pa = toCanvas(landmarks[a])
    const pb = toCanvas(landmarks[b])
    ctx.beginPath()
    ctx.moveTo(pa[0], pa[1])
    ctx.lineTo(pb[0], pb[1])
    ctx.stroke()
  }

  ctx.globalAlpha = 1
  ctx.fillStyle = color
  for (const lm of landmarks) {
    const [cx, cy] = toCanvas(lm)
    ctx.beginPath()
    ctx.arc(cx, cy, 4, 0, Math.PI * 2)
    ctx.fill()
  }
}

export function SignAvatar({
  phraseId,
  size = 240,
}: {
  phraseId: string
  size?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const frames = animations[phraseId]
    if (!frames?.length || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')!
    let frameIdx = 0
    let last = 0

    function tick(ts: number) {
      if (ts - last >= 1000 / FPS) {
        last = ts
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        const frame = frames[frameIdx % frames.length]
        frameIdx++
        // 0-20 = left hand (teal), 21-41 = right hand (saffron)
        drawHand(ctx, canvas.width, canvas.height, frame.slice(0, 21), '#00BFA5')
        drawHand(ctx, canvas.width, canvas.height, frame.slice(21, 42), '#F59E0B')
      }
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [phraseId])

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="rounded-2xl bg-navy-deep"
    />
  )
}
