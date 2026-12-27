import { useEffect, useRef } from 'react'
import type { SwarmTheme } from './AntigravityParticleField'
import { CartoonAvatarDeskSvg } from './CartoonAvatarDeskSvg'

interface CursorSwarmEngineProps {
  theme: SwarmTheme
  morphProgressRef: React.MutableRefObject<number>
  buildKey: number
  reducedMotion: boolean
  activeSectionLabel?: string
  sectionBubble?: string | null
  isAtFooter?: boolean
}

interface AgentProfile {
  id: string
  lightColor: string
  darkColor: string
}

// 24 clean tag-free collaborative cursors that live inside the monitor and exit/enter in a train
const AGENT_PROFILES: AgentProfile[] = Array.from({ length: 24 }, (_, i) => ({
  id: `cursor-${i}`,
  lightColor: i % 3 === 0 ? '#18181b' : i % 3 === 1 ? '#2563eb' : '#4f46e5',
  darkColor: i % 3 === 0 ? '#fafafa' : i % 3 === 1 ? '#38bdf8' : '#818cf8',
}))

type CursorMode =
  | 'docked'
  | 'train_out'
  | 'flying'
  | 'placing'
  | 'adjusting'
  | 'snapping'
  | 'return_gather'
  | 'train_in'

interface CursorState {
  x: number
  y: number
  startX: number
  startY: number
  ctrlX: number
  ctrlY: number
  mode: CursorMode
  targetEl: HTMLElement | null
  stageTime: number
  stageDuration: number
  boxSlot: number
  startOffsetX: number
  startOffsetY: number
  nudgeX: number
  nudgeY: number
  scale: number
  opacity: number
}

const MAX_BOX_SLOTS = 9

function quadBezier(p0: number, p1: number, p2: number, t: number): number {
  const inv = 1 - t
  return inv * inv * p0 + 2 * inv * t * p1 + t * t * p2
}

