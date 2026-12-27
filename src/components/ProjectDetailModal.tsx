import { useEffect, useState } from 'react'
import { FiCheck, FiExternalLink, FiGithub, FiTerminal, FiX } from 'react-icons/fi'
import type { Project } from '../data/content'

interface ProjectDetailModalProps {
  project: Project | null
  onClose: () => void
  closeLabel: string
}

export function ProjectDetailModal({ project, onClose, closeLabel }: ProjectDetailModalProps) {
  const [activeImage, setActiveImage] = useState<string>('')
  const [bootPhase, setBootPhase] = useState<'terminal' | 'assembling' | 'ready'>('terminal')
  const [terminalText, setTerminalText] = useState<string>('')

  useEffect(() => {
    if (!project) {
      setBootPhase('terminal')
      setTerminalText('')
      return
    }

    setActiveImage(project.image)
    setBootPhase('terminal')
    setTerminalText('$ cat project.manifest')

    // Terminal typing animation over ~1000ms
    const t1 = setTimeout(() => {
      setTerminalText(`$ cat project.manifest\n[SYSTEM] Fetching ${project.domain} specs...`)
    }, 200)

    const t2 = setTimeout(() => {
      setTerminalText(
        `$ cat project.manifest\n[SYSTEM] Fetching ${project.domain} specs...\n[INIT] Assembling architecture blocks & gallery...`
      )
      setBootPhase('assembling')
    }, 550)

    const t3 = setTimeout(() => {
      setBootPhase('ready')
    }, 950)

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'auto'
    }
  }, [project, onClose])

  if (!project) return null

  return (
    <div className="project-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className={`project-modal-container ${bootPhase !== 'terminal' ? 'is-assembled' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL TERMINAL HEADER */}
        <div className="project-modal-header">
          <div className="modal-header-controls">
            <span className="control-dot close-dot" onClick={onClose} title="Close" />
            <span className="control-dot min-dot" />
            <span className="control-dot max-dot" />
          </div>
          <div className="modal-header-title">
            <FiTerminal aria-hidden="true" />
            <span>adalberto@banks-dev:~/{project.domain}.manifest</span>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label={closeLabel}>
            <FiX />
            <span>{closeLabel}</span>
          </button>
        </div>

        {/* TERMINAL TYPING ANIMATION (PHASE 1) */}
        {bootPhase === 'terminal' && (
          <div className="modal-boot-terminal">
            <pre>{terminalText}</pre>
            <span className="terminal-cursor">_</span>
          </div>
        )}

        {/* ASSEMBLED DETAIL CONTENT (PHASE 2 & 3) */}
        {bootPhase !== 'terminal' && (
          <div className={`project-modal-body ${bootPhase === 'ready' ? 'is-ready' : 'is-animating'}`}>
            <div className="project-modal-grid">
              {/* LEFT COLUMN: SPECS & METRICS */}
              <div className="modal-specs-col">
                <div className="modal-title-block block-animate" style={{ '--delay': '0.1s' } as React.CSSProperties}>
                  <span className="modal-index">{project.index} / {project.domain}</span>
                  <h2>{project.title}</h2>
                  <p className="modal-subtitle">{project.subtitle}</p>
                </div>

                <div className="modal-stack-block block-animate" style={{ '--delay': '0.2s' } as React.CSSProperties}>
                  <span className="modal-section-label">TECNOLOGÍAS & ARQUITECTURA</span>
                  <div className="modal-tech-pills">
                    {project.technologies.map((tech) => (
                      <span key={tech.name} className="modal-tech-pill">
                        <span className="tech-dot" style={{ backgroundColor: tech.color }} />
                        {tech.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="modal-desc-block block-animate" style={{ '--delay': '0.3s' } as React.CSSProperties}>
                  <span className="modal-section-label">DESCRIPCIÓN GENERAL</span>
                  <p>{project.longDescription}</p>
                </div>

                <div className="modal-features-block block-animate" style={{ '--delay': '0.4s' } as React.CSSProperties}>
                  <span className="modal-section-label">PUNTOS CLAVE & LOGROS TÉCNICOS</span>
                  <ul>
                    {project.features.map((feat, idx) => (
                      <li key={idx}>
                        <FiCheck className="feature-check" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="modal-actions-block block-animate" style={{ '--delay': '0.5s' } as React.CSSProperties}>
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="button button--primary"
                    >
                      <span>Abrir Demo / Ver Repositorio</span>
                      <FiExternalLink />
                    </a>
                  )}
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="button button--secondary"
                    >
                      <FiGithub />
                      <span>GitHub Code</span>
                    </a>
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN: GALLERY & VISUAL PREVIEWS */}
              <div className="modal-gallery-col block-animate" style={{ '--delay': '0.35s' } as React.CSSProperties}>
                <div className="modal-main-image-wrapper">
                  <img src={activeImage} alt={project.title} />
                </div>

                {project.gallery.length > 1 && (
                  <div className="modal-gallery-thumbs">
                    {project.gallery.map((imgSrc, i) => (
                      <button
                        key={i}
                        className={`thumb-btn ${activeImage === imgSrc ? 'is-active' : ''}`}
                        onClick={() => setActiveImage(imgSrc)}
                      >
                        <img src={imgSrc} alt={`Thumbnail ${i + 1}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
