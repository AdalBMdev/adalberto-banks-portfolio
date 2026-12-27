import { useCallback, useEffect, useRef, useState } from 'react'
import { FiArrowRight } from 'react-icons/fi'
import type { Locale } from '../../data/content'
import type { SwarmTheme } from './AntigravityParticleField'
import { CartoonAvatarDeskSvg, type CartoonPose } from './CartoonAvatarDeskSvg'

interface CartoonDeskIntroProps {
  locale: Locale
  theme: SwarmTheme
  onEnterMonitor: () => void
}

type ChoiceKey = 'a' | 'b'

interface StepBeat {
  pose: CartoonPose
  line: (prevChoice: ChoiceKey | null) => string
  choices: [
    { key: 'a'; label: string },
    { key: 'b'; label: string },
  ]
}

const SCRIPT: Record<Locale, StepBeat[]> = {
  es: [
    {
      pose: 'wave',
      line: () => '¡Hey! Soy Adalberto. ¿Vienes a ver mi trabajo o solo pasaste por el café?',
      choices: [
        { key: 'a', label: 'A ver qué has construido' },
        { key: 'b', label: 'Por el café… y un poco de código' },
      ],
    },
    {
      pose: 'typing',
      line: (prev) =>
        prev === 'b'
          ? 'Jaja, el café va por la casa. Déjame abrirte el portafolio aquí un segundo.'
          : 'Así me gusta. Dame un segundo que te abro el portafolio aquí en la pantalla.',
      choices: [
        { key: 'a', label: 'Dale, muéstrame' },
        { key: 'b', label: '¿Qué tienes ahí abierto?' },
      ],
    },
    {
      pose: 'point',
      line: (prev) =>
        prev === 'b'
          ? 'Mi entorno de trabajo y todo lo que he armado. Pasa directo a la pantalla.'
          : 'Listo, ya cargó. Pasa adelante y míralo desde adentro.',
      choices: [
        { key: 'a', label: 'Entrar al monitor' },
        { key: 'b', label: 'Vamos adentro' },
      ],
    },
  ],
  en: [
    {
      pose: 'wave',
      line: () => "Hey! I'm Adalberto. Here to check out my work or just stopping by for coffee?",
      choices: [
        { key: 'a', label: 'Show me what you built' },
        { key: 'b', label: 'For coffee… and some code' },
      ],
    },
    {
      pose: 'typing',
      line: (prev) =>
        prev === 'b'
          ? 'Haha, coffee is on the house. Give me a second to pull up my portfolio right here.'
          : 'Love it. Give me a second while I pull up my portfolio on the screen.',
      choices: [
        { key: 'a', label: 'Go ahead, show me' },
        { key: 'b', label: "What's open on your screen?" },
      ],
    },
    {
      pose: 'point',
      line: (prev) =>
        prev === 'b'
          ? "My workspace and everything I've been building. Step right inside the screen."
          : 'All loaded. Come on in and take a look from the inside.',
      choices: [
        { key: 'a', label: 'Enter the monitor' },
        { key: 'b', label: "Let's go inside" },
      ],
    },
  ],
}

