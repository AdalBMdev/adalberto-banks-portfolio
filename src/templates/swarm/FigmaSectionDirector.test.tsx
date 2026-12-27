import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { FigmaSectionDirector } from './FigmaSectionDirector'

describe('FigmaSectionDirector', () => {
  afterEach(() => {
    cleanup()
  })

  it('builds header and hero immediately while keeping lower sections waiting before scroll', () => {
    const { container } = render(
      <div className="swarm-app">
        <header data-figma-section="header">
          <a data-figma-dup-item>Proyectos</a>
          <a data-figma-dup-item>Experiencia</a>
        </header>
        <section data-figma-section="hero">
          <h1 data-figma-title>Adalberto Banks</h1>
        </section>
        <section data-figma-section="projects">
          <h2 data-figma-title>Proyectos</h2>
          <article data-figma-dup-item>OSP</article>
          <article data-figma-dup-item>Bankash</article>
        </section>
        <FigmaSectionDirector active={true} buildKey={0} reducedMotion={false} />
      </div>
    )

    expect(container.querySelector('[data-figma-section="header"]')).toHaveAttribute(
      'data-figma-state',
      'building'
    )
    expect(container.querySelector('[data-figma-section="hero"]')).toHaveAttribute(
      'data-figma-state',
      'building'
    )
    expect(container.querySelector('[data-figma-section="projects"]')).toHaveAttribute(
      'data-figma-state',
      'waiting'
    )
    expect(container.querySelector('.sw-vp-ruler-top')).toBeInTheDocument()
    expect(container.querySelectorAll('.sw-unified-cursor').length).toBe(30)
  })

  it('marks all sections done immediately when reducedMotion is true', () => {
    const { container } = render(
      <div className="swarm-app">
        <section data-figma-section="projects">
          <article data-figma-dup-item>OSP</article>
        </section>
        <FigmaSectionDirector active={true} buildKey={0} reducedMotion={true} />
      </div>
    )

    expect(container.querySelector('[data-figma-section="projects"]')).toHaveAttribute(
      'data-figma-state',
      'done'
    )
    expect(container.querySelector('[data-figma-dup-item]')).toHaveClass('is-figma-visible')
  })
})
