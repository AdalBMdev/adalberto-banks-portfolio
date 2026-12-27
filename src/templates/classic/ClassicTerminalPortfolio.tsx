import { useCallback, useEffect, useState } from 'react'
import {
  FiArrowDownRight,
  FiArrowUp,
  FiArrowUpRight,
  FiAward,
  FiBookOpen,
  FiDownload,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiPhone,
} from 'react-icons/fi'
import { BadgesCarousel } from '../../components/BadgesCarousel'
import { BootScreen } from '../../components/BootScreen'
import { GithubProjects } from '../../components/GithubProjects'
import { HeroTypewriter } from '../../components/HeroTypewriter'
import { HighlightsSection } from '../../components/HighlightsSection'
import { LanguageToggle } from '../../components/LanguageToggle'
import { ProjectDetailPage } from '../../components/ProjectDetailPage'
import { SectionEyebrowTypewriter } from '../../components/SectionEyebrowTypewriter'
import { TechnologyGrid } from '../../components/TechnologyGrid'
import { portfolioCopy, sharedUrls, type Locale, type Project } from '../../data/content'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

const cvPath = '/adalberto-banks-cv.pdf'

interface ClassicTerminalPortfolioProps {
  locale: Locale
  onLocaleChange: (locale: Locale) => void
}

/**
 * Archived original terminal-aesthetic portfolio template preserved intact.
 */
