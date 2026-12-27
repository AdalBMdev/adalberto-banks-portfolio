import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CartoonAvatarDeskSvg } from './CartoonAvatarDeskSvg'

describe('CartoonAvatarDeskSvg', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders fullscreen Antigravity IDE welcome in hero mode without taskbar and live section label in dock mode', () => {
    const { container, rerender } = render(
      <CartoonAvatarDeskSvg variant="hero" pose="wave" locale="es" />
    )

    expect(container.querySelector('.cartoon-avatar')).toBeInTheDocument()
    expect(screen.getByText('Bienvenido, Adalberto')).toBeInTheDocument()
    expect(container.querySelector('.ct-live-taskbar')).toBeNull()

    rerender(
      <CartoonAvatarDeskSvg variant="hero" pose="point" locale="es" />
    )
    expect(
      screen.getAllByText(/Haz mi portafolio cool para que me contraten, no cometas errores/i).length
    ).toBeGreaterThanOrEqual(1)

    rerender(
      <CartoonAvatarDeskSvg
        variant="dock"
        pose="idle"
      />
    )
    expect(container.querySelector('.ct-live-screen__dock')).toBeInTheDocument()
  })
})
