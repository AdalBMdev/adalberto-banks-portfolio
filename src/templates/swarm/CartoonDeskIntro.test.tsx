import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CartoonDeskIntro } from './CartoonDeskIntro'

describe('CartoonDeskIntro', () => {
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('progresses through 3 witty clicks and triggers monitor zoom callback', () => {
    vi.useFakeTimers()
    const onEnterMonitor = vi.fn()

    render(
      <CartoonDeskIntro locale="es" theme="light" onEnterMonitor={onEnterMonitor} />
    )

    // Step 1 (2 choices)
    expect(screen.getByText(/1 \/ 3/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Por el café/i }))

    // Step 2 (natural human reply to coffee choice + 1st-person coffee hand appears!)
    expect(screen.getByText(/2 \/ 3/i)).toBeInTheDocument()
    expect(screen.getByText(/café va por la casa/i)).toBeInTheDocument()
    expect(document.querySelector('img[src="/images/coffee-hand.png"]')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Dale, muéstrame/i }))

    // Step 3 (2 choices to enter monitor)
    expect(screen.getByText(/3 \/ 3/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Entrar al monitor/i }))

    // Exact-math zoom into monitor glass completes -> calls onEnterMonitor
    act(() => {
      vi.advanceTimersByTime(880)
    })
    expect(onEnterMonitor).toHaveBeenCalledTimes(1)
  })

  it('allows skipping directly into the monitor in one click', () => {
    const onEnterMonitor = vi.fn()
    render(
      <CartoonDeskIntro locale="es" theme="light" onEnterMonitor={onEnterMonitor} />
    )

    fireEvent.click(screen.getByRole('button', { name: /Saltar intro/i }))
    expect(onEnterMonitor).toHaveBeenCalledTimes(1)
  })
})
