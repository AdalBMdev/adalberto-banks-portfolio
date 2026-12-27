import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import App, { LOCALE_STORAGE_KEY } from './App'

const setReducedMotion = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation(() => ({
      matches,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

describe('portfolio', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.lang = 'es'
    setReducedMotion(true)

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

  it('starts in Spanish and switches the complete interface to English', async () => {
    render(<App />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Construyo arquitecturas backend y automatizo procesos/i,
      }),
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', { name: /Switch to English/i }),
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /I build backend architectures and automate/i,
      }),
    ).toBeInTheDocument()

    await waitFor(() => {
      expect(document.documentElement.lang).toBe('en')
      expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en')
    })
  })

  it('offers the downloadable CV and shows technologies with accessible labels', () => {
    render(<App />)

    const cvLinks = screen.getAllByRole('link', { name: /Descargar CV/i })
    expect(cvLinks.length).toBeGreaterThan(0)
    expect(cvLinks[0]).toHaveAttribute('href', '/adalberto-banks-cv.pdf')
    expect(cvLinks[0]).toHaveAttribute('download')

    expect(screen.getAllByText('TypeScript').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Python').length).toBeGreaterThan(0)
    expect(screen.getAllByText('SQL Server').length).toBeGreaterThan(0)
  })
})
