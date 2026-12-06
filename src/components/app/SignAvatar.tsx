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

const BONE_W: Record<string, number> = {
  '0-1':8,'1-2':7,'2-3':6,'3-4':5,
  '0-5':7,'5-6':6,'6-7':5,'7-8':4,
  '0-9':7,'9-10':6,'10-11':5,'11-12':4,
  '0-13':6,'13-14':5,'14-15':4,'15-16':3.5,
  '0-17':5,'17-18':4,'18-19':3.5,'19-20':3,
  '5-9':7,'9-13':7,'13-17':6,
}

const TIPS = new Set([4, 8, 12, 16, 20])

type Frame = number[][]
const animations = animationsData as unknown as Record<string, Frame[]>
const FPS = 12

// Neon holographic palette
const BG       = '#060D1A'
const BONE_DIM = '#005F7A'
const BONE_BR  = '#00D4FF'
const GLOW_C   = '#00C8F0'
const JOINT_BR = '#7FE8FF'
const WHITE     = '#FFFFFF'

function makeTransform(frame: Frame, W: number, H: number) {
  const pad = 32
  const visible = frame.filter(([x, y]) => x !== 0 || y !== 0)
  if (!visible.length) return null
  const minX = Math.min(...visible.map(([x]) => x))
  const maxX = Math.max(...visible.map(([x]) => x))
  const minY = Math.min(...visible.map(([, y]) => y))
  const maxY = Math.max(...visible.map(([, y]) => y))
  const rX = maxX - minX || 1
  const rY = maxY - minY || 1
  const scale = Math.min((W - pad * 2) / rX, (H - pad * 2) / rY) * 0.9
  return {
    toC(lm: number[]): [number, number] {
      return [
        (W - rX * scale) / 2 + (lm[0] - minX) * scale,
        (H - rY * scale) / 2 + (lm[1] - minY) * scale,
      ]
    },
  }
}

function drawBone(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
  w: number,
) {
  // Wide glow
  ctx.save()
  ctx.shadowColor = GLOW_C
  ctx.shadowBlur = 18
  ctx.strokeStyle = BONE_DIM
  ctx.lineWidth = w * 2.4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.restore()

  // Bright core line
  ctx.save()
  ctx.shadowColor = WHITE
  ctx.shadowBlur = 5
  ctx.strokeStyle = BONE_BR
  ctx.lineWidth = w * 0.75
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.restore()
}

function drawJoint(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  r: number,
) {
  // Outer glow ring
  ctx.save()
  ctx.shadowColor = GLOW_C
  ctx.shadowBlur = 20
  ctx.fillStyle = BONE_DIM
  ctx.beginPath()
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Bright fill
  ctx.save()
  ctx.shadowColor = GLOW_C
  ctx.shadowBlur = 10
  ctx.fillStyle = JOINT_BR
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // White center
  ctx.save()
  ctx.shadowColor = WHITE
  ctx.shadowBlur = 8
  ctx.fillStyle = WHITE
  ctx.beginPath()
  ctx.arc(x, y, r * 0.38, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawHand(
  ctx: CanvasRenderingContext2D,
  landmarks: number[][],
  tx: ReturnType<typeof makeTransform>,
) {
  if (!tx || landmarks.every(([x, y]) => x === 0 && y === 0)) return
  const pts = landmarks.map((lm) => tx.toC(lm))

  for (const [a, b] of CONNECTIONS) {
    if (landmarks[a][0] === 0 && landmarks[a][1] === 0) continue
    if (landmarks[b][0] === 0 && landmarks[b][1] === 0) continue
    const w = BONE_W[`${a}-${b}`] ?? 5
    drawBone(ctx, pts[a][0], pts[a][1], pts[b][0], pts[b][1], w)
  }

  for (let i = 0; i < 21; i++) {
    if (landmarks[i][0] === 0 && landmarks[i][1] === 0) continue
    const [cx, cy] = pts[i]
    drawJoint(ctx, cx, cy, TIPS.has(i) ? 7 : 5)
  }
}

export function SignAvatar({ phraseId, size = 400 }: { phraseId: string; size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef   = useRef<number>(0)

  useEffect(() => {
    const frames = animations[phraseId]
    if (!frames?.length || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')!
    let idx = 0, last = 0

    function tick(ts: number) {
      if (ts - last >= 1000 / FPS) {
        last = ts
        ctx.fillStyle = BG
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        const frame = frames[idx % frames.length]
        idx++
        const tx = makeTransform(frame, canvas.width, canvas.height)
        drawHand(ctx, frame.slice(0, 21), tx)
        drawHand(ctx, frame.slice(21, 42), tx)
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
      style={{ background: BG }}
    />
  )
}
