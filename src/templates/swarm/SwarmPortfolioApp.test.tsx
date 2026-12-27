import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SwarmPortfolioApp } from './SwarmPortfolioApp'

describe('SwarmPortfolioApp', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        matches: true,
        media: '(prefers-reduced-motion: reduce)',
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    })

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

    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(null)
    window.scrollTo = vi.fn()
  })

  it('renders light Swarm portfolio with zero replay buttons, zero dark mode toggle, all projects, and CV', () => {
    const { container } = render(
      <SwarmPortfolioApp locale="es" onLocaleChange={vi.fn()} />
    )

    expect(container.querySelector('.swarm-app')).toHaveAttribute('data-theme', 'light')
    expect(screen.queryByRole('button', { name: /Reconstruir|Replay|Modo oscuro|Switch to dark/i })).not.toBeInTheDocument()
    expect(container.querySelector('.sw-figma-replay')).not.toBeInTheDocument()
    expect(container.querySelector('.template-switcher')).not.toBeInTheDocument()

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Construyo arquitecturas backend y automatizo procesos/i,
      })
    ).toBeInTheDocument()
    expect(screen.getByText('Ozama Smart Place')).toBeInTheDocument()
    expect(screen.getByText('Bankash')).toBeInTheDocument()
    expect(screen.getByText('MeStats')).toBeInTheDocument()

    const cvLinks = screen.getAllByRole('link', { name: /Descargar CV/i })
    expect(cvLinks.length).toBeGreaterThan(0)
    expect(cvLinks[0]).toHaveAttribute('href', '/adalberto-banks-cv.pdf')
  })

  it('renders English copy cleanly in light theme', () => {
    const { container } = render(
      <SwarmPortfolioApp locale="en" onLocaleChange={vi.fn()} />
    )

    expect(container.querySelector('.swarm-app')).toHaveAttribute('data-theme', 'light')
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /I build backend architectures and automate/i,
      })
    ).toBeInTheDocument()
  })

  it('opens project detail view when clicking a project row', () => {
    render(<SwarmPortfolioApp locale="es" onLocaleChange={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: /Ozama Smart Place/i }))
    expect(screen.getByText(/Resumen & Alcance del Proyecto/i)).toBeInTheDocument()
  })
})