export function CursorSwarmEngine({
  theme,
  morphProgressRef,
  buildKey,
  reducedMotion,
  activeSectionLabel = 'HERO',
  sectionBubble = null,
  isAtFooter = false,
}: CursorSwarmEngineProps) {
  const cursorRefs = useRef<(HTMLDivElement | null)[]>([])
  const boxRefs = useRef<(HTMLDivElement | null)[]>([])
  const boxDimRefs = useRef<(HTMLSpanElement | null)[]>([])
  const guideHRef = useRef<HTMLDivElement | null>(null)
  const guideVRef = useRef<HTMLDivElement | null>(null)
  const portalRef = useRef<HTMLDivElement | null>(null)
  const portalScreenRef = useRef<HTMLDivElement | null>(null)
  const themeRef = useRef<SwarmTheme>(theme)
  themeRef.current = theme

  useEffect(() => {
    const pieces = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.swarm-app [data-swarm-piece], .swarm-app [data-swarm-block]'
      )
    )

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      pieces.forEach((el) => {
        el.setAttribute('data-swarm-state', 'built')
        el.style.removeProperty('--sw-tx')
        el.style.removeProperty('--sw-ty')
        el.style.removeProperty('--sw-scale')
      })
      return
    }

    pieces.forEach((el) => {
      const rect = el.getBoundingClientRect()
      if (rect.bottom < 0) {
        el.setAttribute('data-swarm-state', 'built')
      } else {
        el.setAttribute('data-swarm-state', 'pending')
        el.style.setProperty('--sw-tx', '0px')
        el.style.setProperty('--sw-ty', '16px')
        el.style.setProperty('--sw-scale', '0.92')
      }
    })

    const queue: HTMLElement[] = []
    const inFlight = new Set<HTMLElement>()
    const usedBoxes = new Array<boolean>(MAX_BOX_SLOTS).fill(false)
    const returnQueue: number[] = []

    const enqueue = (el: HTMLElement) => {
      if (
        el.getAttribute('data-swarm-state') === 'pending' &&
        !inFlight.has(el) &&
        !queue.includes(el)
      ) {
        queue.push(el)
        queue.sort((a, b) => {
          const ra = a.getBoundingClientRect()
          const rb = b.getBoundingClientRect()
          return ra.top - rb.top || ra.left - rb.left
        })
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement
          if (entry.isIntersecting) {
            enqueue(el)
          } else if (
            entry.boundingClientRect.bottom < -40 &&
            el.getAttribute('data-swarm-state') === 'pending'
          ) {
            el.setAttribute('data-swarm-state', 'built')
            el.style.setProperty('--sw-tx', '0px')
            el.style.setProperty('--sw-ty', '0px')
            el.style.setProperty('--sw-scale', '1')
            inFlight.delete(el)
          }
        })
      },
      { rootMargin: '90px 0px -20px 0px', threshold: 0.02 }
    )

    pieces.forEach((el) => observer.observe(el))

    const getScreenPortal = () => {
      const screenEl = portalScreenRef.current
      if (screenEl) {
        const r = screenEl.getBoundingClientRect()
        if (r.width > 0) {
          return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 }
        }
      }
      return { x: 74, y: window.innerHeight - 66 }
    }

    const origin0 = getScreenPortal()
    const agents: CursorState[] = AGENT_PROFILES.map(() => ({
      x: origin0.x,
      y: origin0.y,
      startX: origin0.x,
      startY: origin0.y,
      ctrlX: origin0.x,
      ctrlY: origin0.y - 60,
      mode: 'docked',
      targetEl: null,
      stageTime: 0,
      stageDuration: 0.36,
      boxSlot: -1,
      startOffsetX: 0,
      startOffsetY: 0,
      nudgeX: 0,
      nudgeY: 0,
      scale: 0.14,
      opacity: 0,
    }))

    let lastScrollY = window.scrollY
    let scrollVelocity = 0
    let exitTrainCooldown = 0
    let entryTrainCooldown = 0
    let portalPulse = 0
    let rafId = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) * 0.001)
      lastTime = now

      const vw = window.innerWidth
      const vh = window.innerHeight
      const morph = Math.max(0, Math.min(1, morphProgressRef.current))
      const portal = getScreenPortal()

      // Shared Exit Rail waypoint (above-right of monitor) & Entry Rail station (right-above of monitor)
      const exitStationX = portal.x + 88
      const exitStationY = portal.y - 96
      const exitCtrlX = portal.x + 12
      const exitCtrlY = portal.y - 84

      const entryStationX = portal.x + 116
      const entryStationY = portal.y - 54
      const entryCtrlX = portal.x + 76
      const entryCtrlY = portal.y - 16

      const curScrollY = window.scrollY
      scrollVelocity = scrollVelocity * 0.85 + Math.abs(curScrollY - lastScrollY) * 0.15
      lastScrollY = curScrollY

      let activeGuideX: number | null = null
      let activeGuideY: number | null = null

      if (morph > 0.12) {
        pieces.forEach((el) => {
          if (el.getAttribute('data-swarm-state') === 'pending') {
            const rect = el.getBoundingClientRect()
            if (rect.bottom < -40) {
              el.setAttribute('data-swarm-state', 'built')
              el.style.setProperty('--sw-tx', '0px')
              el.style.setProperty('--sw-ty', '0px')
              el.style.setProperty('--sw-scale', '1')
            } else if (rect.top < vh * 0.94 && rect.bottom > 0) {
              enqueue(el)
            }
          }
        })
      }

      // EXIT TRAIN: Dispatch docked cursors one-by-one — accelerates sharply on fast scroll
      exitTrainCooldown -= dt
      const isFastScroll = scrollVelocity > 18
      const maxConcurrent = vw < 768 ? (isFastScroll ? 5 : 3) : isFastScroll ? MAX_BOX_SLOTS : 6
      if (morph > 0.14 && queue.length > 0 && exitTrainCooldown <= 0) {
        const boxSlot = usedBoxes.findIndex((u, idx) => !u && idx < maxConcurrent)
        const freeIdx = agents.findIndex((a) => a.mode === 'docked')
        if (boxSlot !== -1 && freeIdx !== -1) {
          const nextEl = queue.shift()
          if (nextEl && nextEl.getAttribute('data-swarm-state') === 'pending') {
            const rect = nextEl.getBoundingClientRect()
            if (rect.bottom < -30 || (isFastScroll && rect.top < 20)) {
              nextEl.setAttribute('data-swarm-state', 'built')
              nextEl.style.setProperty('--sw-tx', '0px')
              nextEl.style.setProperty('--sw-ty', '0px')
              nextEl.style.setProperty('--sw-scale', '1')
            } else {
              const ag = agents[freeIdx]
              usedBoxes[boxSlot] = true
              inFlight.add(nextEl)
              ag.x = portal.x
              ag.y = portal.y
              ag.scale = 0.14
              ag.opacity = 0
              ag.mode = 'train_out'
              ag.targetEl = nextEl
              ag.stageTime = 0
              ag.stageDuration = 0.32
              ag.boxSlot = boxSlot
              const signX = rect.left < vw * 0.5 ? -1 : 1
              ag.startOffsetX = signX * (20 + Math.random() * 20)
              ag.startOffsetY = 18 + Math.random() * 14
              ag.nudgeX = -signX * (6 + Math.random() * 7)
              ag.nudgeY = -(4 + Math.random() * 5)
              portalPulse = 1
              exitTrainCooldown = Math.max(0.014, 0.09 - scrollVelocity * 0.004)
            }
          }
        }
      }

      // ENTRY TRAIN: Release returning cursors one-by-one into the landing rail
      entryTrainCooldown -= dt
      if (returnQueue.length > 0 && entryTrainCooldown <= 0) {
        const headIdx = returnQueue[0]
        const headAg = agents[headIdx]
        if (headAg && headAg.mode === 'return_gather') {
          const distToStation = Math.hypot(entryStationX - headAg.x, entryStationY - headAg.y)
          if (distToStation < 34) {
            returnQueue.shift()
            headAg.mode = 'train_in'
            headAg.stageTime = 0
            headAg.stageDuration = 0.44
            headAg.startX = headAg.x
            headAg.startY = headAg.y
            entryTrainCooldown = 0.095
          }
        } else {
          returnQueue.shift()
        }
      }

      let activeOutside = 0
      // Accelerate cursor creation speed sharply (up to 5.5x) when user scrolls fast
      const speedMult = 1 + Math.min(4.5, scrollVelocity * 0.085)

      for (let i = 0; i < agents.length; i++) {
        const ag = agents[i]
        const node = cursorRefs.current[i]
        const profile = AGENT_PROFILES[i]
        const color = themeRef.current === 'dark' ? profile.darkColor : profile.lightColor

        if (morph <= 0.06 && ag.mode === 'docked') {
          ag.x = portal.x
          ag.y = portal.y
          ag.opacity = 0
          ag.scale = 0.14
          if (node) {
            node.style.opacity = '0'
            node.style.transform = `translate3d(${ag.x}px, ${ag.y}px, 0) scale(0.14)`
          }
          continue
        }

        if (ag.mode === 'train_out' && ag.targetEl) {
          // Ride the shared departure rail out of the monitor screen in a synchronized train!
          activeOutside++
          ag.stageTime += dt * speedMult
          const p = Math.min(1, ag.stageTime / ag.stageDuration)
          const ease = 1 - Math.pow(1 - p, 2.2)

          ag.x = quadBezier(portal.x, exitCtrlX, exitStationX, ease)
          ag.y = quadBezier(portal.y, exitCtrlY, exitStationY, ease)
          ag.scale = 0.14 + Math.min(1, p * 2.2) * 0.86
          ag.opacity = Math.min(1, p * 3.8)

          if (p >= 1) {
            ag.mode = 'flying'
            ag.stageTime = 0
            ag.stageDuration = 0.34
            ag.startX = ag.x
            ag.startY = ag.y
            const rect = ag.targetEl.getBoundingClientRect()
            const tx = Math.max(12, Math.min(vw - 24, rect.left + ag.startOffsetX))
            const ty = Math.max(20, Math.min(vh - 24, rect.top + ag.startOffsetY))
            ag.ctrlX = (ag.startX + tx) * 0.5
            ag.ctrlY = Math.min(ag.startY, ty) - 48
          }
        } else if (ag.mode === 'flying' && ag.targetEl) {
          activeOutside++
          ag.stageTime += dt * speedMult
          const p = Math.min(1, ag.stageTime / ag.stageDuration)
          const ease = 1 - Math.pow(1 - p, 3)

          const rect = ag.targetEl.getBoundingClientRect()
          const tx = Math.max(12, Math.min(vw - 24, rect.left + ag.startOffsetX))
          const ty = Math.max(20, Math.min(vh - 24, rect.top + ag.startOffsetY))

          ag.x = quadBezier(ag.startX, ag.ctrlX, tx, ease)
          ag.y = quadBezier(ag.startY, ag.ctrlY, ty, ease)
          ag.scale = 1
          ag.opacity = 1

          if (p >= 1) {
            ag.mode = 'placing'
            ag.stageTime = 0
            ag.targetEl.setAttribute('data-swarm-state', 'building')
          }
        } else if (ag.mode === 'placing' && ag.targetEl) {
          activeOutside++
          ag.stageTime += dt * speedMult
          const p = Math.min(1, ag.stageTime / 0.36)
          const ease = 1 - Math.pow(1 - p, 3)

          const tx = ag.startOffsetX * (1 - ease * 0.65)
          const ty = ag.startOffsetY * (1 - ease * 0.65)
          const sc = 0.88 + ease * 0.07

          ag.targetEl.style.setProperty('--sw-tx', `${tx.toFixed(1)}px`)
          ag.targetEl.style.setProperty('--sw-ty', `${ty.toFixed(1)}px`)
          ag.targetEl.style.setProperty('--sw-scale', sc.toFixed(3))

          const rect = ag.targetEl.getBoundingClientRect()
          const curW = Math.max(16, rect.width * (0.45 + ease * 0.55))
          const curH = Math.max(14, rect.height * (0.45 + ease * 0.55))

          ag.x = rect.left + curW
          ag.y = rect.top + curH
          ag.scale = 1
          ag.opacity = 1

          const boxEl = boxRefs.current[ag.boxSlot]
          const dimEl = boxDimRefs.current[ag.boxSlot]
          if (boxEl) {
            boxEl.style.opacity = '1'
            boxEl.style.borderColor = color
            boxEl.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`
            boxEl.style.width = `${curW}px`
            boxEl.style.height = `${curH}px`
          }
          if (dimEl) {
            dimEl.style.backgroundColor = color
            dimEl.style.color =
              themeRef.current === 'dark' && color === '#fafafa' ? '#09090b' : '#ffffff'
            dimEl.textContent = `${Math.round(curW)} × ${Math.round(curH)}`
          }

          if (p >= 1) {
            ag.mode = 'adjusting'
            ag.stageTime = 0
          }
        } else if (ag.mode === 'adjusting' && ag.targetEl) {
          activeOutside++
          ag.stageTime += dt * speedMult
          const p = Math.min(1, ag.stageTime / 0.4)
          const wave = Math.sin(p * Math.PI)
          const tx = ag.startOffsetX * 0.35 * (1 - p) + ag.nudgeX * wave
          const ty = ag.startOffsetY * 0.35 * (1 - p) + ag.nudgeY * wave
          const sc = 0.95 + p * 0.05 + wave * 0.022

          ag.targetEl.style.setProperty('--sw-tx', `${tx.toFixed(1)}px`)
          ag.targetEl.style.setProperty('--sw-ty', `${ty.toFixed(1)}px`)
          ag.targetEl.style.setProperty('--sw-scale', sc.toFixed(3))

          const rect = ag.targetEl.getBoundingClientRect()
          ag.x = rect.right
          ag.y = rect.bottom
          activeGuideX = rect.left
          activeGuideY = rect.top

          const boxEl = boxRefs.current[ag.boxSlot]
          const dimEl = boxDimRefs.current[ag.boxSlot]
          if (boxEl) {
            boxEl.style.opacity = '1'
            boxEl.style.borderColor = color
            boxEl.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`
            boxEl.style.width = `${rect.width}px`
            boxEl.style.height = `${rect.height}px`
          }
          if (dimEl) {
            dimEl.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`
          }

          if (p >= 1) {
            ag.mode = 'snapping'
            ag.stageTime = 0
          }
        } else if (ag.mode === 'snapping' && ag.targetEl) {
          activeOutside++
          ag.stageTime += dt * speedMult
          const p = Math.min(1, ag.stageTime / 0.16)

          ag.targetEl.style.setProperty('--sw-tx', '0px')
          ag.targetEl.style.setProperty('--sw-ty', '0px')
          ag.targetEl.style.setProperty('--sw-scale', '1')

          const rect = ag.targetEl.getBoundingClientRect()
          ag.x = rect.right
          ag.y = rect.bottom
          activeGuideX = rect.left
          activeGuideY = rect.top

          const boxEl = boxRefs.current[ag.boxSlot]
          if (boxEl) {
            boxEl.style.opacity = String(1 - p)
            boxEl.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`
            boxEl.style.width = `${rect.width}px`
            boxEl.style.height = `${rect.height}px`
          }

          if (p >= 1) {
            ag.targetEl.setAttribute('data-swarm-state', 'built')
            inFlight.delete(ag.targetEl)
            if (boxEl) boxEl.style.opacity = '0'
            usedBoxes[ag.boxSlot] = false
            ag.boxSlot = -1
            ag.targetEl = null

            // Line up cleanly at the entry train station
            ag.mode = 'return_gather'
            ag.stageTime = 0
            if (!returnQueue.includes(i)) returnQueue.push(i)
          }
        } else if (ag.mode === 'return_gather') {
          // Form a crisp single-file waiting line behind the entry station!
          activeOutside++
          const queuePos = Math.max(0, returnQueue.indexOf(i))
          const slotX = entryStationX + queuePos * 20
          const slotY = entryStationY - queuePos * 8

          ag.x += (slotX - ag.x) * Math.min(1, dt * 7.5)
          ag.y += (slotY - ag.y) * Math.min(1, dt * 7.5)
          ag.scale = 1
          ag.opacity = 0.92
        } else if (ag.mode === 'train_in') {
          // Ride the shared landing rail cleanly back inside the monitor screen!
          activeOutside++
          ag.stageTime += dt
          const p = Math.min(1, ag.stageTime / ag.stageDuration)
          const ease = p * p * (3 - 2 * p)

          ag.x = quadBezier(ag.startX, entryCtrlX, portal.x, ease)
          ag.y = quadBezier(ag.startY, entryCtrlY, portal.y, ease)

          if (p > 0.65) {
            const tail = (p - 0.65) / 0.35
            ag.scale = Math.max(0.12, 1 - tail * 0.88)
            ag.opacity = Math.max(0, 1 - tail)
          } else {
            ag.scale = 1
            ag.opacity = 0.95
          }

          if (p >= 1) {
            ag.mode = 'docked'
            ag.x = portal.x
            ag.y = portal.y
            ag.opacity = 0
            ag.scale = 0.14
            portalPulse = 1
          }
        } else {
          // Living inside the monitor screen (0 cursors orbiting outside)
          ag.x = portal.x
          ag.y = portal.y
          ag.opacity = 0
          ag.scale = 0.14
        }

        if (node) {
          node.style.opacity = String(ag.opacity)
          node.style.transform = `translate3d(${ag.x}px, ${ag.y}px, 0) scale(${ag.scale})`
        }
      }

      // Workstation portal stays visible once user enters Act 2
      portalPulse = Math.max(0, portalPulse - dt * 2.2)
      if (portalRef.current) {
        const portalAlpha = Math.max(0, Math.min(1, (morph - 0.06) * 3))
        portalRef.current.style.opacity = String(portalAlpha)
        portalRef.current.style.transform = `translate3d(0, ${(1 - portalAlpha) * 16}px, 0)`
        portalRef.current.setAttribute(
          'data-active',
          activeOutside > 0 || portalPulse > 0.12 ? 'true' : 'false'
        )
      }

      if (guideHRef.current) {
        if (activeGuideY !== null && morph > 0.14) {
          guideHRef.current.style.opacity = '0.32'
          guideHRef.current.style.transform = `translate3d(0, ${activeGuideY}px, 0)`
        } else {
          guideHRef.current.style.opacity = '0'
        }
      }
      if (guideVRef.current) {
        if (activeGuideX !== null && morph > 0.14) {
          guideVRef.current.style.opacity = '0.32'
          guideVRef.current.style.transform = `translate3d(${activeGuideX}px, 0, 0)`
        } else {
          guideVRef.current.style.opacity = '0'
        }
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
      boxRefs.current.forEach((b) => {
        if (b) b.style.opacity = '0'
      })
    }
  }, [buildKey, morphProgressRef, reducedMotion])

  if (reducedMotion) return null

  return (
    <div className="swarm-cursor-layer" aria-hidden="true">
      <div ref={guideHRef} className="swarm-guide swarm-guide--h" />
      <div ref={guideVRef} className="swarm-guide swarm-guide--v" />

      {/* 1px Figma selection frames with 4 corner resize handles */}
      {Array.from({ length: MAX_BOX_SLOTS }).map((_, idx) => (
        <div
          key={`box-${idx}`}
          ref={(el) => {
            boxRefs.current[idx] = el
          }}
          className="swarm-selection-box"
        >
          <span className="sw-sel-handle sw-sel-handle--tl" />
          <span className="sw-sel-handle sw-sel-handle--tr" />
          <span className="sw-sel-handle sw-sel-handle--bl" />
          <span className="sw-sel-handle sw-sel-handle--br" />
          <span
            ref={(el) => {
              boxDimRefs.current[idx] = el
            }}
            className="swarm-selection-dims"
          />
        </div>
      ))}

      {/* Corner Cartoon Avatar + Desk Portal showing live active section & farewell bubble in footer */}
      <div
        ref={portalRef}
        className={`swarm-portal-dock${isAtFooter ? ' is-at-footer' : ''}`}
        data-active="false"
      >
        {sectionBubble ? (
          <div
            className={`swarm-dock-bubble${isAtFooter ? ' is-footer-bubble' : ''}`}
            key={sectionBubble}
          >
            <span>{sectionBubble}</span>
          </div>
        ) : null}

        <CartoonAvatarDeskSvg
          variant="dock"
          pose={isAtFooter ? 'wave' : 'idle'}
          activeSectionLabel={activeSectionLabel}
          screenRef={portalScreenRef}
        />

        <div className="swarm-portal-dock__meta" aria-live="polite">
          <span className="swarm-portal-dock__dot" />
          <span className="swarm-portal-dock__section">{activeSectionLabel}</span>
        </div>
      </div>

      {/* 24 Clean, Tag-Free Collaborative Cursors */}
      {AGENT_PROFILES.map((agent, idx) => {
        const color = theme === 'dark' ? agent.darkColor : agent.lightColor
        return (
          <div
            key={agent.id}
            ref={(el) => {
              cursorRefs.current[idx] = el
            }}
            className="swarm-agent-cursor"
          >
            <svg
              width="14"
              height="16"
              viewBox="0 0 18 20"
              fill="none"
              className="swarm-agent-arrow"
            >
              <path
                d="M1.5 1.5L15.5 9.2L9.1 11.1L6.6 17.8L1.5 1.5Z"
                fill={color}
                stroke={theme === 'dark' ? '#09090b' : '#ffffff'}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )
      })}
    </div>
  )
}
