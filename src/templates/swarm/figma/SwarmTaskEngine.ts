import { computeSpacing, type BoxRect } from './FigmaChoreoPrimitives'
import { SWARM_PALETTE, type ToolKind } from './FigmaToolIcons'

export type OverlayPrimitive =
  | {
      t: 'box'
      b: BoxRect
      color?: 'blue' | 'red'
      handles?: boolean
      badge?: string
      rulerLines?: boolean
    }
  | {
      t: 'measure'
      x1: number
      y1: number
      x2: number
      y2: number
      mx: number
      my: number
      label: string
    }
  | {
      t: 'pen-seg'
      x1: number
      y1: number
      x2: number
      y2: number
    }

export interface GuideElement {
  id: string
  axis: 'x' | 'y'
  pos: number
  cur: number
  vis: boolean
  op: number
  flash: number
  dragging: boolean
  targetEl?: HTMLElement
}

export interface PenLineElement {
  id: string
  el: HTMLElement
  axis: 'h' | 'v'
  x1: number
  y1: number
  x2: number
  y2: number
  sticky?: boolean
}

export interface RectDomElement {
  id: string
  el: HTMLElement
  box: BoxRect
  sticky?: boolean
}

export interface TextDomElement {
  id: string
  el: HTMLElement
  original: string
  box: BoxRect
  grow?: boolean
  snapGuideId?: string
  sticky?: boolean
  dx: number
  dy: number
  scale: number
}

export interface DupGroupSpec {
  id: string
  originEl: HTMLElement
  originBox: BoxRect
  originTexts: { el: HTMLElement; original: string }[]
  copies: {
    el: HTMLElement
    box: BoxRect
    texts: { el: HTMLElement; original: string; box: BoxRect }[]
  }[]
  sticky?: boolean
}

export type AtomicTaskSpec =
  | { type: 'guide'; guideId: string }
  | { type: 'pen'; penId: string }
  | { type: 'rect'; rectId: string }
  | { type: 'text'; textId: string }
  | { type: 'dup'; groupId: string; copyIndex: number }
  | { type: 'edit'; groupId: string; copyIndex: number; fieldIndex: number }

export interface AtomicTask {
  id: string
  sectionId: string
  y: number // document Y for scroll frontier unlocking
  deps: string[]
  spec: AtomicTaskSpec
  state: 'wait' | 'active' | 'done'
  doneAt: number
}

export interface SwarmCursor {
  id: number
  x: number // document X (or viewport X when sticky)
  y: number // document Y (or viewport Y when sticky)
  vx: number
  vy: number
  angle: number
  color: string
  shape: ToolKind
  press: number
  task: AtomicTask | null
  gen: Generator<void, void, number> | null
  ov: (() => OverlayPrimitive[]) | null
  idleFor: number
  leaving: boolean
  follow: boolean
  sticky: boolean
  speed: number
  force: number
  orbit: number
  curl: number
  spin: number
}

const F = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

const BASE_CURSORS_DESKTOP = 6
const BASE_CURSORS_MOBILE = 4
const MAX_WORKERS_DESKTOP = 28
const MAX_WORKERS_MOBILE = 14
const FLOCK_COUNT_DESKTOP = 24
const FLOCK_COUNT_MOBILE = 12

/**
 * Faithful port of `califa/swarm-site`'s generator-driven atomic task DAG engine:
 * - Dynamic cursor spawning from left/right screen edges when work piles up
 * - Excess cursors `leave()` cleanly off-screen when idle (ZERO frozen mice sitting around!)
 * - Atomic tasks: `guide` (pulled from dark ruler), `pen` (blue anchor + vector line),
 *   `rect` (crosshair drag + WxH pill + clip reveal), `text` (crosshair box + ibeam typing +
 *   stepped `grow` + magnetic snap to red guide), `dup` (parallel Option+Drag with red spacing pills),
 *   `edit` (parallel per-field double-click + `#0D99FF47` select-all + live retyping)
 * - Grand Finale: once ALL portfolio tasks finish, smoothly enters `flocking = true` —
 *   the exact swirling ribbon flock orbiting the user's pointer from `califa/swarm-site`!
 */
export class SwarmTaskEngine {
  guides = new Map<string, GuideElement>()
  pens = new Map<string, PenLineElement>()
  rects = new Map<string, RectDomElement>()
  texts = new Map<string, TextDomElement>()
  groups = new Map<string, DupGroupSpec>()
  tasks: AtomicTask[] = []
  byTask = new Map<string, AtomicTask>()
  guideDeps = new Map<string, AtomicTask[]>()
  cursors: SwarmCursor[] = []

  vp = { scrollY: 0, vw: 1280, vh: 800 }
  frontier = 0
  vel = 0
  tempo = 1.82
  time = 0
  lastScroll = 0
  nextId = 0
  spawnCooldown = 0
  flocking = false
  rulers = { want: 0, t: 0, lastNeed: -10 }

  mouse: { x: number; y: number } | null = null
  private lastPointer: { x: number; y: number } | null = null
  private pointerVel = { x: 0, y: 0 }

  constructor(vw: number, vh: number, initialFrontier: number) {
    this.vp = { scrollY: 0, vw, vh }
    this.frontier = initialFrontier

    const initialCount = vw < 640 ? BASE_CURSORS_MOBILE : BASE_CURSORS_DESKTOP
    for (let i = 0; i < initialCount; i++) {
      const side = i % 2 === 0 ? -36 : vw + 36
      const y = F(vh * 0.14, vh * 0.78)
      this.cursors.push(this.makeCursor(side, y))
    }
  }

  addGuide(g: GuideElement, sectionId: string, triggerY: number): string {
    this.guides.set(g.id, g)
    const id = `g:${g.id}`
    this.addTask({ id, sectionId, y: triggerY, deps: [], spec: { type: 'guide', guideId: g.id } })
    return id
  }

