# Cartoon Desk Intro, Monitor Zoom & Live Avatar Dock Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a full-screen B&W ink-line cartoon intro of Adalberto (curly hair, goatee, slim build) at his desk with a 3-click witty conversation and a taskbar featuring Claude, Antigravity, and Codex icons, transitioning via a smooth zoom-into-monitor animation into the Antigravity circular-particle Hero, while docking the cartoon avatar + desk in the bottom-left corner with a live section indicator inside the mini-monitor and synchronized exit/entry cursor trains.

**Architecture:** Three focused components inside `src/templates/swarm/` — (1) `CartoonAvatarDeskSvg.tsx`, a reusable vector B&W ink illustration of Adalberto at his desk (supporting `mode="hero"` with animated pose/expression states and `mode="dock"` with live active section label inside the screen + resident micro-cursors + Claude/Antigravity/Codex taskbar icons), (2) `CartoonDeskIntro.tsx`, the 3-click interactive comic conversation overlay with skip button and CSS transform zoom-into-monitor transition, and (3) integration into `SwarmPortfolioApp.tsx` + `CursorSwarmEngine.tsx` tracking the active section via `IntersectionObserver`.

**Tech Stack:** React 19, TypeScript 6, SVG (inline animated B&W ink illustration), CSS transforms & keyframes, Vitest + Testing Library.

**Spec:** User requirements: B&W cartoon style based on Adalberto's photo (slim, curly hair, chin goatee), funny 3-click conversation, monitor taskbar with Claude + Antigravity + Codex icons, zoom-into-monitor revealing the Antigravity particle Hero first, then corner avatar desk showing the user's current section inside its monitor while cursors exit/enter in a train and brief comic speech bubbles appear/dismiss cleanly.

## Global Constraints

- **Likeness & Style:** Crisp B&W ink-line editorial cartoon (`#111111` ink on `#FAF9F5` paper in light mode; `#FAFAFA` ink on `#09090B` in dark mode). Slim silhouette, defined curly hair on top with clean sides, neat chin goatee, relaxed tee.
- **Taskbar Icons:** Clearly recognizable minimalist vector icons for **Claude** (starburst), **Antigravity** (orbital A / spark), and **Codex** (terminal/code hexagon) on the monitor's bottom taskbar in both Hero intro and corner dock.
- **Order of Experience:** Act 0 (Cartoon Desk 3-click intro) → Zoom into Monitor → Act 1 (Antigravity circular particle Hero) → Act 2 (Scroll triggers train of 24 tag-free cursors building sections piece-by-piece + corner avatar desk showing live section).
- **Non-blocking UX:** Include a subtle `Saltar intro →` / `Skip intro →` button at all times, plus `prefers-reduced-motion: reduce` skips straight into the portfolio (still allowing replay via header button).
- **Zero regressions:** Existing classic portfolio and all 8 existing unit tests must remain green.

## Review Focus

- **Zoom alignment on resize/mobile:** The zoom-into-monitor transform origin must target the monitor screen cleanly on both desktop (`1440px`) and mobile (`375px`) without clipping or scroll lock bugs after entry.
- **Scroll lock during Act 0:** Page stays cleanly positioned at `scrollY = 0` during the 3-click intro and unlocks smoothly the instant the zoom finishes.
- **Live section readout in mini-monitor:** Scrolling through `#top`, `#projects`, `#experience`, `#stack`, `#certifications`, `#highlights`, `#education`, `#contact` updates the mini-monitor's displayed section label immediately.
- **Speech bubble restraint:** Optional short corner comic bubbles on section entry auto-dismiss after ~2.8s and never block clicks or overlap body text.
- **Replayability:** Clicking the header `↺` button replays the build, and a small replay-intro trigger lets the user re-watch the 3-click cartoon desk intro anytime.

---

### Task 1: Create Reusable B&W Ink Illustration `CartoonAvatarDeskSvg.tsx`

**Files:**
- Create: `src/templates/swarm/CartoonAvatarDeskSvg.tsx`
- Test: `src/templates/swarm/CartoonAvatarDeskSvg.test.tsx`

**Interfaces:**
- Produces: `CartoonAvatarDeskSvg({ variant, pose, activeSectionLabel, screenRef })` where `variant: 'hero' | 'dock'`, `pose: 'wave' | 'typing' | 'point' | 'idle'`, `activeSectionLabel?: string`, `screenRef?: React.Ref<SVGRectElement>`.

- [ ] **Step 1: Write the failing test**

