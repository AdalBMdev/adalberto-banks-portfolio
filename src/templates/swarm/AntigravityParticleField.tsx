import { useEffect, useRef } from 'react'

export type SwarmTheme = 'light' | 'dark'

interface AntigravityParticleFieldProps {
  theme: SwarmTheme
  morphProgressRef: React.MutableRefObject<number>
  reducedMotion: boolean
}

export interface OrganicRingLayout {
  homeX: Float32Array<ArrayBuffer>
  homeY: Float32Array<ArrayBuffer>
  depth: Float32Array<ArrayBuffer>
  baseAngle: Float32Array<ArrayBuffer>
  orbitRadius: Float32Array<ArrayBuffer>
}

// Coherent concentric polar lattice (like iron filings / Antigravity halo):
// Zero random confetti — particles sit on crisp harmonic rings with an airy center core.
export function generateOrganicRingLayout(
  count: number,
  width: number,
  height: number
): OrganicRingLayout {
  const homeX = new Float32Array(count)
  const homeY = new Float32Array(count)
  const depth = new Float32Array(count)
  const baseAngle = new Float32Array(count)
  const orbitRadius = new Float32Array(count)

  const cx = width * 0.5
  const cy = height * 0.49
  const maxR = Math.hypot(width * 0.55, height * 0.55)
  const minR = Math.min(width, height) * 0.24
  const rxScale = width >= 900 ? 1.24 : 1.04
  const ryScale = 0.92

  // Distribute particles cleanly across concentric rings proportional to circumference
  const ringCount = Math.max(14, Math.min(28, Math.round(Math.sqrt(count / 3.2))))
  let idx = 0

  for (let rIdx = 0; rIdx < ringCount && idx < count; rIdx++) {
    const t = rIdx / (ringCount - 1)
    const r = minR + t * (maxR - minR)
    // More particles on outer/mid rings, proportional to ring radius
    const remaining = count - idx
    const ringsLeft = ringCount - rIdx
    const weight = (0.55 + t * 0.9) / ringsLeft
    const ptsInRing =
      rIdx === ringCount - 1
        ? remaining
        : Math.max(12, Math.min(remaining, Math.round(remaining * weight)))

    const ringOffset = (rIdx % 2) * (Math.PI / ptsInRing)

    for (let p = 0; p < ptsInRing && idx < count; p++) {
      const theta = (p / ptsInRing) * Math.PI * 2 + ringOffset
      homeX[idx] = cx + Math.cos(theta) * r * rxScale
      homeY[idx] = cy + Math.sin(theta) * r * ryScale
      // Depth smoothly rises toward the active mid-halo and tapers at edges
      depth[idx] = 0.4 + 0.6 * Math.sin(t * Math.PI * 0.85 + 0.15)
      baseAngle[idx] = theta
      orbitRadius[idx] = r
      idx++
    }
  }

  return { homeX, homeY, depth, baseAngle, orbitRadius }
}