  addPen(p: PenLineElement, sectionId: string, triggerY: number, deps: string[] = []): string {
    this.pens.set(p.id, p)
    const id = `p:${p.id}`
    this.addTask({ id, sectionId, y: triggerY, deps, spec: { type: 'pen', penId: p.id } })
    return id
  }

  addRect(r: RectDomElement, sectionId: string, triggerY: number, deps: string[] = []): string {
    this.rects.set(r.id, r)
    const id = `r:${r.id}`
    this.addTask({ id, sectionId, y: triggerY, deps, spec: { type: 'rect', rectId: r.id } })
    return id
  }

  addText(t: TextDomElement, sectionId: string, triggerY: number, deps: string[] = []): string {
    this.texts.set(t.id, t)
    const id = `t:${t.id}`
    const task = this.addTask({
      id,
      sectionId,
      y: triggerY,
      deps,
      spec: { type: 'text', textId: t.id },
    })
    if (t.snapGuideId) {
      const list = this.guideDeps.get(t.snapGuideId) ?? []
      list.push(task)
      this.guideDeps.set(t.snapGuideId, list)
    }
    return id
  }

  addDuplicateGroup(
    group: DupGroupSpec,
    sectionId: string,
    originTaskDeps: string[]
  ): string[] {
    this.groups.set(group.id, group)
    const dupTaskIds: string[] = []

    group.copies.forEach((copy, copyIndex) => {
      const dId = `d:${group.id}:${copyIndex}`
      dupTaskIds.push(dId)
      this.addTask({
        id: dId,
        sectionId,
        y: Math.min(group.originBox.y, copy.box.y),
        deps: originTaskDeps,
        spec: { type: 'dup', groupId: group.id, copyIndex },
      })
    })

    // Parallel per-field edit tasks (each text field inside every copy gets its OWN cursor!)
    const allIds = [...dupTaskIds]
    group.copies.forEach((copy, copyIndex) => {
      copy.texts.forEach((field, fieldIndex) => {
        const originField = group.originTexts[fieldIndex]
        if (originField && field.original !== originField.original) {
          const eId = `e:${group.id}:${copyIndex}:${fieldIndex}`
          allIds.push(eId)
          this.addTask({
            id: eId,
            sectionId,
            y: copy.box.y,
            deps: [`d:${group.id}:${copyIndex}`],
            spec: { type: 'edit', groupId: group.id, copyIndex, fieldIndex },
          })
        }
      })
    })

    return allIds
  }

  private addTask(
    input: Omit<AtomicTask, 'state' | 'doneAt'>
  ): AtomicTask {
    const task: AtomicTask = { ...input, state: 'wait', doneAt: 0 }
    this.tasks.push(task)
    this.byTask.set(task.id, task)
    return task
  }

  private makeCursor(x: number, y: number): SwarmCursor {
    const id = this.nextId++
    const fast = Math.random() < 0.28
    return {
      id,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: 0,
      color: SWARM_PALETTE[id % SWARM_PALETTE.length],
      shape: 'arrow',
      press: 0,
      task: null,
      gen: null,
      ov: null,
      idleFor: 0,
      leaving: false,
      follow: false,
      sticky: false,
      speed: fast ? F(920, 1380) : F(320, 720),
      force: fast ? F(3000, 5200) : F(850, 1750),
      spin: fast ? F(2.0, 3.1) : F(0.85, 1.8),
      orbit: F(74, 168),
      curl: F(-1, 1),
    }
  }

  setViewport(scrollY: number, vw: number, vh: number, allowAdvanceFrontier: boolean) {
    this.vp.scrollY = scrollY
    this.vp.vw = vw
    this.vp.vh = vh
    if (allowAdvanceFrontier) {
      this.frontier = Math.max(this.frontier, scrollY + vh * 0.78)
    }
  }

  isStickyTask(task: AtomicTask): boolean {
    const s = task.spec
    if (s.type === 'pen') return !!this.pens.get(s.penId)?.sticky
    if (s.type === 'rect') return !!this.rects.get(s.rectId)?.sticky
    if (s.type === 'text') return !!this.texts.get(s.textId)?.sticky
    if (s.type === 'dup' || s.type === 'edit') return !!this.groups.get(s.groupId)?.sticky
    return false
  }

  /** Reset a specific section's tasks so its Replay button replays cleanly */
  replaySection(sectionId: string) {
    this.flocking = false
    for (const c of this.cursors) {
      if (c.follow) {
        c.follow = false
        c.gen = null
        c.angle = 0
      }
    }

    for (const task of this.tasks) {
      if (task.sectionId !== sectionId) continue
      task.state = 'wait'
      task.doneAt = 0
      const s = task.spec
      if (s.type === 'guide') {
        const g = this.guides.get(s.guideId)
        if (g) {
          g.vis = false
          g.op = 1
          g.flash = 0
          g.dragging = false
        }
      } else if (s.type === 'pen') {
        const p = this.pens.get(s.penId)
        if (p) p.el.style.transform = p.axis === 'h' ? 'scaleX(0)' : 'scaleY(0)'
      } else if (s.type === 'rect') {
        const r = this.rects.get(s.rectId)
        if (r) {
          r.el.classList.remove('is-figma-visible', 'is-figma-selected')
          r.el.style.clipPath = ''
        }
      } else if (s.type === 'text') {
        const t = this.texts.get(s.textId)
        if (t) {
          t.el.classList.remove('is-figma-visible', 'is-figma-selected', 'is-text-selected')
          t.el.textContent = '\u00A0'
          t.el.style.transform = ''
          t.dx = 0
          t.dy = 0
          t.scale = 1
        }
      } else if (s.type === 'dup') {
        const grp = this.groups.get(s.groupId)
        const copy = grp?.copies[s.copyIndex]
        if (copy) {
          copy.el.classList.remove('is-figma-visible', 'is-figma-selected')
          copy.el.style.transform = ''
          copy.el.style.zIndex = ''
          copy.texts.forEach((f) => {
            f.el.classList.remove('is-text-selected')
          })
        }
      }
    }
  }

