import { useEffect, useRef } from 'react'
import type { BoxRect } from './figma/FigmaChoreoPrimitives'
import { FigmaToolSvg, type ToolKind } from './figma/FigmaToolIcons'
import {
  SwarmTaskEngine,
  type DupGroupSpec,
  type OverlayPrimitive,
} from './figma/SwarmTaskEngine'

interface FigmaSectionDirectorProps {
  active: boolean
  buildKey: number
  locale?: string
  reducedMotion: boolean
}

const MAX_DOM_CURSORS = 30
const MAX_SVG_GUIDES = 14
const MAX_SVG_BOXES = 20
const MAX_SVG_MEASURES = 10
const MAX_SVG_PENS = 8

const ALL_TOOLS: ToolKind[] = ['arrow', 'crosshair', 'ibeam', 'pen', 'duplicate', 'ew', 'ns']

function docBox(el: HTMLElement, scrollY: number, sticky = false): BoxRect {
  const r = el.getBoundingClientRect()
  return {
    x: r.left,
    y: sticky ? r.top : r.top + scrollY,
    w: Math.max(2, r.width),
    h: Math.max(2, r.height),
  }
}

/** Collect meaningful leaf/block text elements inside a card for parallel atomic typing/editing */
function collectCardTextFields(card: HTMLElement): HTMLElement[] {
  const selectors = [
    '.ed-mono-label',
    '.ed-ledger__company',
    'h3',
    '.ed-project-row__subtitle',
    '.ed-project-row__desc',
    '.ed-project-row__stack',
    '.ed-ledger__summary',
    '.sw-fcell__title',
    '.sw-fcell__body',
    '.highlight-card-title',
    '.highlight-card-description',
    '.ed-edu-row__main p',
  ]
  const found: HTMLElement[] = []
  const seen = new Set<HTMLElement>()

  for (const sel of selectors) {
    const matches = card.querySelectorAll<HTMLElement>(sel)
    matches.forEach((el) => {
      if (!seen.has(el) && el.textContent?.trim()) {
        seen.add(el)
        found.push(el)
      }
    })
  }

  // Fallback for simple single-label elements (nav links, CTA buttons, footer items)
  if (found.length === 0) {
    const span = card.querySelector<HTMLElement>('span')
    if (span && span.textContent?.trim()) {
      found.push(span)
    } else if (card.childElementCount === 0 && card.textContent?.trim()) {
      found.push(card)
    }
  }

  return found.slice(0, 4)
}

/**
 * Full-portfolio authentic `califa/swarm-site` engine & 60–120fps direct-DOM renderer:
 * - Atomizes Header, Hero, Sections 01–07 (including Contact 3×2 grid), and Footer into 100+ tasks.
 * - Dynamic edge-spawning cursor pool: extra cursors enter from screen edges on burst work and
 *   `leave()` off-screen when idle (ZERO frozen mice parked in the middle!).
 * - Dark `#2C2C2C` viewport Figma rulers slide in smoothly when guides/boxes are active.
 * - Grand Finale: once the whole portfolio finishes building, smoothly launches the authentic
 *   24-cursor swirling `flock()` ribbon orbiting the user's mouse cursor!
 */
