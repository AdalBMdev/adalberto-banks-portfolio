import { describe, expect, it } from 'vitest'
import { generateOrganicRingLayout } from './AntigravityParticleField'

describe('generateOrganicRingLayout', () => {
  it('concentrates particles in an organic sculptural halo leaving a readable center zone', () => {
    const layout = generateOrganicRingLayout(1200, 1440, 900)
    expect(layout.homeX.length).toBe(1200)
    expect(layout.homeY.length).toBe(1200)
    expect(layout.depth.length).toBe(1200)

    let innerCoreCount = 0
    for (let i = 0; i < 1200; i++) {
      const dx = layout.homeX[i] - 720
      const dy = layout.homeY[i] - 450
      if (Math.hypot(dx, dy) < 110) innerCoreCount++
      expect(layout.depth[i]).toBeGreaterThanOrEqual(0.35)
      expect(layout.depth[i]).toBeLessThanOrEqual(1.0)
    }

    // Center core stays airy (< 5% of particles) so Hero headline breathes cleanly
    expect(innerCoreCount / 1200).toBeLessThan(0.05)
  })
})
