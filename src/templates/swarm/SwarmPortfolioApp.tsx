import { useCallback, useEffect, useRef, useState } from 'react'
import {
  FiArrowDown,
  FiArrowUp,
  FiArrowUpRight,
  FiBookOpen,
} from 'react-icons/fi'
import { HighlightsSection } from '../../components/HighlightsSection'
import { LanguageToggle } from '../../components/LanguageToggle'
import { ProjectDetailPage } from '../../components/ProjectDetailPage'
import { certificationsData } from '../../data/certifications'
import { portfolioCopy, sharedUrls, type Locale, type Project } from '../../data/content'
import { technologies, type Technology } from '../../data/technologies'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { AntigravityParticleField } from './AntigravityParticleField'
import { CartoonDeskIntro } from './CartoonDeskIntro'
import { CursorSwarmEngine } from './CursorSwarmEngine'
import { FigmaSectionDirector } from './FigmaSectionDirector'
import { SwarmContactStudio } from './SwarmContactStudio'
import './swarm.css'

const cvPath = '/adalberto-banks-cv.pdf'

const SECTION_META: Record<
  string,
  { labelEs: string; labelEn: string; bubbleEs: string; bubbleEn: string }
> = {
  projects: {
    labelEs: '01 · PROYECTOS',
    labelEn: '01 · PROJECTS',
    bubbleEs: '¡Mi proyecto favorito es Bankash, échale un ojo!',
    bubbleEn: 'Bankash is my favorite project — take a look!',
  },
  experience: {
    labelEs: '02 · EXPERIENCIA',
    labelEn: '02 · EXPERIENCE',
    bubbleEs: 'Hoy automatizo procesos y ETLs en Helados BON.',
    bubbleEn: 'Currently automating processes & ETLs at Helados BON.',
  },
  stack: {
    labelEs: '03 · STACK',
    labelEn: '03 · STACK',
    bubbleEs: '.NET, Python y SQL Server son mi zona de confort.',
    bubbleEn: '.NET, Python & SQL Server are my home turf.',
  },
  certifications: {
    labelEs: '04 · CERTS',
    labelEn: '04 · CERTS',
    bubbleEs: '¡Aquí me certifiqué en Azure, AWS y Ciberseguridad!',
    bubbleEn: 'Certified in Azure, AWS, Cisco & Cybersecurity!',
  },
  highlights: {
    labelEs: '05 · PRENSA',
    labelEn: '05 · PRESS',
    bubbleEs: '¡Hasta salimos en portada de Diario Libre y Listín Diario!',
    bubbleEn: 'We even made the cover of Diario Libre & Listín Diario!',
  },
  education: {
    labelEs: '06 · EDUCACIÓN',
    labelEn: '06 · EDUCATION',
    bubbleEs: 'Egresado del ITLA y ahora estudiando Ingeniería en UNIBE.',
    bubbleEn: 'ITLA grad, now studying Computer Engineering at UNIBE.',
  },
  contact: {
    labelEs: '07 · CONTACTO',
    labelEn: '07 · CONTACT',
    bubbleEs: '¿Tienes un reto backend? ¡Escríbeme!',
    bubbleEn: 'Got a backend challenge? Reach out!',
  },
  footer: {
    labelEs: 'FIN · ¡GRACIAS!',
    labelEn: 'END · THANKS!',
    bubbleEs: '¡Gracias por llegar hasta aquí! Escríbeme arriba y construyamos algo genial.',
    bubbleEn: 'Thanks for scrolling all the way down! Reach out above and let’s build something great.',
  },
}

const getProjectComment = (title: string, locale: Locale): string => {
  const key = title.toLowerCase()
  if (key.includes('bankash')) {
    return locale === 'es'
      ? '¡Mi proyecto favorito es Bankash! Lee tus gastos del correo.'
      : 'Bankash is my favorite! Auto-parses expenses from email.'
  }
  if (key.includes('ozama')) {
    return locale === 'es'
      ? 'Ozama Smart Place: hecho en el Hackathon Nacional con 3D.'
      : 'Ozama Smart Place: built at the National Hackathon with 3D.'
  }
  return locale === 'es'
    ? 'MeStats se conecta por Bluetooth directo a mi balanza Renpho.'
    : 'MeStats connects over Bluetooth straight to my Renpho scale.'
}

