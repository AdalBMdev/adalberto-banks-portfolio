import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { portfolioCopy } from '../../data/content'
import { SwarmContactStudio } from './SwarmContactStudio'

describe('SwarmContactStudio', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders Figma rulers, guides, contact headline, and all 6 contact cards', () => {
    const { container } = render(
      <SwarmContactStudio
        locale="es"
        contact={portfolioCopy.es.contact}
        downloadCvLabel={portfolioCopy.es.common.downloadCv}
        cvPath="/adalberto-banks-cv.pdf"
        reducedMotion={true}
      />
    )

    expect(container.querySelector('.sw-figma-ruler-top')).toBeInTheDocument()
    expect(container.querySelectorAll('.sw-figma-red-guide').length).toBe(2)
    expect(container.querySelector('.sw-fgrid')).toBeInTheDocument()
    expect(container.querySelectorAll('.sw-fcell').length).toBe(6)
    expect(
      screen.getByRole('heading', { level: 2, name: /Tienes un proyecto backend/i })
    ).toBeInTheDocument()
    expect(screen.getByText(/adalbertobanks\.dev@gmail\.com/i)).toBeInTheDocument()
    expect(screen.getByText(/@AdalBMdev/i)).toBeInTheDocument()
    expect(screen.getByText(/Credly Verified/i)).toBeInTheDocument()
  })

  it('renders data-figma-dup-item markers and no replay button when reducedMotion is false', () => {
    const { container } = render(
      <SwarmContactStudio
        locale="es"
        contact={portfolioCopy.es.contact}
        downloadCvLabel={portfolioCopy.es.common.downloadCv}
        cvPath="/adalberto-banks-cv.pdf"
        reducedMotion={false}
      />
    )

    expect(container.querySelectorAll('[data-figma-dup-item]').length).toBe(6)
    expect(container.querySelectorAll('[data-figma-pen-line]').length).toBe(5)
    expect(container.querySelector('.sw-figma-replay')).not.toBeInTheDocument()
  })
})
