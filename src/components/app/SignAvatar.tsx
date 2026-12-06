'use client'
import { useEffect, useRef } from 'react'
import animationsData from '@/data/animations.json'

const CONNECTIONS: [number, number][] = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [0,9],[9,10],[10,11],[11,12],
  [0,13],[13,14],[14,15],[15,16],
  [0,17],[17,18],[18,19],[19,20],
  [5,9],[9,13],[13,17],
]

// Fingertip indices (brighter highlight)
const TIPS = new Set([4, 8, 12, 16, 20])

type Frame = number[][]
const animations = animationsData as unknown as Record<string, Frame[]>
const FPS = 12

function drawHand(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  landmarks: number[][],
  baseColor: string,
  glowColor: string,
) {
  if (landmarks.every(([x, y]) => x === 0 && y === 0)) return

  const pad = 28
  const toC = (lm: number[]): [number, number] => [
    pad + lm[0] * (W - pad * 2),
    pad + lm[1] * (H - pad * 2),
  ]

  const pts = landmarks.map(toC)

  // ── Pass 1: thick glow bones ──────────────────────────────────────
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const [a, b] of CONNECTIONS) {
    const [ax, ay] = pts[a]
    const [bx, by] = pts[b]
    ctx.beginPath()
    ctx.moveTo(ax, ay)
    ctx.lineTo(bx, by)
    ctx.lineWidth = 10
    ctx.strokeStyle = baseColor
    ctx.globalAlpha = 0.35
    ctx.shadowBlur = 18
    ctx.shadowColor = glowColor
    ctx.stroke()
  }

  // ── Pass 2: bright core line ──────────────────────────────────────
  ctx.shadowBlur = 6
  for (const [a, b] of CONNECTIONS) {
    const [ax, ay] = pts[a]
    const [bx, by] = pts[b]
    ctx.beginPath()
    ctx.moveTo(ax, ay)
    ctx.lineTo(bx, by)
    ctx.lineWidth = 3
    ctx.strokeStyle = baseColor
    ctx.globalAlpha = 0.9
    ctx.shadowColor = glowColor
    ctx.stroke()
  }

  // ── Pass 3: inner white highlight on core ────────────────────────
  ctx.shadowBlur = 0
  for (const [a, b] of CONNECTIONS) {
    const [ax, ay] = pts[a]
    const [bx, by] = pts[b]
    ctx.beginPath()
    ctx.moveTo(ax, ay)
    ctx.lineTo(bx, by)
    ctx.lineWidth = 1
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'
    ctx.globalAlpha = 1
    ctx.stroke()
  }

  // ── Joints ────────────────────────────────────────────────────────
  ctx.shadowBlur = 14
  ctx.shadowColor = glowColor
  for (let i = 0; i < pts.length; i++) {
    const [cx, cy] = pts[i]
    const isTip = TIPS.has(i)
    const r = isTip ? 6 : 4

    // Outer glow ring
    ctx.beginPath()
    ctx.arc(cx, cy, r + 3, 0, Math.PI * 2)
    ctx.fillStyle = glowColor
    ctx.globalAlpha = 0.2
    ctx.fill()

    // Filled joint
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fillStyle = isTip ? '#ffffff' : baseColor
    ctx.globalAlpha = isTip ? 0.95 : 0.85
    ctx.fill()

    // Bright centre dot
    ctx.beginPath()
    ctx.arc(cx, cy, r * 0.4, 0, Math.PI * 2)
    ctx.fillStyle = '#ffffff'
    ctx.globalAlpha = 0.7
    ctx.fill()
  }

  ctx.globalAlpha = 1
  ctx.shadowBlur = 0
}

function drawBackground(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const grad = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.75)
  grad.addColorStop(0, '#0d1526')
  grad.addColorStop(1, '#060a12')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)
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
        drawBackground(ctx, canvas.width, canvas.height)
        const frame = frames[frameIdx % frames.length]
        frameIdx++
        // 0-20 left hand (teal), 21-41 right hand (amber)
        drawHand(ctx, canvas.width, canvas.height, frame.slice(0, 21), '#2dd4bf', '#00BFA5')
        drawHand(ctx, canvas.width, canvas.height, frame.slice(21, 42), '#fbbf24', '#F59E0B')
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
      className="rounded-2xl"
    />
  )
}