const getExperienceComment = (company: string, locale: Locale): string => {
  const key = company.toLowerCase()
  if (key.includes('bon')) {
    return locale === 'es'
      ? 'En Helados BON construyo ETLs y automatizaciones internas.'
      : 'At Helados BON I build ETLs and internal automations.'
  }
  if (key.includes('intec')) {
    return locale === 'es'
      ? 'En INTEC diseñé backend en .NET y reportes SSRS.'
      : 'At INTEC I built .NET backends and complex SSRS reports.'
  }
  if (key.includes('ezzy')) {
    return locale === 'es'
      ? 'Aquí automaticé scraping y pruebas E2E con Python + Selenium.'
      : 'Here I automated scraping & E2E tests with Python + Selenium.'
  }
  return locale === 'es'
    ? 'En Nelmix lancé mis primeros APIs REST en .NET.'
    : 'At Nelmix I shipped my first production .NET REST APIs.'
}

const getCertComment = (id: string, issuer: string, locale: Locale): string => {
  if (id === 'aws-ai-practitioner') {
    return locale === 'es'
      ? '¡Aquí me certifiqué en AWS Certified AI Practitioner!'
      : 'Earned my AWS Certified AI Practitioner right here!'
  }
  if (id === 'aws-cloud-practitioner') {
    return locale === 'es'
      ? '¡Aquí me certifiqué en AWS Certified Cloud Practitioner!'
      : 'Earned my AWS Certified Cloud Practitioner right here!'
  }
  if (id.includes('az-900')) {
    return locale === 'es'
      ? '¡Aquí me certifiqué en Microsoft Azure (AZ-900)!'
      : 'Got Microsoft Azure (AZ-900) certified here!'
  }
  if (id.includes('aws')) {
    return locale === 'es'
      ? '¡Aquí me certifiqué en fundamentos de AWS Cloud!'
      : 'Got AWS Cloud fundamentals certified here!'
  }
  if (id.includes('samsung')) {
    return locale === 'es'
      ? 'Samsung Innovation Campus: pura lógica y Python.'
      : 'Samsung Innovation Campus: pure Python & algorithms.'
  }
  if (id.includes('fortinet')) {
    return locale === 'es'
      ? 'Certificación de Ciberseguridad validada con Fortinet.'
      : 'Cybersecurity certification validated by Fortinet.'
  }
  if (id.includes('pmi') || id.includes('scrum')) {
    return locale === 'es'
      ? 'Metodologías ágiles y gestión de proyectos certificada.'
      : 'Certified agile delivery & project management.'
  }
  return locale === 'es'
    ? `Credencial oficial verificada de ${issuer}.`
    : `Official verified credential from ${issuer}.`
}

const getEduComment = (school: string, locale: Locale): string => {
  const key = school.toLowerCase()
  if (key.includes('unibe')) {
    return locale === 'es'
      ? 'Actualmente cursando Ingeniería en Tecnologías en UNIBE.'
      : 'Currently studying Computer Engineering at UNIBE.'
  }
  if (key.includes('itla')) {
    return locale === 'es'
      ? '¡Orgullosamente Tecnólogo en Software del ITLA!'
      : 'Proudly graduated as Software Technologist from ITLA!'
  }
  return locale === 'es'
    ? 'Base sólida en humanidades e idiomas modernos.'
    : 'Strong foundation in humanities and modern languages.'
}

const STACK_GROUPS: { key: Technology['group']; es: string; en: string }[] = [
  { key: 'backend', es: 'Backend & Lenguajes', en: 'Backend & Languages' },
  { key: 'data', es: 'Datos & Analítica', en: 'Data & Analytics' },
  { key: 'quality', es: 'QA & Automatización', en: 'QA & Automation' },
  { key: 'delivery', es: 'Cloud & DevOps', en: 'Cloud & DevOps' },
  { key: 'frontend', es: 'Frontend & Diseño', en: 'Frontend & Design' },
]

interface SwarmPortfolioAppProps {
  locale: Locale
  onLocaleChange: (locale: Locale) => void
}

