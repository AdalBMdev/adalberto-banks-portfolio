import { SWARM_PALETTE } from './FigmaToolIcons'

export interface BoxRect {
  x: number
  y: number
  w: number
  h: number
}

export interface SpacingMeasure {
  x1: number
  y1: number
  x2: number
  y2: number
  mx: number
  my: number
  label: string
}

export interface DragSvgSlotRefs {
  group: SVGGElement | null
  dstRect: SVGRectElement | null
  line: SVGLineElement | null
  pill: SVGRectElement | null
  text: SVGTextElement | null
}

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

export function easeOutCubic(t: number): number {
  const u = 1 - t
  return 1 - u * u * u
}

export function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2
}

export function curvedLerp(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  t: number,
  bend: number
): { x: number; y: number } {
  if (t <= 0) return { x: x0, y: y0 }
  if (t >= 1) return { x: x1, y: y1 }
  const dx = x1 - x0
  const dy = y1 - y0
  const len = Math.hypot(dx, dy) || 1
  const arc = Math.sin(Math.PI * t) * bend * Math.min(len, 420)
  return {
    x: x0 + dx * t + (-dy / len) * arc,
    y: y0 + dy * t + (dx / len) * arc,
  }
}

export function measureRelativeBox(
  el: HTMLElement | null,
  containerRect: DOMRect
): BoxRect {
  if (!el) return { x: 40, y: 120, w: 280, h: 140 }
  const r = el.getBoundingClientRect()
  return {
    x: r.left - containerRect.left,
    y: r.top - containerRect.top,
    w: r.width || 280,
    h: r.height || 140,
  }
}

export function computeSpacing(src: BoxRect, dst: BoxRect): SpacingMeasure | null {
  const overlapY = Math.min(src.y + src.h, dst.y + dst.h) - Math.max(src.y, dst.y)
  const overlapX = Math.min(src.x + src.w, dst.x + dst.w) - Math.max(src.x, dst.x)

  if (overlapY > 8) {
    const my = Math.max(src.y, dst.y) + overlapY * 0.5
    const [left, right] = src.x <= dst.x ? [src, dst] : [dst, src]
    const gap = right.x - (left.x + left.w)
    if (gap > 4) {
      return {
        x1: left.x + left.w,
        y1: my,
        x2: right.x,
        y2: my,
        mx: (left.x + left.w + right.x) * 0.5,
        my,
        label: String(Math.round(gap)),
      }
    }
  }

  if (overlapX > 8) {
    const mx = Math.max(src.x, dst.x) + overlapX * 0.5
    const [top, bot] = src.y <= dst.y ? [src, dst] : [dst, src]
    const gap = bot.y - (top.y + top.h)
    if (gap > 4) {
      return {
        x1: mx,
        y1: top.y + top.h,
        x2: mx,
        y2: bot.y,
        mx,
        my: (top.y + top.h + bot.y) * 0.5,
        label: String(Math.round(gap)),
      }
    }
  }

  return null
}

/**
 * Mutates an SVG <g> slot directly at 60–120fps with ZERO React re-renders.
 */
export function applySvgDragOverlay(
  slot: DragSvgSlotRefs | undefined,
  src: BoxRect,
  dst: BoxRect | null
): void {
  if (!slot || !slot.group) return
  if (!dst) {
    slot.group.style.display = 'none'
    return
  }

  slot.group.style.display = ''
  if (slot.dstRect) {
    slot.dstRect.setAttribute('x', dst.x.toFixed(1))
    slot.dstRect.setAttribute('y', dst.y.toFixed(1))
    slot.dstRect.setAttribute('width', Math.max(2, dst.w).toFixed(1))
    slot.dstRect.setAttribute('height', Math.max(2, dst.h).toFixed(1))
  }

  const sp = computeSpacing(src, dst)
  if (sp && slot.line && slot.pill && slot.text) {
    slot.line.style.display = ''
    slot.pill.style.display = ''
    slot.text.style.display = ''
    slot.line.setAttribute('x1', sp.x1.toFixed(1))
    slot.line.setAttribute('y1', sp.y1.toFixed(1))
    slot.line.setAttribute('x2', sp.x2.toFixed(1))
    slot.line.setAttribute('y2', sp.y2.toFixed(1))
    slot.pill.setAttribute('x', (sp.mx - 17).toFixed(1))
    slot.pill.setAttribute('y', (sp.my - 9).toFixed(1))
    slot.text.setAttribute('x', sp.mx.toFixed(1))
    slot.text.setAttribute('y', (sp.my + 3.5).toFixed(1))
    slot.text.textContent = sp.label
  } else {
    if (slot.line) slot.line.style.display = 'none'
    if (slot.pill) slot.pill.style.display = 'none'
    if (slot.text) slot.text.style.display = 'none'
  }
}

