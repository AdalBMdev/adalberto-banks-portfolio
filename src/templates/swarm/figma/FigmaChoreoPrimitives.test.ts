import { describe, expect, it } from 'vitest'
import {
  FlockSimulator,
  computeSpacing,
  curvedLerp,
  easeInOutQuart,
  easeOutCubic,
} from './FigmaChoreoPrimitives'

describe('FigmaChoreoPrimitives', () => {
  it('interpolates curvedLerp accurately at endpoints and bends mid-flight', () => {
    const start = curvedLerp(0, 0, 200, 0, 0, 0.15)
    const end = curvedLerp(0, 0, 200, 0, 1, 0.15)
    const mid = curvedLerp(0, 0, 200, 0, 0.5, 0.15)

    expect(start).toEqual({ x: 0, y: 0 })
    expect(end).toEqual({ x: 200, y: 0 })
    expect(mid.x).toBeCloseTo(100, 4)
    expect(Math.abs(mid.y)).toBeGreaterThan(20)
  })

  it('computes horizontal and vertical Figma spacing measurements', () => {
    const src = { x: 0, y: 0, w: 300, h: 160 }
    const right = { x: 340, y: 10, w: 300, h: 160 }
    const below = { x: 10, y: 200, w: 300, h: 160 }

    const hSpace = computeSpacing(src, right)
    expect(hSpace).not.toBeNull()
    expect(hSpace?.label).toBe('40')

    const vSpace = computeSpacing(src, below)
    expect(vSpace).not.toBeNull()
    expect(vSpace?.label).toBe('40')
  })

  it('keeps FlockSimulator boids smoothly bounded inside container dimensions', () => {
    const sim = new FlockSimulator(6, 800, 500)
    for (let i = 0; i < 30; i++) {
      sim.step(0.016, i * 0.016, 800, 500, { x: 400, y: 250 }, 6)
    }
    for (const b of sim.boids) {
      expect(b.x).toBeGreaterThanOrEqual(20)
      expect(b.x).toBeLessThanOrEqual(780)
      expect(b.y).toBeGreaterThanOrEqual(20)
      expect(b.y).toBeLessThanOrEqual(480)
    }
    expect(easeOutCubic(1)).toBe(1)
    expect(easeInOutQuart(0.5)).toBe(0.5)
  })
})
