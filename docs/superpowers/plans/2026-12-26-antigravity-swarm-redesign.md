# Antigravity → Swarm Editorial Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the generic v1 Swarm template with a museum-grade, Exaggerated Minimalism editorial portfolio (Light & Dark) featuring a sculpted 3D-feel Antigravity particle field in the Hero that morphs on scroll into disciplined, `califa/swarm-site`-grade builder cursors that assemble Swiss editorial sections and then exit cleanly off-screen.

**Architecture:** Three cleanly separated modules inside `src/templates/swarm/` — (1) a depth-layered spherical/ring flow-field particle engine (`AntigravityParticleField.tsx`) using `Float32Array` with radial negative-space masking around the Hero typography, (2) a disciplined, non-orbiting cursor builder (`CursorSwarmEngine.tsx`) with 1px corner-handled selection rectangles that glides off-canvas when idle, and (3) a monochrome Swiss-editorial layout (`SwarmPortfolioApp.tsx` + `swarm.css`) using `Instrument Serif` + `DM Sans` + `IBM Plex Mono` with hairline `1px` rules and zero SaaS card-soup or AI-slop badges.

**Tech Stack:** React 19, TypeScript 6, Vite 8, HTML5 Canvas 2D (`Float32Array`), CSS Custom Properties, Vitest + Testing Library.

**Spec:** Derived from user critique ("se ve muy barato / IA slop en tags, tipografía y todo") + `ui-ux-pro-max` Exaggerated Minimalism design system (`Variance 3/10`, `Motion 8/10`, `Density 3/10`, Light `#FAFAFA` / Dark `#09090B`) + `califa.github.io/swarm-site/` & `breath-dear-medusae.vercel.app/` references.

## Global Constraints

- **Zero AI-slop elements:** No `FRAME 01` pill badges, no `swarm.canvas` tag, no pulsing green status pills, no generic rounded-18px SaaS cards with drop shadows, no generic `#2563eb` CTA buttons, no noisy orbiting cursors over readable text.
- **Exaggerated Minimalism palette:**
  - Light theme (`data-theme="light"`): `#FAFAFA` canvas, `#FFFFFF` subtle surface, `#09090B` primary ink, `#52525B` secondary ink, `#A1A1AA` muted ink, `#E4E4E7` hairline borders, `#09090B` primary CTA with `#FAFAFA` ink.
  - Dark theme (`data-theme="dark"`): `#09090B` canvas, `#111113` subtle surface, `#FAFAFA` primary ink, `#A1A1AA` secondary ink, `#71717A` muted ink, `#27272A` hairline borders, `#FAFAFA` primary CTA with `#09090B` ink.
- **Editorial Typography Stack:** `Instrument Serif` (display headlines & italic emphasis), `DM Sans` (clean architectural UI & body), `IBM Plex Mono` (quiet uppercase/tabular indices & dimensions only, `11px–12px`).
- **Classic portfolio intact:** `App.tsx` default remains `'classic'`; all existing tests (`BootScreen.test.tsx`, `App.test.tsx`) must pass unchanged.
- **Accessibility & Performance:** Respect `prefers-reduced-motion: reduce`; zero horizontal overflow on `375px` mobile viewports; Canvas particle physics runs in `Float32Array` with batched draw calls.

## Review Focus

- **Idle cursor clutter:** After all visible blocks finish building, cursors MUST glide smoothly outside the viewport (`opacity -> 0`, parked off-edge) instead of orbiting over text.
- **Hero readability over 2,200 particles:** Center of the Hero viewport must maintain a clear radial breathing zone around the display headline so particles frame the typography like a living sculptural ring rather than obscuring letters.
- **Fast scroll / jumped sections:** Scrolling straight to the bottom (or jumping via anchor `#contact`) must immediately mark passed blocks `built` without leaving any invisible sections.
- **Mobile 375px layout & Project Detail:** Editorial rows, typography clamp sizes, and `ProjectDetailPage` (Ozama, Bankash, MeStats) must have zero horizontal overflow in both Light and Dark themes.
- **Theme switch fidelity:** Toggling Light ↔ Dark must update Canvas particle palette, cursor stroke/tag contrast, hairline borders, and `ProjectDetailPage` CSS variables immediately without reloading.

---

### Task 1: Replace Generic Font with Editorial Typography Stack (`Instrument Serif` + `DM Sans`)

**Files:**
- Modify: `index.html:40-48`

**Interfaces:**
- Produces: Google Fonts families `'Instrument Serif'` (400, 400 italic) and `'DM Sans'` (400, 500, 600) available to `swarm.css`.

- [ ] **Step 1: Update `index.html` font link**

Replace `Plus Jakarta Sans` link in `index.html` with `Instrument Serif` + `DM Sans`.

- [ ] **Step 2: Verify build succeeds**