export function CartoonDeskIntro({
  locale,
  theme,
  onEnterMonitor,
}: CartoonDeskIntroProps) {
  const [step, setStep] = useState(0)
  const [lastChoice, setLastChoice] = useState<ChoiceKey | null>(null)
  const [hasCoffee, setHasCoffee] = useState(false)
  const [isZooming, setIsZooming] = useState(false)
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties | undefined>(undefined)

  const artWrapRef = useRef<HTMLDivElement | null>(null)
  const screenRef = useRef<HTMLDivElement | null>(null)

  const beats = SCRIPT[locale]
  const current = beats[step]

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const triggerMonitorDive = useCallback(() => {
    if (isZooming) return

    // Compute exact pixel transform so the monitor glass expands to 100% of the viewport
    const artEl = artWrapRef.current
    const scrEl = screenRef.current
    if (artEl && scrEl) {
      const artRect = artEl.getBoundingClientRect()
      const scrRect = scrEl.getBoundingClientRect()
      if (scrRect.width > 0 && scrRect.height > 0) {
        const vw = window.innerWidth
        const vh = window.innerHeight
        const scrCx = scrRect.left + scrRect.width * 0.5
        const scrCy = scrRect.top + scrRect.height * 0.5
        const originX = scrCx - artRect.left
        const originY = scrCy - artRect.top
        const scale = Math.max(vw / scrRect.width, vh / scrRect.height) * 1.12
        const tx = vw * 0.5 - scrCx
        const ty = vh * 0.5 - scrCy

        setZoomStyle({
          transformOrigin: `${originX}px ${originY}px`,
          transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
        })
      }
    }

    setIsZooming(true)
    window.setTimeout(() => {
      onEnterMonitor()
    }, 820)
  }, [isZooming, onEnterMonitor])

  const handleChoice = useCallback(
    (choice: ChoiceKey) => {
      if (isZooming) return
      setLastChoice(choice)
      if (step === 0 && choice === 'b') {
        setHasCoffee(true)
      }
      if (step < beats.length - 1) {
        setStep((s) => s + 1)
      } else {
        triggerMonitorDive()
      }
    },
    [beats.length, isZooming, step, triggerMonitorDive]
  )

  return (
    <div
      className={`cartoon-intro${isZooming ? ' is-zooming' : ''}`}
      data-theme={theme}
      role="dialog"
      aria-modal="true"
      aria-label={
        locale === 'es'
          ? 'Introducción interactiva de Adalberto'
          : 'Adalberto interactive intro'
      }
    >
      <div className="cartoon-intro__topbar">
        <span className="cartoon-intro__brand">Adalberto Banks</span>
        <button
          type="button"
          className="cartoon-intro__skip"
          onClick={onEnterMonitor}
        >
          <span>{locale === 'es' ? 'Saltar intro' : 'Skip intro'}</span>
          <FiArrowRight aria-hidden="true" />
        </button>
      </div>

      <div className="cartoon-intro__stage">
        {/* Comic Speech Bubble with 2 natural interactive choices */}
        <div className="cartoon-bubble" key={step}>
          <div className="cartoon-bubble__meta">
            <span className="cartoon-bubble__speaker">ADALBERTO</span>
            <span className="cartoon-bubble__step">
              {step + 1} / {beats.length}
            </span>
          </div>
          <p className="cartoon-bubble__text">{current.line(lastChoice)}</p>
          <div className="cartoon-bubble__choices">
            {current.choices.map((opt, idx) => (
              <button
                key={opt.key}
                type="button"
                className={`cartoon-bubble__cta${idx === 1 ? ' cartoon-bubble__cta--alt' : ''}`}
                onClick={() => handleChoice(opt.key)}
              >
                <span>{opt.label}</span>
                <FiArrowRight aria-hidden="true" />
              </button>
            ))}
          </div>
          <span className="cartoon-bubble__tail" aria-hidden="true" />
        </div>

        {/* Pose-switching Transparent B&W Illustration with exact-math zoom into monitor glass */}
        <div
          ref={artWrapRef}
          className="cartoon-intro__art-wrap"
          style={zoomStyle}
        >
          <CartoonAvatarDeskSvg
            variant="hero"
            pose={current.pose}
            locale={locale}
            screenRef={screenRef}
            onMonitorClick={() => handleChoice('a')}
          />
        </div>

        <p className="cartoon-intro__hint">
          {locale === 'es'
            ? 'Elige una respuesta o haz clic en el monitor'
            : 'Pick a reply or click the monitor'}
        </p>
      </div>

      {/* Easter egg: 1st-person POV hand holding hot coffee if the user chose coffee on Step 1 */}
      {hasCoffee && step >= 1 ? (
        <div className="cartoon-coffee-hand" aria-hidden="true">
          <img
            src="/images/coffee-hand.png"
            alt=""
            className="cartoon-coffee-hand__img"
            draggable={false}
          />
        </div>
      ) : null}
    </div>
  )
}