  step(rawDt: number) {
    const dt = Math.min(rawDt, 0.05)
    this.time += dt

    const scrollDelta = Math.abs(this.vp.scrollY - this.lastScroll) / Math.max(dt, 0.001)
    this.lastScroll = this.vp.scrollY
    this.vel = Math.max(this.vel * Math.exp(-dt * 1.4), this.vel * 0.72 + scrollDelta * 0.28)

    const avail = this.available()
    const busyCount = this.cursors.filter((c) => c.task).length

    // +22% faster energetic tempo (1.82x base, up to 3.6x on fast scroll)
    this.tempo = clamp(
      1.82 + this.vel / 1100 + (avail.length / Math.max(1, this.cursors.length)) * 0.34,
      1.82,
      3.6
    )

    // Smooth dark Figma rulers slide in/out when any guide or selection box needs them
    if (this.rulers.want > 0) this.rulers.lastNeed = this.time
    const wantRulers = this.time - this.rulers.lastNeed < 0.75 ? 1 : 0
    this.rulers.t += (wantRulers - this.rulers.t) * Math.min(1, dt * 10)
    if (Math.abs(wantRulers - this.rulers.t) < 0.002) this.rulers.t = wantRulers

    // Update red guides (snap flash decay + fade out cleanly after dependent texts finish)
    for (const g of this.guides.values()) {
      if (!g.vis) continue
      if (g.flash > 0) g.flash = Math.max(0, g.flash - dt * 1.8)
      const deps = this.guideDeps.get(g.id) ?? []
      if (!g.dragging && deps.length > 0 && deps.every((d) => d.state === 'done')) {
        const lastDone = Math.max(...deps.map((d) => d.doneAt))
        if (this.time - lastDone > 1.2 && g.op > 0) {
          g.op = Math.max(0, g.op - dt * 1.1)
        }
      }
    }

    // GRAND FINALE: when EVERY atomic task across the portfolio is done -> switch to `flocking`!
    if (
      !this.flocking &&
      this.tasks.length > 0 &&
      this.tasks.every((t) => t.state === 'done')
    ) {
      for (const c of this.cursors) {
        if (!c.task && !c.follow) {
          c.follow = true
          c.gen = null
          c.leaving = false
          c.ov = null
          c.shape = 'arrow'
          c.sticky = false
        }
      }
      if (this.cursors.every((c) => c.follow)) {
        this.flocking = true
      }
    }

    if (this.flocking) {
      this.stepFlock(dt)
      return
    }

    // DYNAMIC WORKER POOL: spawn from screen edges when tasks exceed free cursors!
    const isMobile = this.vp.vw < 640
    const baseCount = isMobile ? BASE_CURSORS_MOBILE : BASE_CURSORS_DESKTOP
    const maxCount = isMobile ? MAX_WORKERS_MOBILE : MAX_WORKERS_DESKTOP
    this.spawnCooldown -= dt

    const desiredWorkers = clamp(
      baseCount + Math.floor(this.vel / 120) + Math.floor(avail.length / 2),
      baseCount,
      maxCount
    )
    const activeNonLeaving = this.cursors.filter((c) => !c.leaving).length

    if (
      activeNonLeaving < desiredWorkers &&
      avail.length > activeNonLeaving - busyCount &&
      this.spawnCooldown <= 0
    ) {
      const leftEdge = Math.random() < 0.5
      const sx = leftEdge ? -38 : this.vp.vw + 38
      const sy = this.vp.scrollY + F(0.16, 0.84) * this.vp.vh
      this.cursors.push(this.makeCursor(sx, sy))
      this.spawnCooldown = 0.045
    }

    // Assign available tasks immediately to free cursors (closest task in viewport first!)
    for (const c of this.cursors) {
      if (c.task || c.leaving || c.follow) continue
      const picked = this.pick(c, avail)
      if (picked) {
        avail.splice(avail.indexOf(picked), 1)
        picked.state = 'active'
        c.task = picked
        c.idleFor = 0
        c.sticky = this.isStickyTask(picked)
        if (c.sticky) c.y -= this.vp.scrollY
        c.gen = this.runTask(c, picked)
      }
    }

    // Step every cursor's generator; excess idle cursors `leave()` cleanly off-screen!
    for (const c of [...this.cursors]) {
      if (c.follow) continue
      c.press = Math.max(0, c.press - dt * 6)
      if (c.angle !== 0) {
        c.angle = Math.abs(c.angle) < 0.5 ? 0 : c.angle * (1 - Math.min(1, dt * 10))
      }

      if (!c.task) {
        c.idleFor += dt
        const liveNow = this.cursors.filter((x) => !x.leaving).length
        if (!c.leaving && c.idleFor > 1.35 && liveNow > baseCount) {
          c.leaving = true
          c.gen = this.leave(c)
        }
        if (!c.gen) {
          c.gen = this.idle(c)
        }
      }

      if (c.gen) {
        const res = c.gen.next(dt)
        if (res.done) {
          if (c.task) {
            c.task.state = 'done'
            c.task.doneAt = this.time
            c.task = null
            c.ov = null
            if (c.sticky) {
              c.sticky = false
              c.y += this.vp.scrollY
            }
            c.shape = 'arrow'
          }
          c.gen = null
          if (c.leaving) {
            const idx = this.cursors.indexOf(c)
            if (idx >= 0) this.cursors.splice(idx, 1)
          }
        }
      }
    }
  }