export function SwarmPortfolioApp({
  locale,
  onLocaleChange,
}: SwarmPortfolioAppProps) {
  const theme = 'light' as const
  const prefersReducedMotion = usePrefersReducedMotion()
  const [introDone, setIntroDone] = useState<boolean>(() => prefersReducedMotion)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isAtFooter, setIsAtFooter] = useState(false)
  const [activeSectionId, setActiveSectionId] = useState<string>('top')
  const [sectionBubble, setSectionBubble] = useState<string | null>(null)
  const bubbleTimerRef = useRef<number | null>(null)
  const morphProgressRef = useRef<number>(0)

  const showAvatarComment = useCallback((message: string, durationMs = 3400) => {
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current)
    setSectionBubble(message)
    bubbleTimerRef.current = window.setTimeout(() => {
      setSectionBubble(null)
    }, durationMs)
  }, [])

  const copy = portfolioCopy[locale]

  useEffect(() => {
    if (prefersReducedMotion) setIntroDone(true)
  }, [prefersReducedMotion])

  // Deterministic scroll-spy for active section (works reliably on tall mobile sections too!)
  useEffect(() => {
    if (!introDone || selectedProject) return
    const updateScroll = () => {
      const y = window.scrollY
      morphProgressRef.current = Math.max(0, Math.min(1, (y - 60) / 280))
      setIsScrolled(y > 32)

      if (y < 140) {
        setIsAtFooter(false)
        setActiveSectionId('top')
        return
      }

      const footerEl = document.querySelector<HTMLElement>('.swarm-app footer.ed-footer')
      const atBottom =
        (footerEl ? footerEl.getBoundingClientRect().top <= window.innerHeight - 90 : false) ||
        y + window.innerHeight >= document.documentElement.scrollHeight - 72

      setIsAtFooter(atBottom)
      if (atBottom) {
        setActiveSectionId('footer')
        return
      }

      const sections = Array.from(
        document.querySelectorAll<HTMLElement>('.swarm-app main section[id]')
      )
      const triggerLine = window.innerHeight * 0.42
      let current = 'top'
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= triggerLine) {
          current = sec.id
        }
      }
      setActiveSectionId(current)
    }

    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
    }
  }, [introDone, selectedProject])

  // Brief auto-dismissing comic micro-bubble when entering a section (stays persistent at footer!)
  useEffect(() => {
    const meta = SECTION_META[activeSectionId]
    if (!meta || !introDone) {
      setSectionBubble(null)
      return
    }
    if (activeSectionId === 'footer') {
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current)
      setSectionBubble(locale === 'es' ? meta.bubbleEs : meta.bubbleEn)
      return
    }
    showAvatarComment(locale === 'es' ? meta.bubbleEs : meta.bubbleEn, 3200)
  }, [activeSectionId, introDone, locale, showAvatarComment])

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current)
    }
  }, [])

  const activeSectionLabel =
    SECTION_META[activeSectionId]
      ? locale === 'es'
        ? SECTION_META[activeSectionId].labelEs
        : SECTION_META[activeSectionId].labelEn
      : 'HERO'

  const handleBackToProjects = useCallback(() => {
    setSelectedProject(null)
  }, [])

  if (!introDone) {
    return (
      <CartoonDeskIntro
        locale={locale}
        theme={theme}
        onEnterMonitor={() => setIntroDone(true)}
      />
    )
  }

  if (selectedProject) {
    return (
      <div className="swarm-app swarm-app--detail" data-theme={theme}>
        <ProjectDetailPage
          project={selectedProject}
          allProjects={copy.projects.items}
          onBack={handleBackToProjects}
          onSelectProject={setSelectedProject}
        />
      </div>
    )
  }

  return (
    <div className="swarm-app" data-theme={theme} id="top">
      {/* ACT 1: Sculpted organic Antigravity particle halo */}
      <AntigravityParticleField
        theme={theme}
        morphProgressRef={morphProgressRef}
        reducedMotion={prefersReducedMotion}
      />

      {/* ACT 2: Corner Avatar Desk with live section & footer farewell bubble */}
      <CursorSwarmEngine
        theme={theme}
        morphProgressRef={morphProgressRef}
        buildKey={0}
        reducedMotion={prefersReducedMotion}
        activeSectionLabel={activeSectionLabel}
        sectionBubble={sectionBubble}
        isAtFooter={isAtFooter}
      />

      {/* FULL-PORTFOLIO 60FPS FIGMA CHOREOGRAPHY DIRECTOR (Header + Hero individual, 01-06 + Footer on scroll) */}
      <FigmaSectionDirector
        active={introDone && !selectedProject}
        buildKey={0}
        locale={locale}
        reducedMotion={prefersReducedMotion}
      />

      {/* QUIET EDITORIAL HEADER */}
      <header
        className={`ed-header${isScrolled ? ' is-scrolled' : ''}`}
        data-figma-section="header"
      >
        <span className="ed-figma-penline ed-figma-penline--bottom" data-figma-pen-line aria-hidden="true" />
        <div className="ed-shell ed-header__inner">
          <a className="ed-brand" href="#top" aria-label="Adalberto Banks — home" data-figma-title>
            Adalberto Banks
          </a>

          <nav className="ed-nav" aria-label="Primary navigation">
            <a href="#projects" data-figma-dup-item>{copy.nav.projects}</a>
            <a href="#experience" data-figma-dup-item>{copy.nav.experience}</a>
            <a href="#stack" data-figma-dup-item>{copy.nav.stack}</a>
            <a href="#certifications" data-figma-dup-item>{copy.nav.certifications}</a>
            <a href="#contact" data-figma-dup-item>{copy.nav.contact}</a>
          </nav>

          <div className="ed-header__controls">
            <LanguageToggle locale={locale} onChange={onLocaleChange} />

            <a className="ed-cv-link" href={cvPath} download data-figma-rect>
              <span>{copy.common.downloadCv}</span>
              <FiArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main className="ed-main" id="main-content">
        {/* ACT 1 — MONUMENTAL MINIMALIST HERO OVER SCULPTED ANTIGRAVITY FIELD (BUILDS INDIVIDUALLY FIRST) */}
        <section className="ed-hero" aria-labelledby="ed-hero-title" data-figma-section="hero">
          <div className="ed-shell ed-hero__inner">
            <p className="ed-hero__eyebrow" data-figma-subtext>
              {copy.hero.statusValue}
            </p>

            <h1 className="ed-hero__title" id="ed-hero-title" data-figma-title>
              {copy.hero.headline}
            </h1>

            <p className="ed-hero__summary" data-figma-subtext>{copy.hero.summary}</p>

            <div className="ed-hero__actions">
              <a className="ed-cta ed-cta--primary" href="#projects" data-figma-dup-item>
                <span>{copy.common.viewProjects}</span>
                <FiArrowDown aria-hidden="true" />
              </a>
              <a className="ed-cta ed-cta--ghost" href={cvPath} download data-figma-dup-item>
                <span>{copy.common.downloadCv}</span>
                <FiArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>

          <a className="ed-scroll-hint" href="#projects" aria-label="Scroll to projects">
            <span>{locale === 'es' ? 'Scroll' : 'Scroll'}</span>
            <FiArrowDown aria-hidden="true" />
          </a>
        </section>

        {/* ACT 2 — SWISS EDITORIAL SECTIONS BUILT LIVE ON SCROLL (FIGMA OPTION+DRAG) */}

        {/* 01 · SELECTED WORK */}
        <section
          className="ed-section"
          id="projects"
          aria-labelledby="ed-projects-title"
          data-figma-section="projects"
        >
          <span className="ed-figma-penline" data-figma-pen-line aria-hidden="true" />
          <div className="ed-shell">
            <header className="ed-section-header">
              <span className="ed-index" data-figma-text>01</span>
              <div className="ed-section-header__copy">
                <h2 id="ed-projects-title" data-figma-title>{copy.projects.title}</h2>
                <p data-figma-subtext>{copy.projects.intro}</p>
              </div>
            </header>

            <div className="ed-project-list">
              {copy.projects.items.map((project) => (
                <article
                  key={project.index}
                  className="ed-project-row"
                  data-figma-dup-item
                  onMouseEnter={() => showAvatarComment(getProjectComment(project.title, locale))}
                  onFocus={() => showAvatarComment(getProjectComment(project.title, locale))}
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedProject(project)
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${project.title} — ${copy.common.inspectProject}`}
                >
                  <div className="ed-project-row__meta">
                    <span className="ed-mono-label">
                      {project.index} / {project.domain}
                    </span>
                    <h3 className="ed-project-row__title">{project.title}</h3>
                    <p className="ed-project-row__subtitle">{project.subtitle}</p>
                    <p className="ed-project-row__desc">{project.description}</p>
                    <p className="ed-project-row__stack">
                      {project.technologies.map((t) => t.name).join(' · ')}
                    </p>
                    <span className="ed-project-row__link">
                      {copy.common.inspectProject} <FiArrowUpRight aria-hidden="true" />
                    </span>
                  </div>

                  <div className="ed-project-row__visual">
                    <img
                      src={project.image}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                      className={project.layout === 'mobile' ? 'is-mobile' : ''}
                    />
                  </div>
                </article>
              ))}
            </div>

            <div className="ed-section-footer">
              <a
                className="ed-text-link"
                href={sharedUrls.github}
                target="_blank"
                rel="noreferrer"
                data-figma-text
              >
                {copy.common.viewAllRepositories} <FiArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* 02 · EXPERIENCE LEDGER */}
        <section
          className="ed-section"
          id="experience"
          aria-labelledby="ed-experience-title"
          data-figma-section="experience"
        >
          <span className="ed-figma-penline" data-figma-pen-line aria-hidden="true" />
          <div className="ed-shell">
            <header className="ed-section-header">
              <span className="ed-index" data-figma-text>02</span>
              <div className="ed-section-header__copy">
                <h2 id="ed-experience-title" data-figma-title>{copy.experience.title}</h2>
                <p data-figma-subtext>{copy.experience.intro}</p>
              </div>
            </header>

            <ol className="ed-ledger">
              {copy.experience.items.map((item) => (
                <li
                  key={`${item.period}-${item.company}`}
                  className="ed-ledger__row"
                  data-figma-dup-item
                  onMouseEnter={() => showAvatarComment(getExperienceComment(item.company, locale))}
                >
                  <div className="ed-ledger__left">
                    <span className="ed-mono-label">{item.period}</span>
                    <span className="ed-ledger__company">{item.company}</span>
                  </div>
                  <div className="ed-ledger__right">
                    <h3>{item.role}</h3>
                    <p className="ed-ledger__summary">{item.summary}</p>
                    <ul className="ed-ledger__bullets">
                      {item.achievements.map((ach, idx) => (
                        <li key={idx}>{ach}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 03 · TECHNICAL STACK DIRECTORY */}
        <section
          className="ed-section"
          id="stack"
          aria-labelledby="ed-stack-title"
          data-figma-section="stack"
        >
          <span className="ed-figma-penline" data-figma-pen-line aria-hidden="true" />
          <div className="ed-shell">
            <header className="ed-section-header">
              <span className="ed-index" data-figma-text>03</span>
              <div className="ed-section-header__copy">
                <h2 id="ed-stack-title" data-figma-title>{copy.capabilities.title}</h2>
                <p data-figma-subtext>{copy.capabilities.intro}</p>
              </div>
            </header>

            <div className="ed-stack-directory">
              {STACK_GROUPS.map((group) => {
                const items = technologies.filter((t) => t.group === group.key)
                return (
                  <div key={group.key} className="ed-stack-row" data-figma-dup-item>
                    <span className="ed-mono-label">
                      {locale === 'es' ? group.es : group.en}
                    </span>
                    <ul className="ed-stack-items" aria-label={group.en}>
                      {items.map(({ name, icon: Icon }) => (
                        <li key={name}>
                          <Icon aria-hidden="true" focusable="false" />
                          <span>{name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
              <div className="ed-stack-row" data-figma-dup-item>
                <span className="ed-mono-label">{copy.capabilities.supportingLabel}</span>
                <p className="ed-stack-supporting">{copy.capabilities.supporting}</p>
              </div>
            </div>
          </div>
        </section>

        {/* 04 · CERTIFICATIONS */}
        <section
          className="ed-section"
          id="certifications"
          aria-labelledby="ed-certifications-title"
          data-figma-section="certifications"
        >
          <span className="ed-figma-penline" data-figma-pen-line aria-hidden="true" />
          <div className="ed-shell">
            <header className="ed-section-header">
              <span className="ed-index" data-figma-text>04</span>
              <div className="ed-section-header__copy">
                <h2 id="ed-certifications-title" data-figma-title>{copy.certifications.title}</h2>
                <p data-figma-subtext>{copy.certifications.intro}</p>
              </div>
            </header>

            <div className="ed-certs-grid">
              {certificationsData.slice(0, 8).map((badge) => (
                <a
                  key={badge.id}
                  href={badge.credentialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ed-cert-cell"
                  data-figma-dup-item
                  onMouseEnter={() =>
                    showAvatarComment(getCertComment(badge.id, badge.issuer, locale))
                  }
                >
                  <img src={badge.badgeImage} alt={badge.title} loading="lazy" />
                  <div>
                    <span className="ed-mono-label">
                      {badge.issuer} · {badge.date}
                    </span>
                    <h3>{badge.title}</h3>
                  </div>
                </a>
              ))}
            </div>

            <div className="ed-section-footer">
              <a
                className="ed-text-link"
                href={sharedUrls.credly}
                target="_blank"
                rel="noreferrer"
                data-figma-text
              >
                {copy.certifications.viewAllCredly} ({certificationsData.length}){' '}
                <FiArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* 05 · PRESS & HIGHLIGHTS */}
        <section
          className="ed-section"
          id="highlights"
          aria-labelledby="ed-highlights-title"
          data-figma-section="highlights"
        >
          <span className="ed-figma-penline" data-figma-pen-line aria-hidden="true" />
          <div className="ed-shell">
            <header className="ed-section-header">
              <span className="ed-index" data-figma-text>05</span>
              <div className="ed-section-header__copy">
                <h2 id="ed-highlights-title" data-figma-title>{copy.highlights.title}</h2>
                <p data-figma-subtext>{copy.highlights.intro}</p>
              </div>
            </header>

            <div className="ed-highlights-wrap">
              <HighlightsSection items={copy.highlights.items} figmaDupItems />
            </div>
          </div>
        </section>

        {/* 06 · EDUCATION */}
        <section
          className="ed-section"
          id="education"
          aria-labelledby="ed-education-title"
          data-figma-section="education"
        >
          <span className="ed-figma-penline" data-figma-pen-line aria-hidden="true" />
          <div className="ed-shell">
            <header className="ed-section-header">
              <span className="ed-index" data-figma-text>06</span>
              <div className="ed-section-header__copy">
                <h2 id="ed-education-title" data-figma-title>{copy.education.title}</h2>
              </div>
            </header>

            <div className="ed-edu-list">
              {copy.education.items.map((edu, idx) => (
                <article
                  key={idx}
                  className="ed-edu-row"
                  data-figma-dup-item
                  onMouseEnter={() => showAvatarComment(getEduComment(edu.school, locale))}
                >
                  <span className="ed-mono-label">{edu.period}</span>
                  <div className="ed-edu-row__main">
                    <div className="ed-edu-row__brand">
                      {edu.logo ? (
                        <img src={edu.logo} alt={edu.school} loading="lazy" />
                      ) : (
                        <FiBookOpen aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <h3>{edu.degree}</h3>
                      <p>{edu.school}</p>
                    </div>
                  </div>
                  <span className="ed-mono-label ed-edu-status">
                    {edu.status || 'Graduado'}
                  </span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 07 · CONTACT — FIGMA SWARM STUDIO (Rulers, Live Typing & 60fps Option+Drag Duplication) */}
        <SwarmContactStudio
          locale={locale}
          contact={copy.contact}
          downloadCvLabel={copy.common.downloadCv}
          cvPath={cvPath}
          reducedMotion={prefersReducedMotion}
        />
      </main>

      <footer className="ed-footer" data-figma-section="footer">
        <span className="ed-figma-penline" data-figma-pen-line aria-hidden="true" />
        <div className="ed-shell ed-footer__inner">
          <div className="ed-footer__right">
            <span data-figma-text>{copy.footer.status}</span>
            <a href="#top" className="ed-back-top" data-figma-text>
              {copy.footer.backToTop} <FiArrowUp aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