export function FigmaSectionDirector({
  active,
  buildKey,
  locale = 'es',
  reducedMotion,
}: FigmaSectionDirectorProps) {
  const topRulerRef = useRef<HTMLDivElement | null>(null)
  const leftRulerRef = useRef<HTMLDivElement | null>(null)
  const cornerRef = useRef<HTMLDivElement | null>(null)
  const topRulerSelRef = useRef<SVGRectElement | null>(null)
  const leftRulerSelRef = useRef<SVGRectElement | null>(null)

  const svgRef = useRef<SVGSVGElement | null>(null)
  const guideLineRefs = useRef<(SVGLineElement | null)[]>([])
  const penGroupRefs = useRef<(SVGGElement | null)[]>([])
  const penLineRefs = useRef<(SVGLineElement | null)[]>([])
  const penDotARefs = useRef<(SVGCircleElement | null)[]>([])
  const penDotBRefs = useRef<(SVGCircleElement | null)[]>([])

  const boxGroupRefs = useRef<(SVGGElement | null)[]>([])
  const boxRectRefs = useRef<(SVGRectElement | null)[]>([])
  const boxHandleRefs = useRef<(SVGRectElement | null)[][]>(
    Array.from({ length: MAX_SVG_BOXES }, () => [null, null, null, null])
  )
  const boxPillRefs = useRef<(SVGRectElement | null)[]>([])
  const boxTextRefs = useRef<(SVGTextElement | null)[]>([])
  const boxDashHRefs = useRef<(SVGLineElement | null)[]>([])
  const boxDashVRefs = useRef<(SVGLineElement | null)[]>([])

  const measGroupRefs = useRef<(SVGGElement | null)[]>([])
  const measLineRefs = useRef<(SVGLineElement | null)[]>([])
  const measPillRefs = useRef<(SVGRectElement | null)[]>([])
  const measTextRefs = useRef<(SVGTextElement | null)[]>([])

  const cursorRefs = useRef<(HTMLDivElement | null)[]>([])
  const cursorIconRefs = useRef<Record<ToolKind, (HTMLSpanElement | null)[]>>({
    arrow: [],
    crosshair: [],
    ibeam: [],
    pen: [],
    duplicate: [],
    ew: [],
    ns: [],
  })

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('.swarm-app [data-figma-section]')
    )
    if (sections.length === 0) return

    const restoreAllClean = () => {
      sections.forEach((sec) => {
        sec.setAttribute('data-figma-state', 'done')
        sec
          .querySelectorAll<HTMLElement>(
            '[data-figma-title], [data-figma-subtext], [data-figma-dup-item], [data-figma-rect], [data-figma-text]'
          )
          .forEach((el) => {
            el.classList.add('is-figma-visible')
            el.classList.remove('is-figma-selected', 'is-figma-highlight', 'is-text-selected')
            el.style.transform = ''
            el.style.clipPath = ''
            el.style.zIndex = ''
            el.style.opacity = ''
            el.style.minHeight = ''
            if (el.dataset.figmaOrigText) {
              el.textContent = el.dataset.figmaOrigText
              delete el.dataset.figmaOrigText
            }
          })
        sec.querySelectorAll<HTMLElement>('[data-figma-pen-line]').forEach((el) => {
          el.style.transform = ''
        })
      })
    }

    if (reducedMotion || !active) {
      restoreAllClean()
      return
    }

    const scrollY0 = window.scrollY
    const vw0 = window.innerWidth || 1280
    const vh0 = window.innerHeight || 800

    // Calculate strict initial frontier = bottom of Hero (so ONLY Header + Hero build at scrollY = 0!)
    const heroEl = document.querySelector<HTMLElement>('.swarm-app [data-figma-section="hero"]')
    const heroBottomDoc = heroEl
      ? heroEl.getBoundingClientRect().bottom + scrollY0 - 24
      : vh0 * 0.92
    const initialFrontier = scrollY0 > 40 ? scrollY0 + vh0 * 0.8 : heroBottomDoc

    const engine = new SwarmTaskEngine(vw0, vh0, initialFrontier)
    let uid = 0
    const nextUid = (prefix: string) => `${prefix}-${uid++}`

    // Scan EVERY section & atomize EVERY component into real Figma tasks!
    sections.forEach((sec) => {
      const sectionId = sec.getAttribute('data-figma-section') || nextUid('sec')
      const isSticky = sectionId === 'header'
      sec.setAttribute('data-figma-state', isSticky || sectionId === 'hero' ? 'building' : 'waiting')

      const secBox = docBox(sec, scrollY0, isSticky)
      const triggerBaseY = isSticky ? 0 : secBox.y

      // 1. Pen lines (horizontal & vertical dividers)
      const penDeps: string[] = []
      sec.querySelectorAll<HTMLElement>('[data-figma-pen-line]').forEach((lineEl) => {
        const axis: 'h' | 'v' = lineEl.dataset.figmaPenAxis === 'v' ? 'v' : 'h'
        const lb = docBox(lineEl, scrollY0, isSticky)
        lineEl.style.transform = axis === 'h' ? 'scaleX(0)' : 'scaleY(0)'
        const pId = engine.addPen(
          {
            id: nextUid('pen'),
            el: lineEl,
            axis,
            x1: lb.x,
            y1: lb.y,
            x2: axis === 'h' ? lb.x + lb.w : lb.x,
            y2: axis === 'v' ? lb.y + lb.h : lb.y,
            sticky: isSticky,
          },
          sectionId,
          isSticky ? 0 : lb.y
        )
        penDeps.push(pId)
      })

      // 2. Pulled Red Figma Alignment Guide for major sections (Hero, Projects, Experience, Contact)
      let leftGuideId: string | undefined
      let rightGuideId: string | undefined
      if (
        !isSticky &&
        (sectionId === 'hero' ||
          sectionId === 'projects' ||
          sectionId === 'experience' ||
          sectionId === 'contact')
      ) {
        const titleEl = sec.querySelector<HTMLElement>('[data-figma-title]')
        if (titleEl) {
          const tb = docBox(titleEl, scrollY0)
          leftGuideId = nextUid('guide-l')
          engine.addGuide(
            {
              id: leftGuideId,
              axis: 'x',
              pos: tb.x,
              cur: tb.x,
              vis: false,
              op: 1,
              flash: 0,
              dragging: false,
              targetEl: titleEl,
            },
            sectionId,
            triggerBaseY
          )
        }
        if (sectionId === 'contact') {
          const subEl = sec.querySelector<HTMLElement>('[data-figma-subtext]')
          if (subEl) {
            const sb = docBox(subEl, scrollY0)
            rightGuideId = nextUid('guide-r')
            engine.addGuide(
              {
                id: rightGuideId,
                axis: 'x',
                pos: sb.x,
                cur: sb.x,
                vis: false,
                op: 1,
                flash: 0,
                dragging: false,
                targetEl: subEl,
              },
              sectionId,
              triggerBaseY
            )
          }
        }
      }

      // 3. Section Index / Eyebrow / Subtexts / Title (`grow: true`) — lock minHeight to prevent vertical layout shift!
      sec.querySelectorAll<HTMLElement>('[data-figma-text]').forEach((tEl) => {
        const orig = tEl.dataset.figmaOrigText || tEl.textContent || ''
        tEl.dataset.figmaOrigText = orig
        const tb = docBox(tEl, scrollY0, isSticky)
        if (tb.h > 4) tEl.style.minHeight = `${Math.ceil(tb.h)}px`
        tEl.classList.remove('is-figma-visible')
        tEl.textContent = '\u00A0'
        engine.addText(
          {
            id: nextUid('txt'),
            el: tEl,
            original: orig,
            box: tb,
            sticky: isSticky,
            dx: 0,
            dy: 0,
            scale: 1,
          },
          sectionId,
          isSticky ? 0 : tb.y
        )
      })

      const titleEl = sec.querySelector<HTMLElement>('[data-figma-title]')
      if (titleEl) {
        const orig = titleEl.dataset.figmaOrigText || titleEl.textContent || ''
        titleEl.dataset.figmaOrigText = orig
        const tb = docBox(titleEl, scrollY0, isSticky)
        if (tb.h > 4) titleEl.style.minHeight = `${Math.ceil(tb.h)}px`
        titleEl.classList.remove('is-figma-visible')
        titleEl.textContent = '\u00A0'
        engine.addText(
          {
            id: nextUid('title'),
            el: titleEl,
            original: orig,
            box: tb,
            grow: !isSticky,
            snapGuideId: leftGuideId,
            sticky: isSticky,
            dx: 0,
            dy: 0,
            scale: 1,
          },
          sectionId,
          isSticky ? 0 : tb.y
        )
      }

      sec.querySelectorAll<HTMLElement>('[data-figma-subtext]').forEach((subEl, sIdx) => {
        const orig = subEl.dataset.figmaOrigText || subEl.textContent || ''
        subEl.dataset.figmaOrigText = orig
        const sb = docBox(subEl, scrollY0, isSticky)
        if (sb.h > 4) subEl.style.minHeight = `${Math.ceil(sb.h)}px`
        subEl.classList.remove('is-figma-visible')
        subEl.textContent = '\u00A0'
        engine.addText(
          {
            id: nextUid('sub'),
            el: subEl,
            original: orig,
            box: sb,
            snapGuideId:
              sectionId === 'contact' && sIdx === 0
                ? rightGuideId
                : sIdx === 0
                  ? leftGuideId
                  : undefined,
            sticky: isSticky,
            dx: 0,
            dy: 0,
            scale: 1,
          },
          sectionId,
          isSticky ? 0 : sb.y
        )
      })

      // 4. Standalone drawn rectangles (e.g., Header CV CTA)
      sec.querySelectorAll<HTMLElement>('[data-figma-rect]').forEach((rEl) => {
        const rb = docBox(rEl, scrollY0, isSticky)
        rEl.classList.remove('is-figma-visible')
        engine.addRect(
          { id: nextUid('rect'), el: rEl, box: rb, sticky: isSticky },
          sectionId,
          isSticky ? 0 : rb.y
        )
      })

      // 5. ATOMIZED DUPLICATE GROUPS (`[data-figma-dup-item]`)!
      //    Item 0 is built atomically (crosshair rect + parallel text fields),
      //    then items 1..N are Option+Dragged in parallel by multiple cursors
      //    and EVERY text field inside each clone is retyped in parallel by its OWN cursor!
      const dupItems = Array.from(sec.querySelectorAll<HTMLElement>('[data-figma-dup-item]'))
      if (dupItems.length > 0) {
        const originEl = dupItems[0]
        const originBox = docBox(originEl, scrollY0, isSticky)
        const originTextEls = collectCardTextFields(originEl)
        const originTexts = originTextEls.map((el) => {
          const original = el.dataset.figmaOrigText || el.textContent || ''
          el.dataset.figmaOrigText = original
          return { el, original }
        })

        // Hide origin & all copies cleanly before their tasks execute
        dupItems.forEach((el) => {
          el.classList.remove('is-figma-visible', 'is-figma-selected')
          el.style.transform = ''
          el.style.clipPath = ''
        })

        const originDeps: string[] = []

        // Origin container drawn with Crosshair!
        const originRectTaskId = engine.addRect(
          { id: nextUid('orig-rect'), el: originEl, box: originBox, sticky: isSticky },
          sectionId,
          isSticky ? 0 : originBox.y,
          sectionId === 'contact' ? penDeps.slice(0, 2) : []
        )
        originDeps.push(originRectTaskId)

        // If origin contains a project visual screenshot, draw it as its own atomic rect
        // (skip .highlight-media-wrapper so heavy press photos/videos don't clip-path twice!)
        const originVisual = originEl.querySelector<HTMLElement>('.ed-project-row__visual')
        if (originVisual) {
          const vb = docBox(originVisual, scrollY0, isSticky)
          originVisual.style.opacity = '0'
          const visTaskId = engine.addRect(
            { id: nextUid('orig-vis'), el: originVisual, box: vb, sticky: isSticky },
            sectionId,
            isSticky ? 0 : vb.y,
            [originRectTaskId]
          )
          originDeps.push(visTaskId)
        }

        // Atomize every text field inside Item 0 (lock minHeight so origin never collapses!)
        originTexts.forEach((ft) => {
          if (ft.el === originEl) return // avoid double-hiding leaf nav links
          const fb = docBox(ft.el, scrollY0, isSticky)
          if (fb.h > 4) ft.el.style.minHeight = `${Math.ceil(fb.h)}px`
          ft.el.classList.remove('is-figma-visible')
          ft.el.textContent = '\u00A0'
          const tId = engine.addText(
            {
              id: nextUid('orig-txt'),
              el: ft.el,
              original: ft.original,
              box: fb,
              sticky: isSticky,
              dx: 0,
              dy: 0,
              scale: 1,
            },
            sectionId,
            isSticky ? 0 : fb.y,
            [originRectTaskId]
          )
          originDeps.push(tId)
        })

        // Register all sibling copies (1..N) for parallel Option+Drag + parallel per-field editing!
        if (dupItems.length > 1) {
          const copies = dupItems.slice(1).map((cloneEl) => {
            const cBox = docBox(cloneEl, scrollY0, isSticky)
            const fields = collectCardTextFields(cloneEl).map((fEl) => {
              const original = fEl.dataset.figmaOrigText || fEl.textContent || ''
              fEl.dataset.figmaOrigText = original
              return { el: fEl, original, box: docBox(fEl, scrollY0, isSticky) }
            })
            return { el: cloneEl, box: cBox, texts: fields }
          })

          const groupSpec: DupGroupSpec = {
            id: nextUid(`grp-${sectionId}`),
            originEl,
            originBox,
            originTexts,
            copies,
            sticky: isSticky,
          }

          engine.addDuplicateGroup(groupSpec, sectionId, originDeps)
        }
      }
    })

    // Listen to scroll + pointer + replay events (refresh waiting Y positions on scroll/resize!)
    const onScroll = () => {
      const y = window.scrollY
      engine.setViewport(y, window.innerWidth || 1280, window.innerHeight || 800, y > 36)
      engine.refreshWaitingPositions()
    }
    const onResize = () => {
      engine.setViewport(
        window.scrollY,
        window.innerWidth || 1280,
        window.innerHeight || 800,
        window.scrollY > 36
      )
      engine.refreshWaitingPositions()
    }
    const onPointerMove = (e: PointerEvent) => {
      engine.mouse = { x: e.clientX, y: e.clientY }
    }
    const onPointerLeave = () => {
      engine.mouse = null
    }
    const onReplayEvent = (e: Event) => {
      const secId = (e as CustomEvent<string>).detail
      if (secId) engine.replaySection(secId)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('mouseleave', onPointerLeave)
    window.addEventListener('swarm:replay-section', onReplayEvent)

    // 60–120fps direct-DOM render loop (ZERO React re-renders per frame!)
    let rafId = 0
    let lastNow = performance.now()

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) * 0.001)
      lastNow = now

      engine.step(dt)

      const scrollY = engine.vp.scrollY
      const vw = engine.vp.vw
      const vh = engine.vp.vh
      const showRulers = vw >= 768 && engine.rulers.t > 0.01

      // 1. Dark #2C2C2C Viewport Rulers (slide smoothly in/out via engine.rulers.t)
      const rt = engine.rulers.t
      const rulerOffset = -20 * (1 - rt)
      if (topRulerRef.current) {
        topRulerRef.current.style.opacity = showRulers ? rt.toFixed(3) : '0'
        topRulerRef.current.style.transform = `translate3d(0, ${rulerOffset.toFixed(1)}px, 0)`
      }
      if (leftRulerRef.current) {
        leftRulerRef.current.style.opacity = showRulers ? rt.toFixed(3) : '0'
        leftRulerRef.current.style.transform = `translate3d(${rulerOffset.toFixed(1)}px, 0, 0)`
      }
      if (cornerRef.current) {
        cornerRef.current.style.opacity = showRulers ? rt.toFixed(3) : '0'
      }

      // 2. Render Red Pulled Guides (`#F24822`)
      let gIdx = 0
      for (const g of engine.guides.values()) {
        if (!g.vis || g.op <= 0.01 || gIdx >= MAX_SVG_GUIDES) continue
        const line = guideLineRefs.current[gIdx]
        if (line) {
          line.style.display = ''
          line.style.opacity = Math.min(1, g.op * (0.85 + g.flash * 0.15)).toFixed(3)
          line.setAttribute('stroke-width', g.flash > 0.1 ? '1.8' : '1')
          if (g.axis === 'x') {
            line.setAttribute('x1', g.cur.toFixed(1))
            line.setAttribute('x2', g.cur.toFixed(1))
            line.setAttribute('y1', '0')
            line.setAttribute('y2', String(vh))
          } else {
            const vy = g.cur - scrollY
            line.setAttribute('x1', '0')
            line.setAttribute('x2', String(vw))
            line.setAttribute('y1', vy.toFixed(1))
            line.setAttribute('y2', vy.toFixed(1))
          }
        }
        gIdx++
      }
      for (let i = gIdx; i < MAX_SVG_GUIDES; i++) {
        if (guideLineRefs.current[i]) guideLineRefs.current[i]!.style.display = 'none'
      }

      // 3. Collect & render active cursor vector overlays (Boxes, WxH pills, Red spacing, Pen lines)
      let boxIdx = 0
      let measIdx = 0
      let penIdx = 0
      let rulerSelMinX = Infinity
      let rulerSelMaxX = -Infinity
      let rulerSelMinY = Infinity
      let rulerSelMaxY = -Infinity

      for (const c of engine.cursors) {
        if (!c.ov) continue
        const primitives: OverlayPrimitive[] = c.ov()
        const yOff = c.sticky ? 0 : -scrollY

        for (const prim of primitives) {
          if (prim.t === 'box' && boxIdx < MAX_SVG_BOXES) {
            const grp = boxGroupRefs.current[boxIdx]
            const rect = boxRectRefs.current[boxIdx]
            const handles = boxHandleRefs.current[boxIdx]
            const pill = boxPillRefs.current[boxIdx]
            const text = boxTextRefs.current[boxIdx]
            const dashH = boxDashHRefs.current[boxIdx]
            const dashV = boxDashVRefs.current[boxIdx]

            const bx = prim.b.x
            const by = prim.b.y + yOff
            const bw = Math.max(2, prim.b.w)
            const bh = Math.max(2, prim.b.h)
            const isRed = prim.color === 'red'
            const stroke = isRed ? '#F24822' : '#0D99FF'

            if (grp && rect) {
              grp.style.display = ''
              rect.setAttribute('x', bx.toFixed(1))
              rect.setAttribute('y', by.toFixed(1))
              rect.setAttribute('width', bw.toFixed(1))
              rect.setAttribute('height', bh.toFixed(1))
              rect.setAttribute('stroke', stroke)
              rect.setAttribute(
                'fill',
                isRed ? 'rgba(242, 72, 34, 0.03)' : 'rgba(13, 153, 255, 0.025)'
              )
            }

            if (prim.handles) {
              const corners = [
                [bx - 3, by - 3],
                [bx + bw - 3, by - 3],
                [bx - 3, by + bh - 3],
                [bx + bw - 3, by + bh - 3],
              ]
              for (let h = 0; h < 4; h++) {
                const hr = handles[h]
                if (!hr) continue
                hr.style.display = ''
                hr.setAttribute('x', corners[h][0].toFixed(1))
                hr.setAttribute('y', corners[h][1].toFixed(1))
                hr.setAttribute('stroke', stroke)
              }
            } else {
              for (let h = 0; h < 4; h++) {
                if (handles[h]) handles[h]!.style.display = 'none'
              }
            }

            if (prim.badge && pill && text) {
              const pw = Math.max(46, prim.badge.length * 6.5 + 10)
              const mx = bx + bw * 0.5
              const py = by + bh + 6
              pill.style.display = ''
              text.style.display = ''
              pill.setAttribute('x', (mx - pw * 0.5).toFixed(1))
              pill.setAttribute('y', py.toFixed(1))
              pill.setAttribute('width', pw.toFixed(1))
              pill.setAttribute('fill', stroke)
              text.setAttribute('x', mx.toFixed(1))
              text.setAttribute('y', (py + 12.5).toFixed(1))
              text.textContent = prim.badge
            } else {
              if (pill) pill.style.display = 'none'
              if (text) text.style.display = 'none'
            }

            if (prim.rulerLines && dashH && dashV) {
              dashH.style.display = ''
              dashV.style.display = ''
              dashH.setAttribute('x1', '0')
              dashH.setAttribute('x2', String(vw))
              dashH.setAttribute('y1', by.toFixed(1))
              dashH.setAttribute('y2', by.toFixed(1))
              dashV.setAttribute('x1', bx.toFixed(1))
              dashV.setAttribute('x2', bx.toFixed(1))
              dashV.setAttribute('y1', '0')
              dashV.setAttribute('y2', String(vh))
            } else {
              if (dashH) dashH.style.display = 'none'
              if (dashV) dashV.style.display = 'none'
            }

            if (!isRed) {
              rulerSelMinX = Math.min(rulerSelMinX, bx)
              rulerSelMaxX = Math.max(rulerSelMaxX, bx + bw)
              rulerSelMinY = Math.min(rulerSelMinY, by)
              rulerSelMaxY = Math.max(rulerSelMaxY, by + bh)
            }

            boxIdx++
          } else if (prim.t === 'measure' && measIdx < MAX_SVG_MEASURES) {
            const grp = measGroupRefs.current[measIdx]
            const line = measLineRefs.current[measIdx]
            const pill = measPillRefs.current[measIdx]
            const text = measTextRefs.current[measIdx]
            if (grp && line && pill && text) {
              grp.style.display = ''
              line.setAttribute('x1', prim.x1.toFixed(1))
              line.setAttribute('y1', (prim.y1 + yOff).toFixed(1))
              line.setAttribute('x2', prim.x2.toFixed(1))
              line.setAttribute('y2', (prim.y2 + yOff).toFixed(1))
              pill.setAttribute('x', (prim.mx - 17).toFixed(1))
              pill.setAttribute('y', (prim.my + yOff - 9).toFixed(1))
              text.setAttribute('x', prim.mx.toFixed(1))
              text.setAttribute('y', (prim.my + yOff + 3.5).toFixed(1))
              text.textContent = prim.label
            }
            measIdx++
          } else if (prim.t === 'pen-seg' && penIdx < MAX_SVG_PENS) {
            const grp = penGroupRefs.current[penIdx]
            const line = penLineRefs.current[penIdx]
            const dotA = penDotARefs.current[penIdx]
            const dotB = penDotBRefs.current[penIdx]
            if (grp && line && dotA && dotB) {
              grp.style.display = ''
              line.setAttribute('x1', prim.x1.toFixed(1))
              line.setAttribute('y1', (prim.y1 + yOff).toFixed(1))
              line.setAttribute('x2', prim.x2.toFixed(1))
              line.setAttribute('y2', (prim.y2 + yOff).toFixed(1))
              dotA.setAttribute('cx', prim.x1.toFixed(1))
              dotA.setAttribute('cy', (prim.y1 + yOff).toFixed(1))
              dotB.setAttribute('cx', prim.x2.toFixed(1))
              dotB.setAttribute('cy', (prim.y2 + yOff).toFixed(1))
            }
            penIdx++
          }
        }
      }

      for (let i = boxIdx; i < MAX_SVG_BOXES; i++) {
        if (boxGroupRefs.current[i]) boxGroupRefs.current[i]!.style.display = 'none'
      }
      for (let i = measIdx; i < MAX_SVG_MEASURES; i++) {
        if (measGroupRefs.current[i]) measGroupRefs.current[i]!.style.display = 'none'
      }
      for (let i = penIdx; i < MAX_SVG_PENS; i++) {
        if (penGroupRefs.current[i]) penGroupRefs.current[i]!.style.display = 'none'
      }

      // Live blue highlight bands on the dark Figma viewport rulers!
      if (topRulerSelRef.current) {
        if (rulerSelMaxX > rulerSelMinX) {
          topRulerSelRef.current.style.display = ''
          topRulerSelRef.current.setAttribute('x', Math.max(0, rulerSelMinX - 20).toFixed(1))
          topRulerSelRef.current.setAttribute('width', Math.max(4, rulerSelMaxX - rulerSelMinX).toFixed(1))
        } else {
          topRulerSelRef.current.style.display = 'none'
        }
      }
      if (leftRulerSelRef.current) {
        if (rulerSelMaxY > rulerSelMinY) {
          leftRulerSelRef.current.style.display = ''
          leftRulerSelRef.current.setAttribute('y', Math.max(0, rulerSelMinY - 20).toFixed(1))
          leftRulerSelRef.current.setAttribute('height', Math.max(4, rulerSelMaxY - rulerSelMinY).toFixed(1))
        } else {
          leftRulerSelRef.current.style.display = 'none'
        }
      }

      // 4. Render all live pooled Figma cursors directly to DOM at 60–120fps!
      const liveCursors = engine.cursors
      for (let slot = 0; slot < MAX_DOM_CURSORS; slot++) {
        const node = cursorRefs.current[slot]
        if (!node) continue
        if (slot >= liveCursors.length) {
          node.style.opacity = '0'
          continue
        }
        const c = liveCursors[slot]
        const vx = c.x
        const vy = c.sticky ? c.y : c.y - scrollY
        const onScreen = vx > -60 && vx < vw + 60 && vy > -60 && vy < vh + 60
        const pressScale = 1 - c.press * 0.14

        node.style.opacity = onScreen ? '1' : '0'
        node.style.color = c.color
        node.style.transform = `translate3d(${vx.toFixed(1)}px, ${vy.toFixed(1)}px, 0) rotate(${c.angle.toFixed(1)}deg) scale(${pressScale.toFixed(3)})`

        for (const tool of ALL_TOOLS) {
          const iconSpan = cursorIconRefs.current[tool][slot]
          if (iconSpan) iconSpan.style.display = c.shape === tool ? '' : 'none'
        }
      }

      // Update section completion states so static borders/footers settle cleanly
      sections.forEach((sec) => {
        const sId = sec.getAttribute('data-figma-section') || ''
        const secTasks = engine.tasks.filter((t) => t.sectionId === sId)
        if (secTasks.length === 0) return
        if (secTasks.every((t) => t.state === 'done')) {
          sec.setAttribute('data-figma-state', 'done')
        } else if (secTasks.some((t) => t.state !== 'wait')) {
          sec.setAttribute('data-figma-state', 'building')
        }
      })

      rafId = requestAnimationFrame(renderFrame)
    }

    rafId = requestAnimationFrame(renderFrame)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('mouseleave', onPointerLeave)
      window.removeEventListener('swarm:replay-section', onReplayEvent)
      restoreAllClean()
    }
  }, [active, buildKey, locale, reducedMotion])

  if (reducedMotion || !active) return null

  return (
    <div className="sw-director-layer" aria-hidden="true">
      {/* Global Dark #2C2C2C Figma Viewport Rulers (slide in smoothly when pulling guides/boxes) */}
      <div ref={cornerRef} className="sw-vp-ruler-corner" style={{ opacity: 0 }} />

      <div ref={topRulerRef} className="sw-vp-ruler-top" style={{ opacity: 0 }}>
        <svg width="100%" height="20" preserveAspectRatio="none">
          {Array.from({ length: 18 }, (_, i) => {
            const x = i * 100
            return (
              <g key={x}>
                <line x1={x} y1="12" x2={x} y2="20" stroke="#4a4a4a" strokeWidth="1" />
                <line x1={x + 50} y1="16" x2={x + 50} y2="20" stroke="#3e3e3e" strokeWidth="1" />
                <text x={x + 4} y="10" className="sw-rtext">
                  {x}
                </text>
              </g>
            )
          })}
          <rect
            ref={topRulerSelRef}
            y="17"
            height="3"
            fill="#0D99FF"
            style={{ display: 'none' }}
          />
        </svg>
      </div>

      <div ref={leftRulerRef} className="sw-vp-ruler-left" style={{ opacity: 0 }}>
        <svg width="20" height="100%" preserveAspectRatio="none">
          {Array.from({ length: 12 }, (_, i) => {
            const y = i * 100
            return (
              <g key={y}>
                <line x1="12" y1={y} x2="20" y2={y} stroke="#4a4a4a" strokeWidth="1" />
                <line x1="16" y1={y + 50} x2="20" y2={y + 50} stroke="#3e3e3e" strokeWidth="1" />
                <text
                  x="9"
                  y={y + 14}
                  className="sw-rtext"
                  transform={`rotate(-90 9 ${y + 14})`}
                >
                  {y}
                </text>
              </g>
            )
          })}
          <rect
            ref={leftRulerSelRef}
            x="17"
            width="3"
            fill="#0D99FF"
            style={{ display: 'none' }}
          />
        </svg>
      </div>

      {/* Full-Viewport 60–120fps Vector SVG Overlay */}
      <svg ref={svgRef} className="sw-director-svg">
        {/* Pulled Red Guides (#F24822) */}
        {Array.from({ length: MAX_SVG_GUIDES }, (_, i) => (
          <line
            key={`gd-${i}`}
            ref={(el) => {
              guideLineRefs.current[i] = el
            }}
            stroke="#F24822"
            strokeWidth="1"
            style={{ display: 'none' }}
          />
        ))}

        {/* Pen Tool Vector Segments & Anchor Dots */}
        {Array.from({ length: MAX_SVG_PENS }, (_, i) => (
          <g
            key={`pn-${i}`}
            ref={(el) => {
              penGroupRefs.current[i] = el
            }}
            style={{ display: 'none' }}
          >
            <line
              ref={(el) => {
                penLineRefs.current[i] = el
              }}
              stroke="#0D99FF"
              strokeWidth="1.35"
            />
            <circle
              ref={(el) => {
                penDotARefs.current[i] = el
              }}
              r="3.2"
              fill="#ffffff"
              stroke="#0D99FF"
              strokeWidth="1.4"
            />
            <circle
              ref={(el) => {
                penDotBRefs.current[i] = el
              }}
              r="3.2"
              fill="#ffffff"
              stroke="#0D99FF"
              strokeWidth="1.4"
            />
          </g>
        ))}

        {/* Selection Boxes (Blue #0D99FF / Red #F24822) + 4 Corner Handles + W×H Pill + Ruler Dashes */}
        {Array.from({ length: MAX_SVG_BOXES }, (_, i) => (
          <g
            key={`bx-${i}`}
            ref={(el) => {
              boxGroupRefs.current[i] = el
            }}
            style={{ display: 'none' }}
          >
            <line
              ref={(el) => {
                boxDashHRefs.current[i] = el
              }}
              stroke="#0D99FF"
              strokeWidth="0.9"
              strokeDasharray="3 3"
              opacity="0.55"
              style={{ display: 'none' }}
            />
            <line
              ref={(el) => {
                boxDashVRefs.current[i] = el
              }}
              stroke="#0D99FF"
              strokeWidth="0.9"
              strokeDasharray="3 3"
              opacity="0.55"
              style={{ display: 'none' }}
            />
            <rect
              ref={(el) => {
                boxRectRefs.current[i] = el
              }}
              strokeWidth="1.2"
            />
            {[0, 1, 2, 3].map((h) => (
              <rect
                key={h}
                ref={(el) => {
                  boxHandleRefs.current[i][h] = el
                }}
                width="6"
                height="6"
                fill="#ffffff"
                strokeWidth="1.2"
                style={{ display: 'none' }}
              />
            ))}
            <rect
              ref={(el) => {
                boxPillRefs.current[i] = el
              }}
              height="18"
              rx="3"
              style={{ display: 'none' }}
            />
            <text
              ref={(el) => {
                boxTextRefs.current[i] = el
              }}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="10"
              fontWeight="600"
              fontFamily="'IBM Plex Mono', monospace"
              style={{ display: 'none' }}
            />
          </g>
        ))}

        {/* Option+Drag Red Pixel-Distance Spacing Pills (#F24822) */}
        {Array.from({ length: MAX_SVG_MEASURES }, (_, i) => (
          <g
            key={`ms-${i}`}
            ref={(el) => {
              measGroupRefs.current[i] = el
            }}
            style={{ display: 'none' }}
          >
            <line
              ref={(el) => {
                measLineRefs.current[i] = el
              }}
              stroke="#F24822"
              strokeWidth="1"
            />
            <rect
              ref={(el) => {
                measPillRefs.current[i] = el
              }}
              width="34"
              height="18"
              rx="3"
              fill="#F24822"
            />
            <text
              ref={(el) => {
                measTextRefs.current[i] = el
              }}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="10"
              fontWeight="600"
              fontFamily="'IBM Plex Mono', monospace"
            />
          </g>
        ))}
      </svg>

      {/* Dynamic Pooled Figma Cursors (up to 30 simultaneous edge-spawning workers & 24-cursor grand finale flock) */}
      {Array.from({ length: MAX_DOM_CURSORS }, (_, slot) => (
        <div
          key={`cur-${slot}`}
          ref={(el) => {
            cursorRefs.current[slot] = el
          }}
          className="sw-director-cursor sw-unified-cursor"
        >
          {ALL_TOOLS.map((tool) => (
            <span
              key={tool}
              ref={(el) => {
                cursorIconRefs.current[tool][slot] = el
              }}
              style={{ display: tool === 'arrow' ? '' : 'none' }}
            >
              <FigmaToolSvg tool={tool} />
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