export function ClassicTerminalPortfolio({
  locale,
  onLocaleChange,
}: ClassicTerminalPortfolioProps) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const [bootReady, setBootReady] = useState(false)
  const [bootExited, setBootExited] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isHeroFinished, setIsHeroFinished] = useState(false)
  const [activeSectionId, setActiveSectionId] = useState<string>('')

  const isReady = prefersReducedMotion || bootReady
  const showBootScreen = !prefersReducedMotion && !bootExited
  const copy = portfolioCopy[locale]

  useEffect(() => {
    const sections = document.querySelectorAll('section[id]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id)
          }
        })
      },
      { threshold: 0.2, rootMargin: '-10% 0px -30% 0px' }
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [])

  const handleBootReady = useCallback(() => setBootReady(true), [])
  const handleBootExit = useCallback(() => setBootExited(true), [])
  const handleBackToProjects = useCallback(() => setSelectedProject(null), [])
  const handleHeroFinished = useCallback(() => setIsHeroFinished(true), [])

  if (selectedProject) {
    return (
      <ProjectDetailPage
        project={selectedProject}
        allProjects={copy.projects.items}
        onBack={handleBackToProjects}
        onSelectProject={setSelectedProject}
      />
    )
  }

  return (
    <>
      {showBootScreen ? (
        <BootScreen onReady={handleBootReady} onExitComplete={handleBootExit} />
      ) : null}

      <div
        className={`site${isReady ? ' is-ready' : ''}`}
        aria-hidden={!isReady}
        inert={isReady ? undefined : true}
      >
        <a className="skip-link" href="#main-content">
          {copy.common.skipToContent}
        </a>

        <header className="site-header">
          <div className="page-shell site-header__inner">
            <a className="brand-mark" href="#top" aria-label="Adalberto Banks — home">
              <span aria-hidden="true">~/</span>adalberto_banks
            </a>

            <nav className="site-header__nav" aria-label="Primary navigation">
              <a href="#certifications">{copy.nav.certifications}</a>
              <a href="#projects">{copy.nav.projects}</a>
              <a href="#experience">{copy.nav.experience}</a>
              <a href="#stack">{copy.nav.stack}</a>
              <a href="#highlights">Logros</a>
              <a href="#education">{copy.nav.education}</a>
              <a href="#contact">{copy.nav.contact}</a>
            </nav>

            <div className="site-header__actions">
              <a className="header-cv-link" href={cvPath} download>
                <FiDownload aria-hidden="true" />
                <span>{copy.common.downloadCv}</span>
              </a>
              <LanguageToggle locale={locale} onChange={onLocaleChange} />
            </div>
          </div>
        </header>

        <main id="main-content">
          <section className="hero page-shell" id="top" aria-labelledby="hero-title">
            <div className="hero__main hero__main--spacious">
              <HeroTypewriter
                active={isReady}
                introText={copy.hero.intro}
                headlineText={copy.hero.headline}
                roleText={copy.hero.role}
                summaryText={copy.hero.summary}
                onFinished={handleHeroFinished}
              />

              <div className="hero__actions">
                <a className="button button--primary" href="#projects">
                  {copy.common.viewProjects}
                  <FiArrowDownRight aria-hidden="true" />
                </a>
                <a className="button button--secondary" href="#certifications">
                  <FiAward aria-hidden="true" />
                  <span>{copy.nav.certifications}</span>
                </a>
                <a className="button button--secondary" href={cvPath} download>
                  {copy.common.downloadCv}
                  <FiDownload aria-hidden="true" />
                </a>
              </div>

              <aside
                className={`hero-vertical-line-status ${
                  isHeroFinished || prefersReducedMotion ? 'is-revealed' : ''
                }`}
                aria-label={copy.hero.statusLabel}
              >
                <span className="hero-status-kicker">{copy.hero.statusLabel}</span>
                <strong className="hero-status-title">{copy.hero.statusValue}</strong>
                <span className="hero-status-ping">
                  <span className="ping-dot" aria-hidden="true" /> online
                </span>
              </aside>
            </div>
          </section>

          <section
            className="section section--certifications"
            id="certifications"
            aria-labelledby="certifications-title"
          >
            <div className="page-shell">
              <div className="section-heading">
                <SectionEyebrowTypewriter
                  text={copy.certifications.eyebrow}
                  sectionId="certifications"
                  activeSectionId={activeSectionId}
                />
                <div>
                  <h2 id="certifications-title">{copy.certifications.title}</h2>
                  <p>{copy.certifications.intro}</p>
                </div>
              </div>

              <BadgesCarousel />

              <div style={{ marginTop: '2.5rem' }}>
                <a
                  className="text-link section-link"
                  href={sharedUrls.credly}
                  target="_blank"
                  rel="noreferrer"
                >
                  {copy.certifications.viewAllCredly}
                  <FiArrowUpRight aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          <section
            className="section section--projects"
            id="projects"
            aria-labelledby="projects-title"
          >
            <div className="page-shell">
              <div className="section-heading">
                <SectionEyebrowTypewriter
                  text={copy.projects.eyebrow}
                  sectionId="projects"
                  activeSectionId={activeSectionId}
                />
                <div>
                  <h2 id="projects-title">{copy.projects.title}</h2>
                  <p>{copy.projects.intro}</p>
                </div>
              </div>

              <GithubProjects
                projects={copy.projects.items}
                openRepoLabel={copy.common.openRepository}
                onSelectProject={setSelectedProject}
                clickPromptLabel={copy.projects.clickPrompt}
              />

              <a
                className="text-link section-link"
                href={sharedUrls.github}
                target="_blank"
                rel="noreferrer"
                style={{ marginTop: '2.5rem' }}
              >
                {copy.common.viewAllRepositories}
                <FiArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </section>

          <section className="section" id="experience" aria-labelledby="experience-title">
            <div className="page-shell split-section">
              <div className="split-section__intro">
                <SectionEyebrowTypewriter
                  text={copy.experience.eyebrow}
                  sectionId="experience"
                  activeSectionId={activeSectionId}
                />
                <h2 id="experience-title">{copy.experience.title}</h2>
                <p>{copy.experience.intro}</p>
              </div>

              <ol className="experience-log">
                {copy.experience.items.map((item) => (
                  <li className="experience-log__item" key={`${item.period}-${item.company}`}>
                    <div className="experience-log__meta">
                      <span>{item.period}</span>
                      <span className="experience-log__node" aria-hidden="true" />
                    </div>
                    <div>
                      <h3>{item.role}</h3>
                      <div className="experience-log__company-row">
                        <p className="experience-log__company">{item.company}</p>
                        <span
                          className={`systemctl-status ${
                            item.active ? 'systemctl-status--active' : 'systemctl-status--inactive'
                          }`}
                        >
                          <span className="systemctl-dot" aria-hidden="true" />
                          {item.active ? 'active (running)' : 'inactive (dead)'}
                        </span>
                      </div>
                      <p className="experience-log__summary">{item.summary}</p>
                      <ul className="experience-log__achievements">
                        {item.achievements.map((ach, aIdx) => (
                          <li key={aIdx}>{ach}</li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="section section--stack" id="stack" aria-labelledby="stack-title">
            <div className="page-shell">
              <div className="section-heading">
                <SectionEyebrowTypewriter
                  text={copy.capabilities.eyebrow}
                  sectionId="stack"
                  activeSectionId={activeSectionId}
                />
                <div>
                  <h2 id="stack-title">{copy.capabilities.title}</h2>
                  <p>{copy.capabilities.intro}</p>
                </div>
              </div>

              <TechnologyGrid />

              <div className="supporting-skills">
                <span>{copy.capabilities.supportingLabel}</span>
                <p>{copy.capabilities.supporting}</p>
              </div>
            </div>
          </section>

          <section
            className="section section--highlights"
            id="highlights"
            aria-labelledby="highlights-title"
          >
            <div className="page-shell">
              <div className="section-heading">
                <SectionEyebrowTypewriter
                  text={copy.highlights.eyebrow}
                  sectionId="highlights"
                  activeSectionId={activeSectionId}
                />
                <div>
                  <h2 id="highlights-title">{copy.highlights.title}</h2>
                  <p>{copy.highlights.intro}</p>
                </div>
              </div>

              <HighlightsSection items={copy.highlights.items} />
            </div>
          </section>

          <section
            className="section section--education"
            id="education"
            aria-labelledby="education-title"
          >
            <div className="page-shell">
              <div className="section-heading">
                <SectionEyebrowTypewriter
                  text={copy.education.eyebrow}
                  sectionId="education"
                  activeSectionId={activeSectionId}
                />
                <div>
                  <h2 id="education-title">{copy.education.title}</h2>
                  <p>Trayectoria técnica universitaria e instituciones de vanguardia.</p>
                </div>
              </div>

              <div className="education-prominent-grid">
                {copy.education.items.map((edu, idx) => (
                  <div className="education-prominent-card" key={idx}>
                    <div className="education-card-header">
                      <div className="edu-icon-badge">
                        {edu.logo ? (
                          <img src={edu.logo} alt={edu.school} loading="lazy" />
                        ) : (
                          <FiBookOpen aria-hidden="true" />
                        )}
                      </div>
                      <span className="edu-status-pill">
                        {edu.status || (idx === 0 ? 'En Curso' : 'Graduado')}
                      </span>
                    </div>

                    <div className="education-card-body-content">
                      <span className="edu-period-badge">{edu.period}</span>
                      <h3 className="edu-degree-title">{edu.degree}</h3>
                      <p className="edu-institution-name">{edu.school}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="contact-section" id="contact" aria-labelledby="contact-title">
            <div className="page-shell contact-section__inner">
              <SectionEyebrowTypewriter
                text={copy.contact.eyebrow}
                sectionId="contact"
                activeSectionId={activeSectionId}
              />
              <h2 id="contact-title">{copy.contact.title}</h2>
              <p className="contact-section__copy">{copy.contact.body}</p>
              <div className="contact-section__actions">
                <a className="contact-link" href={`mailto:${sharedUrls.email}`}>
                  <FiMail aria-hidden="true" />
                  <span>{copy.contact.emailLabel}</span>
                  <small>{sharedUrls.email}</small>
                </a>
                <a className="contact-link" href={`tel:${sharedUrls.phone}`}>
                  <FiPhone aria-hidden="true" />
                  <span>Teléfono / WhatsApp</span>
                  <small>{sharedUrls.phone}</small>
                </a>
                <a
                  className="contact-link"
                  href={sharedUrls.github}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FiGithub aria-hidden="true" />
                  <span>{copy.contact.githubLabel}</span>
                  <small>@AdalBMdev</small>
                </a>
                <a
                  className="contact-link"
                  href={sharedUrls.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FiLinkedin aria-hidden="true" />
                  <span>{copy.contact.linkedinLabel}</span>
                  <small>Adalberto Banks</small>
                </a>
                <a
                  className="contact-link"
                  href={sharedUrls.credly}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FiAward aria-hidden="true" />
                  <span>{copy.contact.credlyLabel}</span>
                  <small>Credly Profile</small>
                </a>
                <a className="contact-link" href={cvPath} download>
                  <FiDownload aria-hidden="true" />
                  <span>{copy.common.downloadCv}</span>
                  <small>Documento PDF Oficial</small>
                </a>
              </div>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="page-shell site-footer__inner">
            <p>
              <span aria-hidden="true">✓</span> {copy.footer.status}
            </p>
            <p>{copy.footer.builtWith}</p>
            <a href="#top">
              {copy.footer.backToTop}
              <FiArrowUp aria-hidden="true" />
            </a>
          </div>
        </footer>
      </div>
    </>
  )
}