  /** Authentic `califa/swarm-site` grand-finale swirling flock around user's mouse! */
  private stepFlock(dt: number) {
    const targetFlock = this.vp.vw < 640 ? FLOCK_COUNT_MOBILE : FLOCK_COUNT_DESKTOP
    this.spawnCooldown -= dt
    if (this.cursors.length < targetFlock && this.spawnCooldown <= 0) {
      const leftEdge = Math.random() < 0.5
      const c = this.makeCursor(
        leftEdge ? -32 : this.vp.vw + 32,
        this.vp.scrollY + F(0.12, 0.88) * this.vp.vh
      )
      c.follow = true
      this.cursors.push(c)
      this.spawnCooldown = 0.045
    }

    const pointerDoc = this.mouse
      ? { x: this.mouse.x, y: this.vp.scrollY + this.mouse.y }
      : null

    const target = pointerDoc ?? {
      x: this.vp.vw * (0.5 + 0.28 * Math.sin(this.time * 0.37)),
      y: this.vp.scrollY + this.vp.vh * (0.5 + 0.24 * Math.sin(this.time * 0.53 + 1)),
    }

    if (pointerDoc && this.lastPointer && dt > 0) {
      const k = Math.min(1, dt * 18)
      this.pointerVel.x += ((pointerDoc.x - this.lastPointer.x) / dt - this.pointerVel.x) * k
      this.pointerVel.y += ((pointerDoc.y - this.lastPointer.y) / dt - this.pointerVel.y) * k
    }
    this.lastPointer = pointerDoc

    const s = this.time
    const baseR = (this.vp.vw < 640 ? 85 : 132) * (1 + 0.18 * Math.sin(s * 0.55))
    const spinDir = Math.tanh(Math.cos(s * 0.11) * 3)
    const desiredForces: [number, number][] = []

    for (const c of this.cursors) {
      const dx = c.x - target.x
      const dy = c.y - target.y
      const dist = Math.hypot(dx, dy) || 0.01
      const ux = dx / dist
      const uy = dy / dist
      const theta = Math.atan2(dy, dx)
      const ring = baseR * (1 + 0.3 * Math.sin(3 * theta + s * 0.7)) + (c.orbit - 120) * 0.55
      const tangent = 290 * (0.7 + c.spin * 0.2) * spinDir
      const radial = clamp((ring - dist) * 4, -2400, 1300)
      const far = clamp((dist - ring) / 600, 0, 1)
      desiredForces.push([
        -uy * tangent + ux * radial - uy * c.curl * 380 * far,
        ux * tangent + uy * radial + ux * c.curl * 380 * far,
      ])
    }

    for (let i = 0; i < this.cursors.length; i++) {
      const c = this.cursors[i]
      let avgVx = 0
      let avgVy = 0
      let wSum = 0
      for (let j = 0; j < this.cursors.length; j++) {
        if (i === j) continue
        const o = this.cursors[j]
        const d = Math.hypot(o.x - c.x, o.y - c.y)
        if (d > 90) continue
        const w = 1 - d / 90
        avgVx += o.vx * w
        avgVy += o.vy * w
        wSum += w
      }
      let [fx, fy] = desiredForces[i]
      if (wSum > 0) {
        fx = fx * 0.7 + (avgVx / wSum) * 0.3
        fy = fy * 0.7 + (avgVy / wSum) * 0.3
      }
      const extraDist = Math.max(0, Math.hypot(c.x - target.x, c.y - target.y) - 180)
      const maxSpd = c.speed * (1.3 + Math.min(3.0, extraDist / 90))
      const fMag = Math.hypot(fx, fy)
      if (fMag > maxSpd) {
        fx *= maxSpd / fMag
        fy *= maxSpd / fMag
      }

      let ax = (fx - c.vx) * 6
      let ay = (fy - c.vy) * 6
      const maxForce = c.force * (1.4 + Math.min(4.5, extraDist / 50))
      const aMag = Math.hypot(ax, ay)
      if (aMag > maxForce) {
        ax *= maxForce / aMag
        ay *= maxForce / aMag
      }

      c.vx += ax * dt
      c.vy += ay * dt
      c.x += c.vx * dt
      c.y += c.vy * dt
    }

    // Smooth personal-space bubble around the user's actual mouse cursor
    if (pointerDoc) {
      const minR = 48
      for (const c of this.cursors) {
        const dx = c.x - pointerDoc.x
        const dy = c.y - pointerDoc.y
        const dist = Math.hypot(dx, dy) || 0.01
        if (dist < minR) {
          const ux = dx / dist
          const uy = dy / dist
          c.x = pointerDoc.x + ux * minR
          c.y = pointerDoc.y + uy * minR
          const rel = (c.vx - this.pointerVel.x) * ux + (c.vy - this.pointerVel.y) * uy
          if (rel < 0) {
            c.vx -= ux * rel * 1.5
            c.vy -= uy * rel * 1.5
          }
          c.vx += ux * 240
          c.vy += uy * 240
        }
      }
    }

    for (const c of this.cursors) {
      if (Math.hypot(c.vx, c.vy) >= 28) {
        const targetAng = (Math.atan2(c.vy, c.vx) * 180) / Math.PI + 128
        const diff = ((targetAng - c.angle + 540) % 360) - 180
        c.angle += diff * Math.min(1, dt * 8)
      }
      c.press = Math.max(0, c.press - dt * 6)
    }
  }

  private available(): AtomicTask[] {
    const list: AtomicTask[] = []
    for (const task of this.tasks) {
      if (task.state !== 'wait') continue
      if (task.y > this.frontier) continue
      if (task.deps.every((id) => this.byTask.get(id)?.state === 'done')) {
        list.push(task)
      }
    }
    return list
  }