Run: `npm run build`
Expected: `tsc -b && vite build` exits 0.

---

### Task 2: Rebuild `AntigravityParticleField` as a Sculpted Organic Cloud/Ring (Not Random Confetti)

**Files:**
- Modify: `src/templates/swarm/AntigravityParticleField.tsx`
- Test: `src/templates/swarm/AntigravityParticleField.test.tsx`

**Interfaces:**
- Consumes: `SwarmTheme` (`'light' | 'dark'`), `morphProgressRef: React.MutableRefObject<number>`, `reducedMotion: boolean`.
- Produces: `AntigravityParticleField` component + exported pure helper `generateOrganicRingLayout(count, width, height)` for deterministic geometry testing.

- [ ] **Step 1: Write the failing test**

```tsx
// src/templates/swarm/AntigravityParticleField.test.tsx
import { describe, expect, it } from 'vitest'
import { generateOrganicRingLayout } from './AntigravityParticleField'

describe('generateOrganicRingLayout', () => {
  it('concentrates particles in an organic sculptural halo leaving a readable center zone', () => {
    const layout = generateOrganicRingLayout(1200, 1440, 900)
    expect(layout.homeX.length).toBe(1200)
    expect(layout.depth.length).toBe(1200)

    let innerCoreCount = 0
    for (let i = 0; i < 1200; i++) {
      const dx = layout.homeX[i] - 720
      const dy = layout.homeY[i] - 450
      if (Math.hypot(dx, dy) < 110) innerCoreCount++
    }
    // Center core stays airy (< 5% of particles) so Hero headline breathes
    expect(innerCoreCount / 1200).toBeLessThan(0.05)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/templates/swarm/AntigravityParticleField.test.tsx`
Expected: FAIL (`generateOrganicRingLayout` not exported).

- [ ] **Step 3: Implement sculpted organic flow-field & 3D-depth ring particle engine**

In `src/templates/swarm/AntigravityParticleField.tsx`:
- Export `generateOrganicRingLayout(count: number, width: number, height: number)` distributing particles across layered organic elliptical shells (`radius` biased via Gaussian-like ring distribution around `0.28..0.58 * min(w, h)` with subtle depth `z` in `[0.35, 1.0]`).
- Render crisp micro-pills/dashes whose length (`3.5..9px`) and opacity scale with depth `z`, using a refined monochrome + subtle cobalt/silver spectrum in Light (`#18181B`, `#2563EB`, `#6366F1`, `#52525B`, `#0EA5E9`) and silver/ice-blue/slate in Dark (`#F4F4F5`, `#38BDF8`, `#818CF8`, `#A1A1AA`, `#60A5FA`).
- Smooth harmonic wave + pointer magnetic ripple (particles bend and flow like silk around the cursor rather than jittering).
- During `morphProgress: 0 → 1`, particles softly dissolve upward/outward into `opacity: 0.08` so Act 2 has museum-grade quietness.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/templates/swarm/AntigravityParticleField.test.tsx`
Expected: PASS.

---

### Task 3: Rebuild `CursorSwarmEngine` with Disciplined Entry/Exit & 1px Figma Corner-Handles

**Files:**
- Modify: `src/templates/swarm/CursorSwarmEngine.tsx`
- Test: `src/templates/swarm/CursorSwarmEngine.test.tsx`

**Interfaces:**
- Consumes: `theme: SwarmTheme`, `morphProgressRef: React.MutableRefObject<number>`, `buildKey: number`, `reducedMotion: boolean`.
- Produces: `CursorSwarmEngine` rendering 1px selection frames with 4 corner resize handles (`.sw-sel-handle`), quiet tabular `W × H` readout, and disciplined cursors that **exit off-canvas when idle**.

- [ ] **Step 1: Write the failing test**

```tsx
// src/templates/swarm/CursorSwarmEngine.test.tsx
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CursorSwarmEngine } from './CursorSwarmEngine'

