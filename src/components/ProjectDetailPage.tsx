import { useCallback, useEffect, useRef, useState } from 'react'
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiExternalLink,
  FiGithub,
  FiTerminal,
} from 'react-icons/fi'
import type { Project } from '../data/content'
import { SectionEyebrowTypewriter } from './SectionEyebrowTypewriter'

interface ProjectDetailPageProps {
  project: Project
  allProjects: Project[]
  onBack: () => void
  onSelectProject: (project: Project) => void
}

export function ProjectDetailPage({
  project,
  allProjects,
  onBack,
  onSelectProject,
}: ProjectDetailPageProps) {
  const [activeImage, setActiveImage] = useState<string>(project.image)
  const pausedUntil = useRef<number>(0)

  useEffect(() => {
    setActiveImage(project.image)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [project])

  const activeImgIndex = project.gallery.indexOf(activeImage)

  const pauseAutoSlide = useCallback(() => {
    pausedUntil.current = Date.now() + 4000
  }, [])

  const handlePrevImage = useCallback(() => {
    if (project.gallery.length <= 1) return
    pauseAutoSlide()
    const newIndex = (activeImgIndex - 1 + project.gallery.length) % project.gallery.length
    setActiveImage(project.gallery[newIndex])
  }, [activeImgIndex, project.gallery, pauseAutoSlide])

  const handleNextImage = useCallback(() => {
    if (project.gallery.length <= 1) return
    pauseAutoSlide()
    const newIndex = (activeImgIndex + 1) % project.gallery.length
    setActiveImage(project.gallery[newIndex])
  }, [activeImgIndex, project.gallery, pauseAutoSlide])

  // Auto-slide every 1.5s
  useEffect(() => {
    if (project.gallery.length <= 1) return
    const interval = setInterval(() => {
      if (Date.now() < pausedUntil.current) return
      setActiveImage((prev) => {
        const idx = project.gallery.indexOf(prev)
        const next = (idx + 1) % project.gallery.length
        return project.gallery[next]
      })
    }, 3000)
    return () => clearInterval(interval)
  }, [project.gallery])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        handlePrevImage()
      } else if (e.key === 'ArrowRight') {
        handleNextImage()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handlePrevImage, handleNextImage])

  const currentIndex = allProjects.findIndex((p) => p.index === project.index)
  const prevProject = currentIndex > 0 ? allProjects[currentIndex - 1] : null
  const nextProject =
    currentIndex < allProjects.length - 1 ? allProjects[currentIndex + 1] : null

  return (
    <div className="project-detail-page">
      {/* TOP STICKY BAR */}
      <nav className="detail-page-nav page-shell">
        <button onClick={onBack} className="detail-back-btn">
          <FiArrowLeft aria-hidden="true" />
          <span>Volver a proyectos</span>
        </button>

        <div className="detail-breadcrumb">
          <FiTerminal aria-hidden="true" />
          <span>~/adalberto_banks/projects/{project.domain}</span>
        </div>

        <div className="detail-nav-actions">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="button button--primary"
            >
              <span>Ver Sitio Web / App</span>
              <FiExternalLink aria-hidden="true" />
            </a>
          )}
          {project.figmaAdminUrl && (
            <a
              href={project.figmaAdminUrl}
              target="_blank"
              rel="noreferrer"
              className="button button--secondary"
            >
              <span>Figma App Administrativa</span>
              <FiExternalLink aria-hidden="true" />
            </a>
          )}
          {project.figmaMobileUrl && (
            <a
              href={project.figmaMobileUrl}
              target="_blank"
              rel="noreferrer"
              className="button button--secondary"
            >
              <span>Figma App Móvil</span>
              <FiExternalLink aria-hidden="true" />
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="button button--secondary"
            >
              <FiGithub aria-hidden="true" />
              <span>GitHub</span>
            </a>
          )}
        </div>
      </nav>

      {/* HERO BANNER OF THE PROJECT */}
      <header className="detail-hero-section page-shell">
        <div className="detail-hero-content">
          <SectionEyebrowTypewriter
            text={`PROYECTO ${project.index} / ${project.domain}`}
            sectionId={`project-${project.index}`}
            activeSectionId={`project-${project.index}`}
            className="detail-index-badge"
          />
          <h1 className="detail-hero-title">{project.title}</h1>
          <p className="detail-hero-subtitle">{project.subtitle}</p>

          <div className="detail-tech-stack-row">
            {project.technologies.map((tech) => (
              <span key={tech.name} className="detail-tech-chip">
                <span
                  className="tech-dot"
                  style={{ backgroundColor: tech.color }}
                  aria-hidden="true"
                />
                {tech.name}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* MAIN GALLERY AND BREAKDOWN GRID */}
      <main className="detail-main-content page-shell">
        <div className="detail-grid">
          {/* GALLERY SECTION */}
          <div className={`detail-gallery-container${project.layout === 'mobile' ? ' is-mobile-layout' : ''}`}>
            <div className={`detail-main-image-frame${project.layout === 'mobile' ? ' mobile-device-frame' : ''}`}>
              {project.gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    className="gallery-arrow-btn gallery-arrow-btn--left"
                    onClick={handlePrevImage}
                    aria-label="Imagen anterior"
                  >
                    <FiChevronLeft aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="gallery-arrow-btn gallery-arrow-btn--right"
                    onClick={handleNextImage}
                    aria-label="Imagen siguiente"
                  >
                    <FiChevronRight aria-hidden="true" />
                  </button>
                  <div className="gallery-counter-badge">
                    {activeImgIndex >= 0 ? activeImgIndex + 1 : 1} / {project.gallery.length}
                  </div>
                </>
              )}
              <img src={activeImage} alt={project.title} />
            </div>

            {project.gallery.length > 1 && (
              <div className="detail-thumbs-slider">
                {project.gallery.map((imgSrc, idx) => (
                  <button
                    key={idx}
                    className={`detail-thumb-btn${project.layout === 'mobile' ? ' mobile-thumb' : ''} ${activeImage === imgSrc ? 'is-active' : ''}`}
                    onClick={() => { pauseAutoSlide(); setActiveImage(imgSrc) }}
                  >
                    <img src={imgSrc} alt={`Visualización ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}

            <section className="detail-block" style={{ marginTop: '32px' }}>
              <h2 className="detail-block-title">Resumen & Alcance del Proyecto</h2>
              <p className="detail-paragraph" style={{ whiteSpace: 'pre-line' }}>{project.longDescription}</p>
            </section>
          </div>

          {/* SPECIFICATIONS & ARCHITECTURE BREAKDOWN */}
          <div className="detail-breakdown-container">
            <section className="detail-block">
              <h2 className="detail-block-title">Hitos Técnicos & Funcionalidades</h2>
              <ul className="detail-features-list">
                {project.features.map((feat, idx) => (
                  <li key={idx}>
                    <FiCheck className="check-icon" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="detail-block detail-actions-card">
              <h3>¿Quieres explorar la solución o prototipos?</h3>
              <p>Accede directamente a la aplicación web, landing page oficial o prototipos interactivos.</p>
              <div className="detail-card-btns" style={{ flexWrap: 'wrap', gap: '12px' }}>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="button button--primary"
                  >
                    <span>{project.layout === 'mobile' ? 'Ver Landing Page / Sitio Web' : 'Ver Web App (Vercel)'}</span>
                    <FiExternalLink aria-hidden="true" />
                  </a>
                )}
                {project.figmaAdminUrl && (
                  <a
                    href={project.figmaAdminUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="button button--secondary"
                  >
                    <span>Figma Administrativo</span>
                    <FiExternalLink aria-hidden="true" />
                  </a>
                )}
                {project.figmaMobileUrl && (
                  <a
                    href={project.figmaMobileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="button button--secondary"
                  >
                    <span>Figma Mobile Usuario</span>
                    <FiExternalLink aria-hidden="true" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="button button--secondary"
                  >
                    <FiGithub aria-hidden="true" />
                    <span>Ver Repositorio Oficial</span>
                  </a>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* BOTTOM PAGINATION TO NEXT / PREV PROJECT */}
        <footer className="detail-pagination">
          {prevProject ? (
            <button
              onClick={() => onSelectProject(prevProject)}
              className="pagination-btn prev-btn"
            >
              <FiArrowLeft aria-hidden="true" />
              <div>
                <small>PROYECTO ANTERIOR</small>
                <span>{prevProject.title}</span>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextProject ? (
            <button
              onClick={() => onSelectProject(nextProject)}
              className="pagination-btn next-btn"
            >
              <div>
                <small>SIGUIENTE PROYECTO</small>
                <span>{nextProject.title}</span>
              </div>
              <FiArrowRight aria-hidden="true" />
            </button>
          ) : (
            <div />
          )}
        </footer>
      </main>
    </div>
  )
}
