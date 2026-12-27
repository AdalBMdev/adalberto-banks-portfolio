import { useEffect, useRef, useState } from 'react'

interface SectionEyebrowTypewriterProps {
  text: string
  sectionId: string
  activeSectionId: string
  className?: string
}

export function SectionEyebrowTypewriter({
  text,
  sectionId,
  activeSectionId,
  className = 'section-eyebrow',
}: SectionEyebrowTypewriterProps) {
  const containerRef = useRef<HTMLParagraphElement>(null)
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const hasTypedOnce = useRef(false)

  // Target full string to type out: e.g. "$ 07 / contacto"
  const fullText = text.startsWith('$') ? text : `$ ${text}`

  useEffect(() => {
    const node = containerRef.current
    if (!node || hasTypedOnce.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries
        if (entry.isIntersecting && !hasTypedOnce.current) {
          hasTypedOnce.current = true
          setIsTyping(true)
          observer.disconnect()

          // Type out fullText in 500ms (0.5s)
          const startTime = performance.now()
          const duration = 500
          const totalChars = fullText.length

          const step = (now: number) => {
            const elapsed = now - startTime
            const progress = Math.min(elapsed / duration, 1)
            const count = Math.floor(progress * totalChars)
            setDisplayedText(fullText.slice(0, count))

            if (progress < 1) {
              requestAnimationFrame(step)
            } else {
              setDisplayedText(fullText)
              setIsTyping(false)
            }
          }

          requestAnimationFrame(step)
        }
      },
      { threshold: 0.25 }
    )

    observer.observe(node)

    return () => {
      observer.disconnect()
    }
  }, [fullText])

  const isActive = activeSectionId === sectionId

  return (
    <p ref={containerRef} className={`${className} section-eyebrow--typewriter`}>
      <span>{hasTypedOnce.current ? (isTyping ? displayedText : fullText) : displayedText}</span>
      {isActive && <span className="section-terminal-cursor">_</span>}
    </p>
  )
}