describe('CursorSwarmEngine', () => {
  it('renders 4-corner resize handles on selection boxes and respects reducedMotion', () => {
    const ref = { current: 1 }
    const { container, rerender } = render(
      <CursorSwarmEngine theme="light" morphProgressRef={ref} buildKey={0} reducedMotion={false} />
    )
    expect(container.querySelectorAll('.sw-sel-handle').length).toBeGreaterThanOrEqual(4)

    rerender(
      <CursorSwarmEngine theme="light" morphProgressRef={ref} buildKey={0} reducedMotion={true} />
    )
    expect(container.querySelector('.swarm-cursor-layer')).toBeNull()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/templates/swarm/CursorSwarmEngine.test.tsx`
Expected: FAIL (`.sw-sel-handle` does not exist).

- [ ] **Step 3: Implement disciplined Swarm cursor choreography in `CursorSwarmEngine.tsx`**

- Reduce cursor visual weight: sleek 15px crisp vector arrow, subtle muted architectural tag (`architect`, `backend`, `etl`, `sql`, `qa`, `deploy`, `mobile`, `cloud` — monochrome-tinted pill, `9.5px` mono, zero neon bloat).
- Add 4 corner `5×5px` resize handles (`.sw-sel-handle--tl/tr/bl/br`) to every `.swarm-selection-box` with crisp `1px solid` border (not chunky dashed box) and understated `W × H` readout.
- **Idle exit behavior:** Track `idleTimer` per cursor. When `queue.length === 0` and an agent finishes its block, it glides smoothly to the nearest off-screen margin and fades to `opacity: 0` within `650ms` — zero aimless orbiting over readable text!
- Fast-scroll safety net: any block whose `rect.top < window.innerHeight * 0.15` when jumping or scrolling fast auto-completes so nothing is ever stuck hidden.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/templates/swarm/CursorSwarmEngine.test.tsx`
Expected: PASS.

---

### Task 4: Redesign `SwarmPortfolioApp.tsx` & `swarm.css` into Exaggerated Minimalism (Light & Dark)

**Files:**
- Modify: `src/templates/swarm/SwarmPortfolioApp.tsx`
- Modify: `src/templates/swarm/swarm.css`
- Modify: `src/templates/swarm/SwarmPortfolioApp.test.tsx`

**Interfaces:**
- Consumes: `portfolioCopy`, `sharedUrls`, `certificationsData`, `technologies`, `AntigravityParticleField`, `CursorSwarmEngine`, `ProjectDetailPage`, `HighlightsSection`.
- Produces: Complete Light & Dark Swiss editorial portfolio with zero AI-slop tags/cards.

- [ ] **Step 1: Update `SwarmPortfolioApp.test.tsx` with anti-slop & editorial assertions**

Verify:
- Renders `data-theme="light"` and `data-theme="dark"` cleanly.
- No `FRAME 01` or `swarm.canvas` slop text anywhere in the DOM.
- Displays all 3 projects (`Ozama Smart Place`, `Bankash`, `MeStats`), CV download link, and opens `ProjectDetailPage` on click.
- Theme toggle switches Light ↔ Dark.

- [ ] **Step 2: Run test to verify the new anti-slop assertion fails on v1**

Run: `npx vitest run src/templates/swarm/SwarmPortfolioApp.test.tsx`
Expected: FAIL because v1 still renders `FRAME 01` / `swarm.canvas`.

- [ ] **Step 3: Rebuild `SwarmPortfolioApp.tsx` and `swarm.css` with Exaggerated Minimalism**

Key structural upgrades:
- **Ultra-clean Header:** Single quiet hairline bottom border on scroll; left: `Adalberto Banks` (no dot, no `swarm.canvas` tag); center: 5 restrained links; right: minimal text/icon toggles (`↺`, `☀/☾`, `ES/EN`, `CV ↗`).
- **Act 1 Hero (100vh):** Massive `Instrument Serif` headline (`clamp(2.9rem, 7vw, 6rem)`, line-height `1.02`, tight tracking) with quiet mono eyebrow (`ADALBERTO BANKS · BACKEND & AUTOMATION`) above, concise 1-line summary, stark monochrome primary button (`#09090B` in light, `#FAFAFA` in dark) + hairline secondary link, and a minimal bottom scroll line (`Scroll ↓`).
- **Editorial Index-Row Projects (NOT 3 generic rounded boxes):** Each project is a full-width architectural split row separated by `1px` hairlines — left column: oversized mono index (`01`), `Instrument Serif` title, crisp description, plain mono stack list (`React / Next.js · TypeScript · InfraWorks 3D`), subtle `Inspeccionar ↗`; right column: clean sharp-cornered (`border-radius: 4px`) framed visual preview with subtle scale on hover.
- **Experience:** Clean Swiss 2-column ledger separated by `1px` rules (period on left, role/company/achievements on right, no colorful pills).
- **Stack:** Clean grouped typographic rows (`Backend`, `Data`, `QA`, `Cloud / DevOps`, `Frontend`) with subtle inline icons — no floating box soup.
- **Certifications, Press & Education:** Hairline-divided editorial grids with restrained spacing and crisp imagery.
- **Contact:** Oversized `Instrument Serif` statement + clean 2-column hairline directory of links (100% responsive on 375px mobile).
- **Subtle Floating Switcher:** Minimal monochrome hairline pill (`Clásico · Claro · Oscuro`) matching the editorial tone.

- [ ] **Step 4: Run full test suite and production build**

Run: `npm test; if ($LASTEXITCODE -eq 0) { npm run build }`
Expected: All test files pass (0 failed) and `vite build` exits 0.
