import { describe, expect, it } from 'vitest'
import { SwarmTaskEngine } from './SwarmTaskEngine'

describe('SwarmTaskEngine', () => {
  it('holds tasks beyond scroll frontier, spawns dynamic workers, and transitions to flocking when all tasks complete', () => {
    const engine = new SwarmTaskEngine(1280, 800, 600)

    const el1 = document.createElement('h1')
    el1.textContent = 'Hero'
    const el2 = document.createElement('h2')
    el2.textContent = 'Lower Section'

    engine.addText(
      { id: 'hero-h1', el: el1, original: 'Hero', box: { x: 80, y: 200, w: 300, h: 60 }, grow: true, dx: 0, dy: 0, scale: 1 },
      'hero',
      200
    )
    engine.addText(
      { id: 'lower-h2', el: el2, original: 'Lower Section', box: { x: 80, y: 1400, w: 300, h: 48 }, dx: 0, dy: 0, scale: 1 },
      'projects',
      1400
    )

    // Step for 2.5s without scrolling: Hero finishes, Lower Section stays strictly waiting!
    for (let i = 0; i < 160; i++) engine.step(0.025)
    expect(engine.byTask.get('t:hero-h1')?.state).toBe('done')
    expect(engine.byTask.get('t:lower-h2')?.state).toBe('wait')
    expect(engine.flocking).toBe(false)

    // Now scroll down to reveal Lower Section -> completes -> enters grand-finale flocking!
    engine.setViewport(1000, 1280, 800, true)
    for (let i = 0; i < 220; i++) engine.step(0.025)

    expect(engine.byTask.get('t:lower-h2')?.state).toBe('done')
    expect(engine.flocking).toBe(true)
    expect(engine.cursors.length).toBeGreaterThanOrEqual(12)
  })

  it('executes Option+Drag duplication and parallel per-field edit tasks', () => {
    const engine = new SwarmTaskEngine(1280, 800, 1000)

    const originCard = document.createElement('div')
    const originTitle = document.createElement('h3')
    originTitle.textContent = 'Card A'
    originCard.appendChild(originTitle)

    const cloneCard = document.createElement('div')
    const cloneTitle = document.createElement('h3')
    cloneTitle.textContent = 'Card B'
    cloneCard.appendChild(cloneTitle)

    const t0 = engine.addText(
      { id: 'c0-t', el: originTitle, original: 'Card A', box: { x: 40, y: 200, w: 200, h: 30 }, dx: 0, dy: 0, scale: 1 },
      'contact',
      200
    )
    engine.addDuplicateGroup(
      {
        id: 'cards',
        originEl: originCard,
        originBox: { x: 40, y: 200, w: 260, h: 140 },
        originTexts: [{ el: originTitle, original: 'Card A' }],
        copies: [
          {
            el: cloneCard,
            box: { x: 340, y: 200, w: 260, h: 140 },
            texts: [{ el: cloneTitle, original: 'Card B', box: { x: 360, y: 216, w: 200, h: 30 } }],
          },
        ],
      },
      'contact',
      [t0]
    )

    for (let i = 0; i < 320; i++) engine.step(0.025)

    expect(engine.byTask.get('d:cards:0')?.state).toBe('done')
    expect(engine.byTask.get('e:cards:0:0')?.state).toBe('done')
    expect(cloneTitle.textContent).toBe('Card B')
    expect(engine.flocking).toBe(true)
  })
})
