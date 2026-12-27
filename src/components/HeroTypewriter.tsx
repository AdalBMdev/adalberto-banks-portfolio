import { useEffect, useRef, useState } from 'react'

interface HeroTypewriterProps {
  active: boolean
  introText: string
  headlineText: string
  roleText: string
  summaryText: string
  onFinished?: () => void
}

export function HeroTypewriter({
  active,
  introText,
  headlineText,
  roleText,
  summaryText,
  onFinished,
}: HeroTypewriterProps) {
  const [introTyped, setIntroTyped] = useState('')
  const [headlineTyped, setHeadlineTyped] = useState('')
  const [roleTyped, setRoleTyped] = useState('')
  const [summaryTyped, setSummaryTyped] = useState('')
  const [activeCursor, setActiveCursor] = useState<'intro' | 'headline' | 'role' | 'summary' | 'done'>('intro')

  const onFinishedRef = useRef(onFinished)
  const hasTypedOnceRef = useRef(false)

  useEffect(() => {
    onFinishedRef.current = onFinished
  }, [onFinished])

  useEffect(() => {
    if (!active) {
      setIntroTyped('')
      setHeadlineTyped('')
      setRoleTyped('')
      setSummaryTyped('')
      setActiveCursor('intro')
      return
    }

    // IF reduced motion is requested or has typed once, display immediately
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (hasTypedOnceRef.current || prefersReducedMotion) {
      hasTypedOnceRef.current = true
      setIntroTyped(introText)
      setHeadlineTyped(headlineText)
      setRoleTyped(roleText)
      setSummaryTyped(summaryText)
      setActiveCursor('done')
      if (onFinishedRef.current) {
        onFinishedRef.current()
      }
      return
    }

    // Progressive time budgets per section (ms)
    const introTime = 700
    const headlineTime = 2200 // 2.2s dedicated to title for stately display
    const roleTime = 700
    const summaryTime = 1100

    const t1 = introTime
    const t2 = t1 + headlineTime
    const t3 = t2 + roleTime
    const totalDuration = t3 + summaryTime

    const startTime = Date.now()
    let animationFrameId: number

    const tick = () => {
      const elapsed = Date.now() - startTime

      if (elapsed < t1) {
        const p = elapsed / t1
        setIntroTyped(introText.slice(0, Math.floor(p * introText.length)))
        setHeadlineTyped('')
        setRoleTyped('')
        setSummaryTyped('')
        setActiveCursor('intro')
      } else if (elapsed < t2) {
        const p = (elapsed - t1) / headlineTime
        setIntroTyped(introText)
        setHeadlineTyped(headlineText.slice(0, Math.floor(p * headlineText.length)))
        setRoleTyped('')
        setSummaryTyped('')
        setActiveCursor('headline')
      } else if (elapsed < t3) {
        const p = (elapsed - t2) / roleTime
        setIntroTyped(introText)
        setHeadlineTyped(headlineText)
        setRoleTyped(roleText.slice(0, Math.floor(p * roleText.length)))
        setSummaryTyped('')
        setActiveCursor('role')
      } else if (elapsed < totalDuration) {
        const p = (elapsed - t3) / summaryTime
        setIntroTyped(introText)
        setHeadlineTyped(headlineText)
        setRoleTyped(roleText)
        setSummaryTyped(summaryText.slice(0, Math.floor(p * summaryText.length)))
        setActiveCursor('summary')
      } else {
        // Complete! Mark completed once so language toggles show full text
        hasTypedOnceRef.current = true
        setIntroTyped(introText)
        setHeadlineTyped(headlineText)
        setRoleTyped(roleText)
        setSummaryTyped(summaryText)
        setActiveCursor('done')

        if (onFinishedRef.current) {
          onFinishedRef.current()
        }
        return
      }

      animationFrameId = requestAnimationFrame(tick)
    }

    animationFrameId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(animationFrameId)
    }
  }, [active, introText, headlineText, roleText, summaryText])

  return (
    <div className="hero-typewriter-container">
      <p className="hero__intro">
        {introTyped}
        {activeCursor === 'intro' && <span className="typewriter-cursor">_</span>}
      </p>

      <h1 className="hero__headline" id="hero-title">
        {headlineTyped}
        {activeCursor === 'headline' && <span className="typewriter-cursor">_</span>}
      </h1>

      <p className="hero__role">
        {roleTyped}
        {activeCursor === 'role' && <span className="typewriter-cursor">_</span>}
      </p>

      <p className="hero__summary">
        {summaryTyped}
        {(activeCursor === 'summary' || activeCursor === 'done') && (
          <span className="typewriter-cursor">_</span>
        )}
      </p>
    </div>
  )
}
