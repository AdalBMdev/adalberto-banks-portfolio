import { useEffect, useRef, useState } from 'react'

export const BOOT_DURATION_MS = 2000
const EXIT_DURATION_MS = 360

type BootScreenProps = {
  onReady: () => void
  onExitComplete: () => void
}

const getStatusMessage = (progress: number) => {
  if (progress < 32) return 'loading professional.profile'
  if (progress < 66) return 'mounting repositories & credentials'
  if (progress < 92) return 'initializing locale.es_en'
  return 'ready — welcome'
}

export function BootScreen({ onReady, onExitComplete }: BootScreenProps) {
  const fillRef = useRef<HTMLDivElement>(null)
  const percentRef = useRef<HTMLSpanElement>(null)
  const statusRef = useRef<HTMLParagraphElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [isExiting, setIsExiting] = useState(false)

  useEffect(() => {
    let animationFrame = 0
    let exitTimer = 0
    const startedAt = Date.now()

    const tick = () => {
      const progress = Math.min(100, ((Date.now() - startedAt) / BOOT_DURATION_MS) * 100)

      if (fillRef.current) fillRef.current.style.transform = `scaleX(${progress / 100})`
      if (percentRef.current) {
        percentRef.current.textContent = `${progress.toFixed(2).padStart(6, '0')}%`
      }
      if (statusRef.current) statusRef.current.textContent = getStatusMessage(progress)
      progressRef.current?.setAttribute('aria-valuenow', String(Math.round(progress)))

      if (progress < 100) {
        animationFrame = window.requestAnimationFrame(tick)
        return
      }

      setIsExiting(true)
      onReady()
      exitTimer = window.setTimeout(onExitComplete, EXIT_DURATION_MS)
    }

    animationFrame = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.clearTimeout(exitTimer)
    }
  }, [onExitComplete, onReady])

  return (
    <div className={`boot-screen${isExiting ? ' is-exiting' : ''}`} aria-live="polite">
      <div className="boot-screen__content">
        <div className="boot-screen__heading">
          <span className="terminal-kicker">ADALBERTO.BANKS / BOOT SEQUENCE</span>
          <h1>Initializing professional profile</h1>
        </div>
        <div className="boot-screen__progress-group">
          <div className="boot-screen__progress-row">
            <span className="boot-screen__bracket" aria-hidden="true">[</span>
            <div
              ref={progressRef}
              className="boot-screen__track"
              role="progressbar"
              aria-label="Loading portfolio"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={0}
            >
              <div ref={fillRef} className="boot-screen__fill" />
            </div>
            <span className="boot-screen__bracket" aria-hidden="true">]</span>
            <span ref={percentRef} className="boot-screen__percent">00.00%</span>
          </div>
          <p ref={statusRef} className="boot-screen__status">loading professional.profile</p>
        </div>
      </div>
    </div>
  )
}