  private pick(c: SwarmCursor, avail: AtomicTask[]): AtomicTask | null {
    let best: AtomicTask | null = null
    let bestScore = Infinity
    const top = this.vp.scrollY - 60
    const bot = this.vp.scrollY + this.vp.vh
    for (const task of avail) {
      const band = task.y >= top && task.y <= bot ? 0 : task.y < top ? 1 : 2
      const score =
        band * 1e6 +
        (band === 1 ? top - task.y : task.y) * 0.55 +
        Math.abs(task.y - c.y) * 0.45
      if (score < bestScore) {
        bestScore = score
        best = task
      }
    }
    return best
  }

  // ── GENERATOR PRIMITIVES (EXACT `califa/swarm-site` MOTION FEEL) ──

  private *wait(sec: number): Generator<void, void, number> {
    let acc = 0
    while (acc < sec) {
      acc += (yield) * this.tempo
    }
  }

  private *moveTo(
    c: SwarmCursor,
    target: { x: number; y: number } | (() => { x: number; y: number }),
    opts: { speed?: number; drag?: boolean; bend?: number; onStep?: () => void } = {}
  ): Generator<void, void, number> {
    const getT = typeof target === 'function' ? target : () => target
    const x0 = c.x
    const y0 = c.y
    const t0 = getT()
    const dist = Math.hypot(t0.x - x0, t0.y - y0)
    if (dist < 0.5) {
      c.x = t0.x
      c.y = t0.y
      opts.onStep?.()
      return
    }
    const dur = clamp(0.14 + Math.sqrt(dist) * 0.022, 0.16, 0.95) / (opts.speed ?? 1)
    const bend = (opts.bend ?? (Math.random() < 0.5 ? -1 : 1) * F(0.04, 0.13)) * Math.min(dist, 560)
    let elapsed = 0
    while (elapsed < dur) {
      elapsed += (yield) * this.tempo
      const p = Math.min(1, elapsed / dur)
      const e = opts.drag || p < 0.15 ? easeInOutCubic(p) : easeOutCubic(p)
      const cur = getT()
      const dx = cur.x - x0
      const dy = cur.y - y0
      const len = Math.hypot(dx, dy) || 1
      const arc = Math.sin(Math.PI * e) * bend
      c.x = x0 + dx * e + (-dy / len) * arc
      c.y = y0 + dy * e + (dx / len) * arc
      opts.onStep?.()
    }
    const end = getT()
    c.x = end.x
    c.y = end.y
    opts.onStep?.()
  }

  private *click(c: SwarmCursor): Generator<void, void, number> {
    c.press = 1
    yield* this.wait(0.07)
  }

  private *typeInto(el: HTMLElement, text: string): Generator<void, void, number> {
    el.textContent = ''
    let shown = ''
    // Chunk long paragraphs so press/project descriptions type smoothly without dragging
    const step = text.length > 105 ? 3 : text.length > 48 ? 2 : 1
    for (let i = 0; i < text.length; i += step) {
      shown += text.slice(i, i + step)
      el.textContent = shown
      let pause = F(0.011, 0.028)
      const ch = text[i]
      if (ch === ' ') pause += F(0, 0.018)
      else if (ch === '.' || ch === ',') pause += 0.04
      yield* this.wait(pause)
    }
    el.textContent = text
  }

  private *idle(c: SwarmCursor): Generator<void, void, number> {
    // Calm drift around edges/margins while waiting for next scroll — never frozen dead!
    while (true) {
      const top = this.vp.scrollY
      const bot = top + this.vp.vh
      const target = {
        x: F(this.vp.vw * 0.1, this.vp.vw * 0.9),
        y: F(top + this.vp.vh * 0.16, bot - this.vp.vh * 0.16),
      }
      yield* this.moveTo(c, target, { speed: 0.42 })
      let pause = F(0.3, 0.95)
      while (pause > 0) {
        const dt = yield
        pause -= dt
        if (c.y < this.vp.scrollY || c.y > this.vp.scrollY + this.vp.vh) break
      }
    }
  }

  private *leave(c: SwarmCursor): Generator<void, void, number> {
    const right = c.x > this.vp.vw * 0.5
    yield* this.moveTo(
      c,
      () => ({ x: right ? this.vp.vw + 56 : -56, y: c.y }),
      { speed: 0.85 }
    )
  }

  private runTask(c: SwarmCursor, task: AtomicTask): Generator<void, void, number> {
    const s = task.spec
    switch (s.type) {
      case 'guide':
        return this.runGuide(c, this.guides.get(s.guideId)!)
      case 'pen':
        return this.runPen(c, this.pens.get(s.penId)!)
      case 'rect':
        return this.runRect(c, this.rects.get(s.rectId)!)
      case 'text':
        return this.runText(c, this.texts.get(s.textId)!)
      case 'dup':
        return this.runDuplicate(c, this.groups.get(s.groupId)!, s.copyIndex)
      case 'edit':
        return this.runEdit(c, this.groups.get(s.groupId)!, s.copyIndex, s.fieldIndex)
    }
  }

  private liveBox(el: HTMLElement, sticky = false): BoxRect {
    const r = el.getBoundingClientRect()
    return {
      x: r.left,
      y: sticky ? r.top : r.top + this.vp.scrollY,
      w: Math.max(2, r.width),
      h: Math.max(2, r.height),
    }
  }

