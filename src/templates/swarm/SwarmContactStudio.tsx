import { useMemo } from 'react'
import { FiArrowUpRight } from 'react-icons/fi'
import { sharedUrls, type Locale, type PortfolioCopy } from '../../data/content'

interface SwarmContactStudioProps {
  locale: Locale
  contact: PortfolioCopy['contact']
  downloadCvLabel: string
  cvPath: string
  reducedMotion: boolean
}

interface ContactCellItem {
  id: string
  title: string
  body: string
  href: string
  external?: boolean
  download?: boolean
}

/**
 * Section 07 — Contact Studio ("Built for running agents in production" architectural layout).
 * Driven 100% by the unified `SwarmTaskEngine` inside `FigmaSectionDirector`:
 * - 5 pen-drawn grid hairlines (`top`, `mid`, `bot`, `v1`, `v2`)
 * - 2 pulled red smart guides (`left`, `right`)
 * - `grow: true` split editorial header
 * - Cell (0,0) built atomically -> 5 parallel Option+Drag cursors with red spacing pills
 *   -> 10 parallel I-beam cursors double-clicking, highlighting `#0D99FF47`, and retyping!
 */
export function SwarmContactStudio({
  locale,
  contact,
  downloadCvLabel,
  cvPath,
  reducedMotion,
}: SwarmContactStudioProps) {
  const items: ContactCellItem[] = useMemo(
    () => [
      {
        id: 'email',
        title: contact.emailLabel,
        body: sharedUrls.email,
        href: `mailto:${sharedUrls.email}`,
      },
      {
        id: 'phone',
        title: locale === 'es' ? 'Teléfono / WhatsApp' : 'Phone / WhatsApp',
        body: sharedUrls.phone,
        href: `tel:${sharedUrls.phone}`,
      },
      {
        id: 'github',
        title: contact.githubLabel,
        body: '@AdalBMdev — Repositorios y arquitectura pública.',
        href: sharedUrls.github,
        external: true,
      },
      {
        id: 'linkedin',
        title: contact.linkedinLabel,
        body: 'Adalberto Banks — Conexión profesional directa.',
        href: sharedUrls.linkedin,
        external: true,
      },
      {
        id: 'credly',
        title: contact.credlyLabel,
        body: 'Credly Verified — AWS AI, AWS Cloud, Azure y más.',
        href: sharedUrls.credly,
        external: true,
      },
      {
        id: 'cv',
        title: downloadCvLabel,
        body: locale === 'es' ? 'Documento PDF oficial actualizado.' : 'Official updated PDF resume.',
        href: cvPath,
        download: true,
      },
    ],
    [contact, cvPath, downloadCvLabel, locale]
  )

  return (
    <section
      className="ed-section sw-figma-contact"
      id="contact"
      aria-labelledby="ed-contact-title"
      data-figma-section="contact"
      data-figma-state={reducedMotion ? 'done' : undefined}
    >
      {/* Subtle architectural Figma ruler bar & smart guide framing */}
      <div className="sw-figma-corner" aria-hidden="true" />

      <div className="sw-figma-ruler-top" aria-hidden="true">
        <svg className="sw-ruler-svg" width="100%" height="20" preserveAspectRatio="none">
          {Array.from({ length: 14 }, (_, i) => {
            const x = i * 100
            return (
              <g key={x}>
                <line x1={x} y1="12" x2={x} y2="20" stroke="#4a4a4a" strokeWidth="1" />
                <line x1={x + 50} y1="16" x2={x + 50} y2="20" stroke="#3e3e3e" strokeWidth="1" />
                <text x={x + 4} y="10" className="sw-rtext">
                  {x}
                </text>
              </g>
            )
          })}
        </svg>
        <span className="sw-ruler-hl sw-ruler-hl--1">153</span>
        <span className="sw-ruler-hl sw-ruler-hl--2">540</span>
        <span className="sw-ruler-hl sw-ruler-hl--3">776</span>
      </div>

      <div className="sw-figma-ruler-left" aria-hidden="true">
        <svg className="sw-ruler-svg" width="20" height="100%" preserveAspectRatio="none">
          {Array.from({ length: 8 }, (_, i) => {
            const y = i * 100
            return (
              <g key={y}>
                <line x1="12" y1={y} x2="20" y2={y} stroke="#4a4a4a" strokeWidth="1" />
                <line x1="16" y1={y + 50} x2="20" y2={y + 50} stroke="#3e3e3e" strokeWidth="1" />
                <text
                  x="9"
                  y={y + 14}
                  className="sw-rtext"
                  transform={`rotate(-90 9 ${y + 14})`}
                >
                  {y}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="sw-figma-red-guide sw-figma-red-guide--left" aria-hidden="true" />
      <div className="sw-figma-red-guide sw-figma-red-guide--mid" aria-hidden="true" />

      <div className="ed-shell sw-figma-canvas">
        <div className="sw-figma-topbar">
          <span className="ed-index" data-figma-text>
            07 / {locale === 'es' ? 'CONTACTO' : 'CONTACT'}
          </span>
        </div>

        {/* BAND 1 (`fhead`): Split 2-column header — Left Title (`grow: true`) + Right Lead */}
        <div className="sw-fhead">
          <div className="sw-figma-box sw-fhead__left">
            <h2
              id="ed-contact-title"
              className="sw-figma-headline"
              data-figma-title
            >
              {contact.title}
            </h2>
          </div>

          <div className="sw-figma-box sw-fhead__right">
            <p className="sw-figma-body" data-figma-subtext>
              {contact.body}
            </p>
          </div>
        </div>

        {/* BAND 2 (`fgrid`): Exact 3×2 Pen-Drawn Hairline Architectural Grid */}
        <div className="sw-fgrid">
          <span
            className="sw-fgrid-line sw-fgrid-line--top"
            data-figma-pen-line
            data-figma-pen-axis="h"
            aria-hidden="true"
          />
          <span
            className="sw-fgrid-line sw-fgrid-line--mid"
            data-figma-pen-line
            data-figma-pen-axis="h"
            aria-hidden="true"
          />
          <span
            className="sw-fgrid-line sw-fgrid-line--bot"
            data-figma-pen-line
            data-figma-pen-axis="h"
            aria-hidden="true"
          />
          <span
            className="sw-fgrid-vline sw-fgrid-vline--1"
            data-figma-pen-line
            data-figma-pen-axis="v"
            aria-hidden="true"
          />
          <span
            className="sw-fgrid-vline sw-fgrid-vline--2"
            data-figma-pen-line
            data-figma-pen-axis="v"
            aria-hidden="true"
          />

          {items.map((item) => (
            <a
              key={item.id}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noreferrer' : undefined}
              download={item.download || undefined}
              className="sw-fcell"
              data-figma-dup-item
            >
              <div className="sw-fcell__head">
                <h3 className="sw-fcell__title">{item.title}</h3>
                <FiArrowUpRight className="sw-fcell__arrow" aria-hidden="true" />
              </div>

              <p className="sw-fcell__body">{item.body}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