Assert that `CartoonAvatarDeskSvg` renders the curly-hair + goatee avatar group, the monitor screen with `Claude`, `Antigravity`, and `Codex` taskbar icon titles/labels, and displays `activeSectionLabel` (e.g. `01 · PROYECTOS`) inside the screen in `dock` mode.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/templates/swarm/CartoonAvatarDeskSvg.test.tsx`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `CartoonAvatarDeskSvg.tsx`**

Craft clean B&W ink-line SVG artwork:
- Adalberto's avatar (slim shoulders, relaxed crew-neck tee, expressive curly hair cluster, neat chin goatee, animated eyebrows/eyes, and pose-driven arm/hand states: waving, typing on keyboard, pointing at monitor).
- Studio desk with wide monitor, mechanical keyboard, mouse on mousepad, and steaming coffee mug.
- Monitor screen interior with bottom taskbar containing **Claude**, **Antigravity**, and **Codex** vector icons, plus either miniature Antigravity dots preview (`hero` variant) or live `activeSectionLabel` + 3 resident micro-cursors (`dock` variant).

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/templates/swarm/CartoonAvatarDeskSvg.test.tsx`
Expected: PASS.

---

### Task 2: Create 3-Click Interactive `CartoonDeskIntro.tsx` with Zoom-Into-Monitor Transition

**Files:**
- Create: `src/templates/swarm/CartoonDeskIntro.tsx`
- Test: `src/templates/swarm/CartoonDeskIntro.test.tsx`

**Interfaces:**
- Consumes: `CartoonAvatarDeskSvg`, `Locale` (`'es' | 'en'`), `theme: SwarmTheme`.
- Produces: `CartoonDeskIntro({ locale, theme, onEnterMonitor })`.

- [ ] **Step 1: Write the failing test**

Assert that:
- Step 0 renders the first comic speech bubble and advances on click through Step 1 → Step 2 → triggers zoom state and calls `onEnterMonitor()` after transition.
- Clicking `Saltar intro` immediately calls `onEnterMonitor()`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/templates/swarm/CartoonDeskIntro.test.tsx`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `CartoonDeskIntro.tsx`**

- Full-viewport B&W comic stage with subtle paper texture/frame.
- 3 witty bilingual (ES/EN) dialogue beats with step progress dots (`1/3`, `2/3`, `3/3`) and interactive comic button + clicking directly on the monitor on step 3 also enters.
- On step 3 completion, applies `.is-zooming` CSS keyframe zooming smoothly into the monitor screen (`scale(5.2)` centered on the monitor glass + fade out over `720ms`) and invokes `onEnterMonitor()`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/templates/swarm/CartoonDeskIntro.test.tsx`
Expected: PASS.

---

### Task 3: Integrate Intro, Live Section Tracking & Corner Avatar Dock into `SwarmPortfolioApp` and `CursorSwarmEngine`

**Files:**
- Modify: `src/templates/swarm/CursorSwarmEngine.tsx`
- Modify: `src/templates/swarm/SwarmPortfolioApp.tsx`
- Modify: `src/templates/swarm/swarm.css`
- Modify: `src/templates/swarm/SwarmPortfolioApp.test.tsx`

**Interfaces:**
- `CursorSwarmEngine` accepts `activeSectionLabel: string` and `sectionBubble?: string | null` and renders `CartoonAvatarDeskSvg` (`variant="dock"`) as the corner portal where the cursor train exits and enters.
- `SwarmPortfolioApp` shows `CartoonDeskIntro` first (unless `prefersReducedMotion` is true, so automated tests and reduced-motion users land straight inside the monitor; also provides a header button to replay the intro), then reveals Act 1 (Antigravity circular particle Hero) → Act 2 (Scroll cursor train + live section avatar dock).

- [ ] **Step 1: Update `SwarmPortfolioApp.test.tsx` to verify intro & live section tracking**

Add test verifying that when reduced motion is false, the 3-click intro appears first and skipping/completing it enters the Antigravity Hero, while existing reduced-motion tests still pass cleanly.

- [ ] **Step 2: Implement integration in `CursorSwarmEngine.tsx`, `SwarmPortfolioApp.tsx`, and `swarm.css`**

- Track active section via `IntersectionObserver` (`HERO`, `01 · PROYECTOS`, `02 · EXP`, `03 · STACK`, `04 · CERTS`, `05 · PRENSA`, `06 · EDU`, `07 · CONTACTO`) and pass it to `CursorSwarmEngine`.
- Display a brief auto-dismissing comic micro-bubble above the corner avatar when entering major sections.
- Style the B&W cartoon intro, zoom animation, comic speech bubble, and corner avatar dock cleanly for both Light and Dark themes and mobile `375px`.

- [ ] **Step 3: Run full test suite and production build**

Run: `npx vitest run --testTimeout=15000; if ($LASTEXITCODE -eq 0) { npm run build }`
Expected: All test files pass (0 failed) and `tsc -b && vite build` exits 0.