  /** Re-sync waiting task Y coordinates on scroll/image load so scroll frontier stays exact */
  refreshWaitingPositions() {
    for (const task of this.tasks) {
      if (task.state !== 'wait') continue
      const s = task.spec
      let el: HTMLElement | null = null
      let sticky = false
      if (s.type === 'guide') {
        el = this.guides.get(s.guideId)?.targetEl ?? null
      } else if (s.type === 'pen') {
        const p = this.pens.get(s.penId)
        el = p?.el ?? null
        sticky = !!p?.sticky
      } else if (s.type === 'rect') {
        const r = this.rects.get(s.rectId)
        el = r?.el ?? null
        sticky = !!r?.sticky
      } else if (s.type === 'text') {
        const t = this.texts.get(s.textId)
        el = t?.el ?? null
        sticky = !!t?.sticky
      } else if (s.type === 'dup') {
        const grp = this.groups.get(s.groupId)
        el = grp?.copies[s.copyIndex]?.el ?? null
        sticky = !!grp?.sticky
      } else if (s.type === 'edit') {
        const grp = this.groups.get(s.groupId)
        el = grp?.copies[s.copyIndex]?.texts[s.fieldIndex]?.el ?? null
        sticky = !!grp?.sticky
      }
      if (el && !sticky) {
        const r = el.getBoundingClientRect()
        if (r.height > 0 || r.width > 0) {
          task.y = r.top + this.vp.scrollY
        }
      }
    }
  }

  private *runGuide(c: SwarmCursor, g: GuideElement): Generator<void, void, number> {
    if (g.targetEl) {
      const r = g.targetEl.getBoundingClientRect()
      if (r.width > 0 || r.height > 0) {
        g.pos = g.axis === 'x' ? r.left : r.top + this.vp.scrollY
      }
    }
    this.rulers.want++
    try {
      const jitter = F(-0.12, 0.12)
      const rulerGrab = () =>
        g.axis === 'x'
          ? { x: 10, y: this.vp.scrollY + this.vp.vh * (0.45 + jitter) }
          : { x: this.vp.vw * (0.42 + jitter), y: this.vp.scrollY + 10 }

      c.shape = 'arrow'
      yield* this.moveTo(c, rulerGrab)
      while (this.rulers.t < 0.92) yield
      c.press = 1
      c.shape = g.axis === 'x' ? 'ew' : 'ns'
      g.vis = true
      g.dragging = true
      g.op = 1
      g.cur = g.axis === 'x' ? c.x : c.y

      const target = () =>
        g.axis === 'x'
          ? { x: g.pos, y: this.vp.scrollY + this.vp.vh * (0.48 + jitter) }
          : { x: this.vp.vw * (0.45 + jitter), y: g.pos }

      yield* this.moveTo(c, target, {
        speed: 0.62,
        drag: true,
        bend: 0,
        onStep: () => {
          g.cur = g.axis === 'x' ? c.x : c.y
        },
      })
      g.cur = g.pos
      g.dragging = false
      c.shape = 'arrow'
      yield* this.wait(0.22)
    } finally {
      this.rulers.want = Math.max(0, this.rulers.want - 1)
    }
  }

  private *runPen(c: SwarmCursor, p: PenLineElement): Generator<void, void, number> {
    // Re-measure live pen line position (unaffected by scaleX(0)/scaleY(0) at left/top origin)
    const liveR = p.el.getBoundingClientRect()
    const fullW = p.el.offsetWidth || liveR.width || Math.abs(p.x2 - p.x1)
    const fullH = p.el.offsetHeight || liveR.height || Math.abs(p.y2 - p.y1)
    if (fullW > 0 || fullH > 0) {
      p.x1 = liveR.left
      p.y1 = p.sticky ? liveR.top : liveR.top + this.vp.scrollY
      p.x2 = p.axis === 'h' ? p.x1 + fullW : p.x1
      p.y2 = p.axis === 'v' ? p.y1 + fullH : p.y1
    }

    c.shape = 'pen'
    yield* this.moveTo(c, { x: p.x1, y: p.y1 })
    yield* this.click(c)

    const len = Math.max(1, p.axis === 'h' ? Math.abs(p.x2 - p.x1) : Math.abs(p.y2 - p.y1))
    c.ov = () => [{ t: 'pen-seg', x1: p.x1, y1: p.y1, x2: c.x, y2: c.y }]

    yield* this.moveTo(
      c,
      { x: p.x2, y: p.y2 },
      {
        speed: 0.92,
        bend: F(-0.02, 0.02),
        onStep: () => {
          const cur = p.axis === 'h' ? Math.abs(c.x - p.x1) : Math.abs(c.y - p.y1)
          const prog = clamp(cur / len, 0, 1)
          p.el.style.transform =
            p.axis === 'h' ? `scaleX(${prog.toFixed(4)})` : `scaleY(${prog.toFixed(4)})`
        },
      }
    )

    p.el.style.transform = p.axis === 'h' ? 'scaleX(1)' : 'scaleY(1)'
    yield* this.click(c)
    c.ov = null
    yield* this.moveTo(c, { x: c.x + F(12, 26), y: c.y + F(10, 22) }, { speed: 1.4 })
    yield* this.wait(0.18)
  }

