import { useEffect, useState } from 'react'
import { FiTerminal } from 'react-icons/fi'

const heroTerminalLines = [
  { label: 'ENGINEER', text: 'Adalberto Banks Mendoza', color: '#38bdf8' },
  { label: 'ROLE', text: 'Técnico en Desarrollo de Software', color: '#16c60c' },
  { label: 'BACKEND', text: 'C# · .NET Core · Clean Architecture · SQL Server', color: '#ebe4d9' },
  { label: 'AUTOMATION', text: 'Python · Selenium WebScraping · ETL Pipelines', color: '#ebe4d9' },
  { label: 'CLOUD_AGILE', text: 'Azure Fundamentals (AZ-900) · Scrum SFPC', color: '#38bdf8' },
  { label: 'STATUS', text: 'Online · Ingeniero de Aplicaciones @ Helados BON', color: '#16c60c' },
]

export function TerminalHeroWidget() {
  const [typedLines, setTypedLines] = useState<string[]>(Array(heroTerminalLines.length).fill(''))
  const [currentLineIdx, setCurrentLineIdx] = useState(0)

  useEffect(() => {
    if (currentLineIdx >= heroTerminalLines.length) return

    const fullText = heroTerminalLines[currentLineIdx].text
    let charIdx = 0

    const interval = setInterval(() => {
      charIdx++
      setTypedLines((prev) => {
        const next = [...prev]
        next[currentLineIdx] = fullText.slice(0, charIdx)
        return next
      })

      if (charIdx >= fullText.length) {
        clearInterval(interval)
        setTimeout(() => {
          setCurrentLineIdx((prev) => prev + 1)
        }, 180)
      }
    }, 28)

    return () => clearInterval(interval)
  }, [currentLineIdx])

  return (
    <div className="hero-terminal-card hero-terminal-card--passive">
      {/* HEADER */}
      <div className="hero-terminal-card__header">
        <div className="terminal-dots">
          <span className="dot red" />
          <span className="dot yellow" />
          <span className="dot green" />
        </div>
        <div className="terminal-title">
          <FiTerminal />
          <span>adalberto@banks-dev:~/sys.log</span>
        </div>
        <div className="terminal-status-pill">ONLINE</div>
      </div>

      {/* BODY (AUTOMATED TYPEWRITER DISPLAY FOR RECRUITERS) */}
      <div className="hero-terminal-card__body hero-terminal-card__body--passive">
        <div className="terminal-log-list">
          {heroTerminalLines.map((line, idx) => (
            <div key={idx} className="terminal-log-row">
              <span className="log-key">{line.label}:</span>
              <span className="log-value" style={{ color: line.color }}>
                {typedLines[idx]}
                {idx === currentLineIdx && <span className="terminal-cursor">_</span>}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
