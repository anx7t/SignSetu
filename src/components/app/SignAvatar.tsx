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
  '0-1':22,'1-2':19,'2-3':16,'3-4':13,
  '0-5':20,'5-6':18,'6-7':14,'7-8':11,
  '0-9':20,'9-10':18,'10-11':14,'11-12':11,
  '0-13':18,'13-14':16,'14-15':12,'15-16':9,
  '0-17':15,'17-18':13,'18-19':10,'19-20':8,
  '5-9':18,'9-13':18,'13-17':16,
}

const PALM_IDX = [0, 1, 5, 9, 13, 17]
const TIPS = new Set([4, 8, 12, 16, 20])

type Frame = number[][]
const animations = animationsData as unknown as Record<string, Frame[]>
const FPS = 12

// Flat illustration palette
const FILL    = '#C97B4B'   // main skin fill
const FILL_LT = '#E8A87A'   // top-highlight strip
const FILL_DK = '#8B4A20'   // outline + shadow edge
const NAIL_C  = '#F0D5BE'   // nail
const BG      = '#FFFFFF'

function makeTransform(frame: Frame, W: number, H: number) {
  const pad = 20
  const visible = frame.filter(([x, y]) => x !== 0 || y !== 0)
  if (!visible.length) return null
  const minX = Math.min(...visible.map(([x]) => x))
  const maxX = Math.max(...visible.map(([x]) => x))
  const minY = Math.min(...visible.map(([, y]) => y))
  const maxY = Math.max(...visible.map(([, y]) => y))
  const rX = maxX - minX || 1
  const rY = maxY - minY || 1
  const scale = Math.min((W - pad * 2) / rX, (H - pad * 2) / rY) * 0.95
  return {
    toC(lm: number[]): [number, number] {
      return [
        (W - rX * scale) / 2 + (lm[0] - minX) * scale,
        (H - rY * scale) / 2 + (lm[1] - minY) * scale,
      ]
    },
  }
}

function capsule(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
  r: number,
) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const L = Math.hypot(x2 - x1, y2 - y1)
  ctx.save()
  ctx.translate(x1, y1)
  ctx.rotate(a)
  ctx.beginPath()
  ctx.moveTo(0, -r)
  ctx.lineTo(L, -r)
  ctx.arc(L, 0, r, -Math.PI / 2, Math.PI / 2)
  ctx.lineTo(0, r)
  ctx.arc(0, 0, r, Math.PI / 2, -Math.PI / 2)
  ctx.closePath()
  ctx.restore()
}

function drawHand(
  ctx: CanvasRenderingContext2D,
  W: number, H: number,
  landmarks: number[][],
  tx: ReturnType<typeof makeTransform>,
) {
  if (!tx || landmarks.every(([x, y]) => x === 0 && y === 0)) return
  const pts = landmarks.map((lm) => tx.toC(lm))

  // ── Palm fill ────────────────────────────────────────────────────
  ctx.beginPath()
  ctx.moveTo(pts[PALM_IDX[0]][0], pts[PALM_IDX[0]][1])
  for (let i = 1; i < PALM_IDX.length; i++) ctx.lineTo(pts[PALM_IDX[i]][0], pts[PALM_IDX[i]][1])
  ctx.closePath()
  ctx.fillStyle = FILL
  ctx.fill()
  ctx.strokeStyle = FILL_DK
  ctx.lineWidth = 1.5
  ctx.stroke()

  // ── Bone outlines first (dark) ──────────────────────────────────
  ctx.lineCap = 'round'
  for (const [a, b] of CONNECTIONS) {
    const r = (BONE_W[`${a}-${b}`] ?? 10) / 2
    capsule(ctx, pts[a][0], pts[a][1], pts[b][0], pts[b][1], r + 2)
    ctx.fillStyle = FILL_DK
    ctx.fill()
  }

  // ── Bone fill ───────────────────────────────────────────────────
  for (const [a, b] of CONNECTIONS) {
    const r = (BONE_W[`${a}-${b}`] ?? 10) / 2
    capsule(ctx, pts[a][0], pts[a][1], pts[b][0], pts[b][1], r)
    ctx.fillStyle = FILL
    ctx.fill()
  }

  // ── Highlight strip on each bone ────────────────────────────────
  for (const [a, b] of CONNECTIONS) {
    const r = (BONE_W[`${a}-${b}`] ?? 10) / 2
    capsule(ctx, pts[a][0], pts[a][1], pts[b][0], pts[b][1], r * 0.38)
    ctx.fillStyle = FILL_LT
    ctx.globalAlpha = 0.65
    ctx.fill()
    ctx.globalAlpha = 1
  }

  // ── Joints ───────────────────────────────────────────────────────
  for (let i = 0; i < pts.length; i++) {
    const [cx, cy] = pts[i]
    const isTip = TIPS.has(i)
    const r = isTip ? 11 : 8

    // Dark outline
    ctx.beginPath()
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2)
    ctx.fillStyle = FILL_DK
    ctx.fill()

    // Fill
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fillStyle = FILL
    ctx.fill()

    // Highlight dot
    ctx.beginPath()
    ctx.arc(cx - r * 0.28, cy - r * 0.3, r * 0.38, 0, Math.PI * 2)
    ctx.fillStyle = FILL_LT
    ctx.globalAlpha = 0.7
    ctx.fill()
    ctx.globalAlpha = 1

    // Nail
    if (isTip) {
      ctx.beginPath()
      ctx.ellipse(cx, cy - r * 0.4, r * 0.65, r * 0.42, 0, 0, Math.PI * 2)
      ctx.fillStyle = NAIL_C
      ctx.fill()
    }
  }
}

export function SignAvatar({ phraseId, size = 340 }: { phraseId: string; size?: number }) {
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
        drawHand(ctx, canvas.width, canvas.height, frame.slice(0, 21), tx)
        drawHand(ctx, canvas.width, canvas.height, frame.slice(21, 42), tx)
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
      className="rounded-2xl shadow-lift"
    />
  )
}
