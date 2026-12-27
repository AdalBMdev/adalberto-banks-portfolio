import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CursorSwarmEngine } from './CursorSwarmEngine'

describe('CursorSwarmEngine', () => {
  beforeEach(() => {
    class MockIntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    Object.defineProperty(window, 'IntersectionObserver', {
      writable: true,
      configurable: true,
      value: MockIntersectionObserver,
    })
  })

  afterEach(() => {
    cleanup()
  })

  it('renders 4-corner resize handles on selection boxes and respects reducedMotion', () => {
    const ref = { current: 1 }
    const { container, rerender } = render(
      <CursorSwarmEngine
        theme="light"
        morphProgressRef={ref}
        buildKey={0}
        reducedMotion={false}
        activeSectionLabel="01 · PROYECTOS"
      />
    )
    expect(container.querySelectorAll('.sw-sel-handle').length).toBeGreaterThanOrEqual(4)
    expect(container.querySelectorAll('.swarm-agent-tag').length).toBe(0)
    expect(container.querySelector('.swarm-portal-dock')).toBeInTheDocument()
    expect(container.querySelector('.swarm-portal-dock__section')?.textContent).toBe('01 · PROYECTOS')

    rerender(
      <CursorSwarmEngine
        theme="light"
        morphProgressRef={ref}
        buildKey={0}
        reducedMotion={true}
      />
    )
    expect(container.querySelector('.swarm-cursor-layer')).toBeNull()
  })
})
