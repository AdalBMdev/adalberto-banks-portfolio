import { useEffect, useState } from 'react'

const lines = [
  { marker: '✓', text: 'loading professional.profile', tone: 'success' },
  { marker: '✓', text: 'mounting 17 repositories', tone: 'success' },
  { marker: '→', text: 'locale: ES / EN', tone: 'accent' },
] as const

type TypewriterTraceProps = {
  active: boolean
  instant?: boolean
}

export function TypewriterTrace({ active, instant = false }: TypewriterTraceProps) {
  const [visibleLines, setVisibleLines] = useState<string[]>(['', '', ''])

  useEffect(() => {
    if (!active) return undefined
    if (instant) return undefined

    let lineIndex = 0
    let characterIndex = 0
    let timer = 0
    const output = ['', '', '']

    const typeNextCharacter = () => {
      const line = lines[lineIndex]
      if (!line) return

      characterIndex += 1
      output[lineIndex] = line.text.slice(0, characterIndex)
      setVisibleLines([...output])

      if (characterIndex < line.text.length) {
        timer = window.setTimeout(typeNextCharacter, 22)
        return
      }

      lineIndex += 1
      characterIndex = 0
      if (lineIndex < lines.length) timer = window.setTimeout(typeNextCharacter, 120)
    }

    timer = window.setTimeout(typeNextCharacter, 120)
    return () => window.clearTimeout(timer)
  }, [active, instant])

  const displayedLines = instant ? lines.map((line) => line.text) : visibleLines

  return (
    <div className="terminal-trace" aria-label={lines.map((line) => line.text).join('. ')}>
      {lines.map((line, index) => (
        <div className="terminal-trace__line" key={line.text} aria-hidden="true">
          <span className={`terminal-trace__marker is-${line.tone}`}>{line.marker}</span>
          <span>{displayedLines[index]}</span>
          {index === lines.length - 1 && displayedLines[index] !== line.text ? (
            <span className="terminal-trace__cursor" aria-hidden="true" />
          ) : null}
        </div>
      ))}
    </div>
  )
}
