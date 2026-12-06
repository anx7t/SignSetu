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
  '0-1':18,'1-2':16,'2-3':13,'3-4':11,
  '0-5':17,'5-6':15,'6-7':12,'7-8':10,
  '0-9':17,'9-10':15,'10-11':12,'11-12':10,
  '0-13':15,'13-14':14,'14-15':11,'15-16':8,
  '0-17':13,'17-18':12,'18-19':9,'19-20':7,
  '5-9':15,'9-13':15,'13-17':13,
}

const PALM_IDX = [0, 1, 5, 9, 13, 17]
const TIPS = new Set([4, 8, 12, 16, 20])

type Frame = number[][]
const animations = animationsData as unknown as Record<string, Frame[]>
const FPS = 12

const C_MID = '#B8683A'   // mid warm brown (photo 3 dominant tone)
const C_HI  = '#D4956A'   // highlight — lighter inner-palm
const C_LOW = '#7A3B1E'   // shadow — knuckle crease depth
const C_NAI = 'rgba(240,210,185,0.72)'
const C_BG  = '#F9F4F0'   // warm white background

// Compute a single transform for all landmarks in the frame (both hands)
function makeTransform(frame: Frame, W: number, H: number) {
  const pad = 24
  const visible = frame.filter(([x, y]) => x !== 0 || y !== 0)
  if (!visible.length) return null
  const minX = Math.min(...visible.map(([x]) => x))
  const maxX = Math.max(...visible.map(([x]) => x))
  const minY = Math.min(...visible.map(([, y]) => y))
  const maxY = Math.max(...visible.map(([, y]) => y))
  const rX = maxX - minX || 1
  const rY = maxY - minY || 1
  const scale = Math.min((W - pad * 2) / rX, (H - pad * 2) / rY) * 0.94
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

  // Palm fill
  ctx.beginPath()
  ctx.moveTo(pts[PALM_IDX[0]][0], pts[PALM_IDX[0]][1])
  for (let i = 1; i < PALM_IDX.length; i++) ctx.lineTo(pts[PALM_IDX[i]][0], pts[PALM_IDX[i]][1])
  ctx.closePath()
  const pg = ctx.createRadialGradient(pts[9][0], pts[9][1], 4, pts[9][0], pts[9][1], 70)
  pg.addColorStop(0, C_HI)
  pg.addColorStop(1, C_LOW)
  ctx.shadowColor = 'rgba(0,0,0,0.25)'
  ctx.shadowBlur = 12
  ctx.shadowOffsetY = 4
  ctx.fillStyle = pg
  ctx.fill()
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0

  // Bones
  for (const [a, b] of CONNECTIONS) {
    const key = `${a}-${b}`
    const r = (BONE_W[key] ?? 10) / 2
    const [ax, ay] = pts[a]
    const [bx, by] = pts[b]

    // Shadow
    ctx.shadowColor = 'rgba(0,0,0,0.28)'
    ctx.shadowBlur = 7
    ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 3
    capsule(ctx, ax, ay, bx, by, r)
    ctx.fillStyle = C_MID
    ctx.fill()
    ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0

    // Shading gradient
    const angle = Math.atan2(by - ay, bx - ax)
    const nx = -Math.sin(angle) * r * 2
    const ny =  Math.cos(angle) * r * 2
    const mg = ctx.createLinearGradient(ax - nx, ay - ny, ax + nx, ay + ny)
    mg.addColorStop(0, C_HI)
    mg.addColorStop(0.45, C_MID)
    mg.addColorStop(1, C_LOW)
    capsule(ctx, ax, ay, bx, by, r)
    ctx.fillStyle = mg
    ctx.fill()

    // Specular
    capsule(ctx, ax, ay, bx, by, r * 0.28)
    ctx.fillStyle = 'rgba(255,255,255,0.22)'
    ctx.fill()
  }

  // Joints
  for (let i = 0; i < pts.length; i++) {
    const [cx, cy] = pts[i]
    const isTip = TIPS.has(i)
    const r = isTip ? 10 : 7

    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    const jg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 1, cx, cy, r)
    jg.addColorStop(0, C_HI)
    jg.addColorStop(0.6, C_MID)
    jg.addColorStop(1, C_LOW)
    ctx.shadowColor = 'rgba(0,0,0,0.3)'
    ctx.shadowBlur = 6; ctx.shadowOffsetY = 2
    ctx.fillStyle = jg
    ctx.fill()
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0

    if (isTip) {
      ctx.beginPath()
      ctx.ellipse(cx, cy - r * 0.45, r * 0.6, r * 0.38, 0, 0, Math.PI * 2)
      ctx.fillStyle = C_NAI
      ctx.fill()
    }
  }
}

export function SignAvatar({ phraseId, size = 300 }: { phraseId: string; size?: number }) {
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
        ctx.fillStyle = C_BG
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        const frame = frames[idx % frames.length]
        idx++
        // Single transform across both hands so they stay in correct relative positions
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
