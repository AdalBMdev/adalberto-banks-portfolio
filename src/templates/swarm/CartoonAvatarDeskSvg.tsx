import { useEffect, useState, type Ref } from 'react'
import type { Locale } from '../../data/content'

export type CartoonPose = 'wave' | 'typing' | 'point' | 'idle'

const PROMPT_TEXT: Record<Locale, string> = {
  es: 'Haz mi portafolio cool para que me contraten, no cometas errores',
  en: 'Make my portfolio cool so they hire me, no mistakes',
}

interface CartoonAvatarDeskSvgProps {
  variant: 'hero' | 'dock'
  pose: CartoonPose
  locale?: Locale
  activeSectionLabel?: string
  screenRef?: Ref<HTMLDivElement>
  onMonitorClick?: () => void
  className?: string
}

export function CartoonAvatarDeskSvg({
  variant,
  pose,
  locale = 'es',
  screenRef,
  onMonitorClick,
  className = '',
}: CartoonAvatarDeskSvgProps) {
  const fullPrompt = PROMPT_TEXT[locale]
  const [typedCount, setTypedCount] = useState(0)

  useEffect(() => {
    if (variant !== 'hero') return
    if (pose === 'wave') {
      setTypedCount(0)
      return
    }
    if (pose === 'point') {
      setTypedCount(fullPrompt.length)
      return
    }
    if (pose === 'typing') {
      setTypedCount(0)
      const interval = window.setInterval(() => {
        setTypedCount((prev) => {
          if (prev >= fullPrompt.length) {
            window.clearInterval(interval)
            return prev
          }
          return prev + 1
        })
      }, 34)
      return () => window.clearInterval(interval)
    }
  }, [fullPrompt, pose, variant])

  const imageSrc =
    pose === 'wave' && variant === 'hero'
      ? '/images/cartoon-desk.png'
      : '/images/cartoon-desk-working.png'

  return (
    <>
      <div
        className={`cartoon-desk-frame cartoon-desk-frame--${variant} is-pose-${pose} ${className}`}
      >
      <img
        src={imageSrc}
        alt="Ilustración caricaturesca de Adalberto en su escritorio con monitor, teclado y mouse"
        className="cartoon-desk-img cartoon-avatar"
        draggable={false}
      />

      {/* Edge-to-edge fullscreen overlay inside the blank white monitor screen */}
      <div
        ref={screenRef}
        className={`ct-live-screen${onMonitorClick ? ' is-clickable' : ''}`}
        onClick={onMonitorClick}
        role={onMonitorClick ? 'button' : undefined}
        tabIndex={onMonitorClick ? 0 : undefined}
        onKeyDown={
          onMonitorClick
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onMonitorClick()
                }
              }
            : undefined
        }
        aria-label={onMonitorClick ? 'Pantalla del monitor' : undefined}
      >
        {variant === 'hero' ? (
          /* Fullscreen Antigravity IDE inside the monitor ("Bienvenido, Adalberto") */
          <div className="ct-ide-screen">
            <div className="ct-ide-sidebar" aria-hidden="true">
              <span className="ct-ide-s-dot" />
              <span className="ct-ide-s-line" />
              <span className="ct-ide-s-line ct-ide-s-line--short" />
              <span className="ct-ide-s-line" />
              <span className="ct-ide-s-line ct-ide-s-line--short" />
            </div>

            <div className="ct-ide-canvas">
              <svg
                className="ct-ide-ag-logo"
                viewBox="0 0 28 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 21C6.5 11.5 10.2 3.5 14 3.5C17.8 3.5 21.5 11.5 24 21C20.6 17.6 17.5 15.8 14 15.8C10.5 15.8 7.4 17.6 4 21Z"
                  fill="currentColor"
                />
              </svg>
              <span className="ct-ide-welcome">
                {locale === 'es' ? 'Bienvenido, Adalberto' : 'Welcome, Adalberto'}
              </span>
              <div className={`ct-ide-prompt${pose !== 'wave' ? ' is-typing' : ''}`}>
                {pose === 'wave' ? (
                  <>
                    <span className="ct-ide-prompt-bar" aria-hidden="true" />
                    <span className="ct-ide-prompt-cursor" aria-hidden="true" />
                  </>
                ) : (
                  <span className="ct-ide-prompt-text">
                    {fullPrompt.slice(0, typedCount)}
                    <span className="ct-ide-prompt-cursor" aria-hidden="true" />
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Corner Dock: Resident micro-cursors inside monitor + crisp wireframe */
          <div className="ct-live-screen__dock">
            <div className="ct-dock-wireframe" aria-hidden="true">
              <span className="ct-wf-line ct-wf-line--lg" />
              <span className="ct-wf-line ct-wf-line--sm" />
              <span className="ct-wf-line ct-wf-line--lg" />
            </div>
            <svg
              className="ct-dock-residents"
              viewBox="0 0 100 50"
              fill="none"
              aria-hidden="true"
            >
              <path
                className="ct-res-arrow ct-res-arrow--1"
                d="M0 0L6 3.4L3.4 4.1L2.4 6.6L0 0Z"
              />
              <path
                className="ct-res-arrow ct-res-arrow--2"
                d="M0 0L6 3.4L3.4 4.1L2.4 6.6L0 0Z"
              />
              <path
                className="ct-res-arrow ct-res-arrow--3"
                d="M0 0L6 3.4L3.4 4.1L2.4 6.6L0 0Z"
              />
            </svg>
          </div>
        )}
      </div>
      </div>

      {/* Mobile-readable zoomed prompt readout OUTSIDE the 16:9 frame so monitor alignment stays exact */}
      {variant === 'hero' && pose !== 'wave' ? (
        <div className="ct-mobile-prompt-hud" aria-hidden="true">
          <span className="ct-mobile-prompt-hud__badge">Antigravity</span>
          <span className="ct-mobile-prompt-hud__text">
            {fullPrompt.slice(0, typedCount)}
            <span className="ct-ide-prompt-cursor" />
          </span>
        </div>
      ) : null}
    </>
  )
}