  private *runRect(c: SwarmCursor, r: RectDomElement): Generator<void, void, number> {
    // Re-measure ONCE right before drawing (zero layout thrashing inside rAF!)
    const fresh = this.liveBox(r.el, r.sticky)
    if (fresh.w > 2 && fresh.h > 2) r.box = fresh
    const box = r.box

    this.rulers.want++
    try {
      c.shape = 'crosshair'
      yield* this.moveTo(c, { x: box.x, y: box.y })
      c.press = 1
      r.el.style.opacity = ''
      r.el.classList.add('is-figma-visible')
      r.el.style.clipPath = 'inset(0 100% 100% 0)'

      let fracW = 0
      let fracH = 0
      c.ov = () => {
        const w = Math.max(2, box.w * fracW)
        const h = Math.max(2, box.h * fracH)
        return [
          {
            t: 'box',
            b: { x: box.x, y: box.y, w, h },
            color: 'blue',
            handles: true,
            rulerLines: true,
            badge: `${Math.round(w)} × ${Math.round(h)}`,
          },
        ]
      }

      yield* this.moveTo(
        c,
        { x: box.x + box.w, y: box.y + box.h },
        {
          speed: 0.96,
          drag: true,
          bend: 0,
          onStep: () => {
            fracW = clamp((c.x - box.x) / Math.max(1, box.w), 0, 1)
            fracH = clamp((c.y - box.y) / Math.max(1, box.h), 0, 1)
            const rClip = (1 - fracW) * 100
            const bClip = (1 - fracH) * 100
            r.el.style.clipPath = `inset(0 ${rClip.toFixed(1)}% ${bClip.toFixed(1)}% 0)`
          },
        }
      )

      r.el.style.clipPath = ''
      fracW = 1
      fracH = 1
      c.shape = 'arrow'
      yield* this.wait(0.2)
      c.ov = null
    } finally {
      this.rulers.want = Math.max(0, this.rulers.want - 1)
    }
  }

  private *runText(c: SwarmCursor, t: TextDomElement): Generator<void, void, number> {
    // Re-measure ONCE right before starting (zero per-frame layout reflow!)
    t.el.style.transform = ''
    const fresh = this.liveBox(t.el, t.sticky)
    if (fresh.w > 2 && fresh.h > 2) t.box = fresh
    const base = t.box

    const snapGuide = t.snapGuideId ? this.guides.get(t.snapGuideId) : null
    if (snapGuide) {
      t.dx = snapGuide.axis === 'x' ? F(26, 56) : F(-6, 6)
      t.dy = snapGuide.axis === 'y' ? F(14, 28) : F(-6, 6)
    }
    t.scale = t.grow ? 0.68 : 1
    const applyTransform = () => {
      const parts: string[] = []
      if (t.dx !== 0 || t.dy !== 0) parts.push(`translate3d(${t.dx.toFixed(1)}px, ${t.dy.toFixed(1)}px, 0)`)
      if (t.scale !== 1) parts.push(`scale(${t.scale.toFixed(3)})`)
      t.el.style.transformOrigin = 'top left'
      t.el.style.transform = parts.join(' ')
    }

    const startX = base.x + t.dx
    const startY = base.y + t.dy
    const boxTargetW = Math.min(base.w, 460)
    const boxTargetH = Math.min(base.h, 48)

    // 1. Crosshair drags text bounding box
    c.shape = 'crosshair'
    yield* this.moveTo(c, { x: startX, y: startY })
    c.press = 1
    let drawW = 0
    let drawH = 0
    c.ov = () => [
      {
        t: 'box',
        b: { x: startX, y: startY, w: Math.max(2, drawW), h: Math.max(2, drawH) },
        color: 'blue',
        handles: true,
        badge: `${Math.round(drawW)} × ${Math.round(drawH)}`,
      },
    ]

    yield* this.moveTo(
      c,
      { x: startX + boxTargetW, y: startY + boxTargetH },
      {
        speed: 1.25,
        drag: true,
        bend: 0,
        onStep: () => {
          drawW = Math.max(0, c.x - startX)
          drawH = Math.max(0, c.y - startY)
        },
      }
    )

    // 2. Switch to I-beam and type text character-by-character (zero forced reflow per frame!)
    t.el.classList.add('is-figma-visible')
    applyTransform()
    c.shape = 'ibeam'
    const liveBounds = (): BoxRect => ({
      x: base.x + t.dx,
      y: base.y + t.dy,
      w: base.w * t.scale,
      h: base.h * t.scale,
    })
    c.ov = () => [{ t: 'box', b: liveBounds(), color: 'blue' }]

    yield* this.moveTo(
      c,
      {
        x: startX + Math.min(boxTargetW * 0.4, 140),
        y: startY + Math.min(base.h * 0.45, 22),
      },
      { speed: 1.7 }
    )
    yield* this.typeInto(t.el, t.original)
    yield* this.wait(0.08)

    // 3. Authentic `califa/swarm-site` stepped `grow: true` font-size ramp!
    c.shape = 'arrow'
    c.ov = () => {
      const b = liveBounds()
      return [
        {
          t: 'box',
          b,
          color: 'blue',
          handles: true,
          badge: `${Math.round(b.w)} × ${Math.round(b.h)}`,
        },
      ]
    }
    if (t.grow) {
      for (const s of [0.76, 0.84, 0.92, 1.0]) {
        yield* this.wait(0.065)
        t.scale = s
        applyTransform()
      }
      yield* this.wait(0.12)
    }

    // 4. Magnetic drag & snap onto the pulled RED Figma guide (`#F24822`)!
    if (snapGuide) {
      const gTask = this.byTask.get(`g:${snapGuide.id}`)
      while (gTask && gTask.state !== 'done') yield

      const curB = liveBounds()
      const grab = {
        x: curB.x + Math.min(curB.w * 0.35, 64),
        y: curB.y + Math.min(curB.h * 0.45, 22),
      }
      yield* this.moveTo(c, grab)
      c.press = 1
      const dest = { x: grab.x - t.dx, y: grab.y - t.dy }
      yield* this.moveTo(c, dest, {
        speed: 0.72,
        drag: true,
        bend: 0,
        onStep: () => {
          let nx = c.x - dest.x
          let ny = c.y - dest.y
          if (snapGuide.axis === 'x' && Math.abs(nx) < 10) {
            if (nx !== 0 && t.dx !== 0) snapGuide.flash = 1
            nx = 0
          }
          if (snapGuide.axis === 'y' && Math.abs(ny) < 10) {
            if (ny !== 0 && t.dy !== 0) snapGuide.flash = 1
            ny = 0
          }
          t.dx = nx
          t.dy = ny
          applyTransform()
        },
      })
      t.dx = 0
      t.dy = 0
      t.el.style.transform = ''
      t.el.style.minHeight = ''
      yield* this.wait(0.2)
    } else {
      t.el.style.transform = ''
      t.el.style.minHeight = ''
      yield* this.wait(0.16)
    }

    c.ov = null
  }