export interface FlockBoid {
  id: string
  color: string
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  speed: number
  orbit: number
}

export class FlockSimulator {
  boids: FlockBoid[]

  constructor(count: number, width: number, height: number) {
    this.boids = Array.from({ length: count }, (_, i) => {
      const a = (i / Math.max(1, count)) * Math.PI * 2
      return {
        id: `amb-${i}`,
        color: SWARM_PALETTE[i % SWARM_PALETTE.length],
        x: width * 0.5 + Math.cos(a) * 160,
        y: height * 0.5 + Math.sin(a) * 120,
        vx: -Math.sin(a) * 110,
        vy: Math.cos(a) * 110,
        angle: 0,
        speed: i % 4 === 0 ? 540 : 300 + (i % 5) * 44,
        orbit: 76 + (i % 5) * 22,
      }
    })
  }

  step(
    dt: number,
    t: number,
    w: number,
    h: number,
    pointer: { x: number; y: number } | null,
    limit: number
  ): void {
    const isMobile = w < 640
    const target = pointer ?? {
      x: w * (0.5 + 0.3 * Math.sin(t * 0.43)),
      y: h * (0.52 + 0.28 * Math.sin(t * 0.61 + 1.1)),
    }

    const ringBase = (isMobile ? 76 : 126) * (1 + 0.16 * Math.sin(t * 0.62))
    const spinDir = Math.tanh(Math.cos(t * 0.14) * 3)

    for (let i = 0; i < Math.min(limit, this.boids.length); i++) {
      const b = this.boids[i]
      const dx = b.x - target.x
      const dy = b.y - target.y
      const dist = Math.hypot(dx, dy) || 0.01
      const ux = dx / dist
      const uy = dy / dist
      const theta = Math.atan2(dy, dx)

      const desiredR = ringBase * (1 + 0.26 * Math.sin(3 * theta + t * 0.65)) + (b.orbit - 108) * 0.52
      const tangent = 185 * spinDir
      const radial = Math.max(-1350, Math.min(860, (desiredR - dist) * 3.1))

      let fx = -uy * tangent + ux * radial
      let fy = ux * tangent + uy * radial

      for (let j = 0; j < Math.min(limit, this.boids.length); j++) {
        if (i === j) continue
        const o = this.boids[j]
        const rx = b.x - o.x
        const ry = b.y - o.y
        const d = Math.hypot(rx, ry)
        if (d > 0.1 && d < 62) {
          const push = (1 - d / 62) * 300
          fx += (rx / d) * push
          fy += (ry / d) * push
        }
      }

      const mag = Math.hypot(fx, fy)
      if (mag > b.speed) {
        fx = (fx / mag) * b.speed
        fy = (fy / mag) * b.speed
      }

      b.vx += (fx - b.vx) * 5 * dt
      b.vy += (fy - b.vy) * 5 * dt
      b.x = Math.max(20, Math.min(w - 20, b.x + b.vx * dt))
      b.y = Math.max(20, Math.min(h - 20, b.y + b.vy * dt))

      if (Math.hypot(b.vx, b.vy) > 22) {
        const targetAngle = (Math.atan2(b.vy, b.vx) * 180) / Math.PI + 128
        const diff = ((targetAngle - b.angle + 540) % 360) - 180
        b.angle += diff * Math.min(1, dt * 6.5)
      }
    }
  }
}