export function AntigravityParticleField({
  theme,
  morphProgressRef,
  reducedMotion,
}: AntigravityParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const themeRef = useRef<SwarmTheme>(theme)
  themeRef.current = theme

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const getParticleCount = (w: number) => {
      if (reducedMotion) return 420
      if (w >= 1280) return 2100
      if (w >= 768) return 1300
      return 680
    }

    let count = getParticleCount(width)
    let homeX = new Float32Array(count)
    let homeY = new Float32Array(count)
    let depth = new Float32Array(count)
    let x = new Float32Array(count)
    let y = new Float32Array(count)
    let vx = new Float32Array(count)
    let vy = new Float32Array(count)
    let angle = new Float32Array(count)
    let energy = new Float32Array(count)

    const seed = (w: number, h: number) => {
      count = getParticleCount(w)
      const layout = generateOrganicRingLayout(count, w, h)
      homeX = layout.homeX
      homeY = layout.homeY
      depth = layout.depth
      x = new Float32Array(homeX)
      y = new Float32Array(homeY)
      vx = new Float32Array(count)
      vy = new Float32Array(count)
      angle = new Float32Array(count)
      energy = new Float32Array(count)

      for (let i = 0; i < count; i++) {
        angle[i] = layout.baseAngle[i]
      }
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed(width, height)
    }

    resize()

    const pointer = {
      targetX: width * 0.5,
      targetY: height * 0.49,
      x: width * 0.5,
      y: height * 0.49,
      active: false,
      lastMove: 0,
    }

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX
      pointer.targetY = e.clientY
      pointer.active = true
      pointer.lastMove = performance.now()
    }

    const onPointerLeave = () => {
      pointer.active = false
    }

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave, { passive: true })

    let rafId = 0
    const start = performance.now()

    const frame = (now: number) => {
      const t = (now - start) * 0.001
      const morph = Math.max(0, Math.min(1, morphProgressRef.current))
      const isDark = themeRef.current === 'dark'

      if (!pointer.active || now - pointer.lastMove > 4000) {
        pointer.targetX = width * 0.5 + Math.cos(t * 0.4) * Math.min(260, width * 0.22)
        pointer.targetY = height * 0.49 + Math.sin(t * 0.52) * Math.min(140, height * 0.16)
      }
      pointer.x += (pointer.targetX - pointer.x) * 0.09
      pointer.y += (pointer.targetY - pointer.y) * 0.09

      ctx.clearRect(0, 0, width, height)

      // Fade completely to 0 once leaving the first Hero (only visible in Act 1 Hero)
      const fieldAlpha = Math.max(0, 1 - morph * 1.15)
      if (fieldAlpha <= 0.005) {
        if (!reducedMotion) {
          rafId = requestAnimationFrame(frame)
        }
        return
      }
      ctx.globalAlpha = fieldAlpha
      ctx.lineCap = 'round'

      const influenceR = Math.min(340, Math.max(220, width * 0.25))
      const influenceRSq = influenceR * influenceR
      const innerVoid = 76

      if (!reducedMotion) {
        for (let i = 0; i < count; i++) {
          const z = depth[i]
          const hx = homeX[i]
          const hy = homeY[i]

          // Coherent slow breathing ripple across the entire polar lattice
          const distCenter = Math.hypot(hx - width * 0.5, hy - height * 0.49)
          const wave = Math.sin(distCenter * 0.014 - t * 1.45) * 9 * z
          const dirToCenterAngle = Math.atan2(hy - height * 0.49, hx - width * 0.5)
          const tx = hx + Math.cos(dirToCenterAngle) * wave
          const ty = hy + Math.sin(dirToCenterAngle) * wave

          let px = x[i]
          let py = y[i]

          let ax = (tx - px) * 0.06
          let ay = (ty - py) * 0.06

          // Coherent magnetic alignment & wave around cursor
          const dx = pointer.x - px
          const dy = pointer.y - py
          const dSq = dx * dx + dy * dy
          let targetEnergy = 0

          if (dSq < influenceRSq && dSq > 1) {
            const dist = Math.sqrt(dSq)
            const nx = dx / dist
            const ny = dy / dist
            const falloff = 1 - dist / influenceR
            const smoothFalloff = falloff * falloff * (3 - 2 * falloff)
            targetEnergy = smoothFalloff

            if (dist < innerVoid) {
              const repel = (1 - dist / innerVoid) * 2.2
              ax -= nx * repel
              ay -= ny * repel
            } else {
              // Pull smoothly toward a magnetic ring around the pointer
              const ringOffset = dist - influenceR * 0.44
              ax += nx * ringOffset * 0.006 * smoothFalloff
              ay += ny * ringOffset * 0.006 * smoothFalloff
            }

            // Align dash angle cleanly toward the cursor (iron-filing coherence!)
            angle[i] = Math.atan2(dy, dx)
          } else {
            // Outside cursor halo, align cleanly along radial wave direction
            angle[i] = dirToCenterAngle + Math.sin(t * 0.5 + distCenter * 0.005) * 0.15
          }

          energy[i] += (targetEnergy - energy[i]) * 0.12
          vx[i] = (vx[i] + ax) * 0.84
          vy[i] = (vy[i] + ay) * 0.84
          x[i] = px + vx[i]
          y[i] = py + vy[i]
        }
      }

      // Render in 3 coherent energy bands as crisp small circles (zero confetti)
      const bands = isDark
        ? [
            { min: -1, max: 0.18, color: 'rgba(244, 244, 245, 0.17)', radiusAdd: 0 },
            { min: 0.18, max: 0.55, color: 'rgba(129, 140, 248, 0.56)', radiusAdd: 0.55 },
            { min: 0.55, max: 2, color: 'rgba(56, 189, 248, 0.92)', radiusAdd: 1.05 },
          ]
        : [
            { min: -1, max: 0.18, color: 'rgba(24, 24, 27, 0.16)', radiusAdd: 0 },
            { min: 0.18, max: 0.55, color: 'rgba(79, 70, 229, 0.48)', radiusAdd: 0.5 },
            { min: 0.55, max: 2, color: 'rgba(37, 99, 235, 0.88)', radiusAdd: 1.0 },
          ]

      const twoPi = Math.PI * 2
      for (let b = 0; b < bands.length; b++) {
        const band = bands[b]
        ctx.fillStyle = band.color
        ctx.beginPath()

        for (let i = 0; i < count; i++) {
          const en = energy[i]
          if (en <= band.min || en > band.max) continue

          const px = x[i]
          const py = y[i]
          const r = 1.05 + depth[i] * 0.75 + band.radiusAdd + en * 0.55

          ctx.moveTo(px + r, py)
          ctx.arc(px, py, r, 0, twoPi)
        }
        ctx.fill()
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(frame)
      }
    }

    rafId = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [morphProgressRef, reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      className="swarm-antigravity-canvas"
      aria-hidden="true"
    />
  )
}