  private *runDuplicate(
    c: SwarmCursor,
    group: DupGroupSpec,
    copyIndex: number
  ): Generator<void, void, number> {
    const copy = group.copies[copyIndex]
    // Re-measure exact live origin & destination rects right before Option+Drag!
    const freshOrig = this.liveBox(group.originEl, group.sticky)
    if (freshOrig.w > 2 && freshOrig.h > 2) group.originBox = freshOrig
    copy.el.style.transform = ''
    const freshDst = this.liveBox(copy.el, group.sticky)
    if (freshDst.w > 2 && freshDst.h > 2) copy.box = freshDst

    const srcBox = group.originBox
    const dstBox = copy.box

    // 1. Fly to origin card & click (blue selection box + W x H pill)
    c.shape = 'arrow'
    const grab = {
      x: srcBox.x + Math.min(srcBox.w * 0.42, 74) + F(-10, 10),
      y: srcBox.y + Math.min(srcBox.h * 0.42, 32) + F(-6, 6),
    }
    yield* this.moveTo(c, grab)
    yield* this.click(c)
    c.ov = () => [
      {
        t: 'box',
        b: srcBox,
        color: 'blue',
        handles: true,
        badge: `${Math.round(srcBox.w)} × ${Math.round(srcBox.h)}`,
      },
    ]
    yield* this.wait(F(0.14, 0.26))

    // 2. Switch to Figma Option+Drag (`duplicate`) cursor and drag LIVE copy!
    c.shape = 'duplicate'
    yield* this.wait(0.1)
    c.press = 1

    // Show origin's text inside the clone while dragging so it looks like a REAL duplicate!
    copy.texts.forEach((field, fIdx) => {
      const originField = group.originTexts[fIdx]
      if (originField) field.el.textContent = originField.original
    })

    const dxStart = srcBox.x - dstBox.x
    const dyStart = srcBox.y - dstBox.y
    let curDx = dxStart
    let curDy = dyStart

    copy.el.classList.add('is-figma-visible')
    copy.el.style.zIndex = String(14 + copyIndex)
    copy.el.style.transform = `translate3d(${curDx.toFixed(1)}px, ${curDy.toFixed(1)}px, 0)`

    const drop = { x: grab.x - dxStart, y: grab.y - dyStart }

    // Live RED `#F24822` bounding boxes + live spacing measurement pill (zero per-frame reflow!)
    c.ov = () => {
      const movedBox: BoxRect = {
        x: dstBox.x + curDx,
        y: dstBox.y + curDy,
        w: dstBox.w,
        h: dstBox.h,
      }
      const list: OverlayPrimitive[] = [
        { t: 'box', b: srcBox, color: 'red' },
        { t: 'box', b: movedBox, color: 'red' },
      ]
      const sp = computeSpacing(srcBox, movedBox)
      if (sp) {
        list.push({
          t: 'measure',
          x1: sp.x1,
          y1: sp.y1,
          x2: sp.x2,
          y2: sp.y2,
          mx: sp.mx,
          my: sp.my,
          label: sp.label,
        })
      }
      return list
    }

    yield* this.moveTo(c, drop, {
      speed: 0.78,
      drag: true,
      onStep: () => {
        curDx = c.x - drop.x
        curDy = c.y - drop.y
        copy.el.style.transform = `translate3d(${curDx.toFixed(1)}px, ${curDy.toFixed(1)}px, 0)`
      },
    })

    copy.el.style.transform = ''
    copy.el.style.zIndex = ''
    yield* this.wait(0.06)
    c.shape = 'arrow'
    c.ov = () => [
      {
        t: 'box',
        b: dstBox,
        color: 'blue',
        handles: true,
        badge: `${Math.round(dstBox.w)} × ${Math.round(dstBox.h)}`,
      },
    ]
    yield* this.wait(0.22)
    c.ov = null
  }

  private *runEdit(
    c: SwarmCursor,
    group: DupGroupSpec,
    copyIndex: number,
    fieldIndex: number
  ): Generator<void, void, number> {
    const field = group.copies[copyIndex].texts[fieldIndex]
    // Re-measure ONCE right after card landed (zero per-frame reflow during typing!)
    const fresh = this.liveBox(field.el, group.sticky)
    if (fresh.w > 2 && fresh.h > 2) field.box = fresh
    const b = field.box

    // 1. Fly in as arrow & double-click!
    c.shape = 'arrow'
    yield* this.moveTo(c, {
      x: b.x + Math.min(b.w * 0.45, 58) + F(-4, 4),
      y: b.y + Math.min(b.h * 0.5, 16),
    })
    yield* this.click(c)
    yield* this.wait(0.06)
    yield* this.click(c)

    // 2. Select all in `#0D99FF47` blue highlight + switch to I-beam!
    field.el.classList.add('is-text-selected')
    c.shape = 'ibeam'
    c.ov = () => [{ t: 'box', b, color: 'blue' }]
    yield* this.wait(F(0.18, 0.28))

    // 3. Clear highlight & retype the real text!
    field.el.classList.remove('is-text-selected')
    yield* this.typeInto(field.el, field.original)
    yield* this.wait(0.08)

    c.shape = 'arrow'
    c.ov = () => [
      {
        t: 'box',
        b,
        color: 'blue',
        handles: true,
        badge: `${Math.round(b.w)} × ${Math.round(b.h)}`,
      },
    ]
    yield* this.wait(0.18)
    c.ov = null
  }
}
