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

// Bone thickness — tapers from palm toward fingertips
const BONE_W: Record<string, number> = {
  '0-1':13,'1-2':11,'2-3':9,'3-4':8,
  '0-5':12,'5-6':11,'6-7':9,'7-8':7,
  '0-9':12,'9-10':11,'10-11':9,'11-12':7,
  '0-13':11,'13-14':10,'14-15':8,'15-16':6,
  '0-17':10,'17-18':9,'18-19':7,'19-20':5,
  '5-9':11,'9-13':11,'13-17':10,
}

const PALM_IDX = [0, 1, 5, 9, 13, 17] // palm fill polygon
const TIPS = new Set([4, 8, 12, 16, 20])

type Frame = number[][]
const animations = animationsData as unknown as Record<string, Frame[]>
const FPS = 12

// Hand palette — teal, matches app brand
const SKIN_MID  = '#0D9488'
const SKIN_HI   = '#5EEAD4'
const SKIN_LO   = '#0F766E'
const NAIL      = 'rgba(220,255,250,0.7)'
const BG_COLOR  = '#F0FDFB'

function capsule(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
  w: number,
) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const len   = Math.hypot(x2 - x1, y2 - y1)
  const r     = w / 2

  ctx.save()
  ctx.translate(x1, y1)
  ctx.rotate(angle)
  ctx.beginPath()
  // Manual stadium/capsule path (roundRect not available in all TypeScript libs)
  ctx.moveTo(0, -r)
  ctx.lineTo(len, -r)
  ctx.arc(len, 0, r, -Math.PI / 2, Math.PI / 2)
  ctx.lineTo(0, r)
  ctx.arc(0, 0, r, Math.PI / 2, -Math.PI / 2)
  ctx.closePath()
  ctx.restore()
}

function drawHand(
  ctx: CanvasRenderingContext2D,
  W: number, H: number,
  landmarks: number[][],
) {
  if (landmarks.every(([x, y]) => x === 0 && y === 0)) return

  const pad = 16
  // Auto-scale: find bounding box so hand fills canvas regardless of raw coord range
  const visible = landmarks.filter(([x, y]) => x !== 0 || y !== 0)
  const minX = Math.min(...visible.map(([x]) => x))
  const maxX = Math.max(...visible.map(([x]) => x))
  const minY = Math.min(...visible.map(([, y]) => y))
  const maxY = Math.max(...visible.map(([, y]) => y))
  const rangeX = maxX - minX || 1
  const rangeY = maxY - minY || 1
  const scale  = Math.min((W - pad * 2) / rangeX, (H - pad * 2) / rangeY) * 0.92
  const offX   = (W - rangeX * scale) / 2
  const offY   = (H - rangeY * scale) / 2
  const pts = landmarks.map(([x, y]): [number, number] => [
    offX + (x - minX) * scale,
    offY + (y - minY) * scale,
  ])

  // ── Palm fill ────────────────────────────────────────────────────
  ctx.beginPath()
  const palmPts = PALM_IDX.map((i) => pts[i])
  ctx.moveTo(palmPts[0][0], palmPts[0][1])
  for (let i = 1; i < palmPts.length; i++) ctx.lineTo(palmPts[i][0], palmPts[i][1])
  ctx.closePath()
  const pg = ctx.createRadialGradient(pts[9][0], pts[9][1], 4, pts[9][0], pts[9][1], 55)
  pg.addColorStop(0, SKIN_HI)
  pg.addColorStop(1, SKIN_LO)
  ctx.fillStyle = pg
  ctx.shadowColor = 'rgba(0,0,0,0.22)'
  ctx.shadowBlur = 10
  ctx.shadowOffsetY = 3
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0

  // ── Bones ────────────────────────────────────────────────────────
  for (const [a, b] of CONNECTIONS) {
    const key = `${a}-${b}`
    const w = BONE_W[key] ?? 8
    const [ax, ay] = pts[a]
    const [bx, by] = pts[b]

    // Drop shadow pass
    ctx.shadowColor = 'rgba(0,0,0,0.25)'
    ctx.shadowBlur   = 5
    ctx.shadowOffsetX = 1
    ctx.shadowOffsetY = 2
    capsule(ctx, ax, ay, bx, by, w)
    ctx.fillStyle = SKIN_MID
    ctx.fill()

    ctx.shadowBlur = 0
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0

    // Cross shading gradient (top-highlight → bottom-shadow)
    const angle = Math.atan2(by - ay, bx - ax)
    const nx = -Math.sin(angle) * w
    const ny =  Math.cos(angle) * w
    const mg = ctx.createLinearGradient(ax - nx/2, ay - ny/2, ax + nx/2, ay + ny/2)
    mg.addColorStop(0,   SKIN_HI)
    mg.addColorStop(0.4, SKIN_MID)
    mg.addColorStop(1,   SKIN_LO)
    capsule(ctx, ax, ay, bx, by, w)
    ctx.fillStyle = mg
    ctx.fill()

    // Thin specular streak
    capsule(ctx, ax, ay, bx, by, w * 0.25)
    ctx.fillStyle = 'rgba(255,255,255,0.18)'
    ctx.fill()
  }

  // ── Joints ───────────────────────────────────────────────────────
  for (let i = 0; i < pts.length; i++) {
    const [cx, cy] = pts[i]
    const isTip = TIPS.has(i)
    const r = isTip ? 7.5 : 5.5

    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    const jg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 1, cx, cy, r)
    jg.addColorStop(0, SKIN_HI)
    jg.addColorStop(0.6, SKIN_MID)
    jg.addColorStop(1,   SKIN_LO)
    ctx.shadowColor = 'rgba(0,0,0,0.3)'
    ctx.shadowBlur   = 5
    ctx.shadowOffsetY = 2
    ctx.fillStyle = jg
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0

    // Fingernail at tips
    if (isTip) {
      ctx.beginPath()
      ctx.ellipse(cx, cy - r * 0.45, r * 0.6, r * 0.38, 0, 0, Math.PI * 2)
      ctx.fillStyle = NAIL
      ctx.fill()
    }
  }
}

export function SignAvatar({
  phraseId,
  size = 300,
}: {
  phraseId: string
  size?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef   = useRef<number>(0)

  useEffect(() => {
    const frames = animations[phraseId]
    if (!frames?.length || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')!
    let frameIdx = 0
    let last = 0

    function tick(ts: number) {
      if (ts - last >= 1000 / FPS) {
        last = ts
        ctx.fillStyle = BG_COLOR
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        const frame = frames[frameIdx % frames.length]
        frameIdx++
        drawHand(ctx, canvas.width, canvas.height, frame.slice(0, 21))
        drawHand(ctx, canvas.width, canvas.height, frame.slice(21, 42))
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
