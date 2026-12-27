import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { BootScreen } from './BootScreen'

describe('BootScreen', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
      window.setTimeout(() => callback(Date.now()), 16),
    )
    vi.stubGlobal('cancelAnimationFrame', (id: number) =>
      window.clearTimeout(id),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('runs for two seconds, reports progress, and exits cleanly', () => {
    const onReady = vi.fn()
    const onExit = vi.fn()

    render(<BootScreen onReady={onReady} onExitComplete={onExit} />)

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')

    act(() => {
      vi.advanceTimersByTime(1_000)
    })

    const halfway = Number(
      screen.getByRole('progressbar').getAttribute('aria-valuenow'),
    )
    expect(halfway).toBeGreaterThan(40)
    expect(halfway).toBeLessThan(60)

    act(() => {
      vi.advanceTimersByTime(1_100)
    })

    expect(onReady).toHaveBeenCalledOnce()

    act(() => {
      vi.advanceTimersByTime(400)
    })

    expect(onExit).toHaveBeenCalledOnce()
  })
})
