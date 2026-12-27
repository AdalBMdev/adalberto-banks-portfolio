import { certificationsData } from '../data/certifications'

export function BadgesCarousel() {
  // Duplicate array 3 times for continuous infinite marquee loop
  const marqueeItems = [...certificationsData, ...certificationsData, ...certificationsData]

  return (
    <div className="badges-marquee-wrapper">
      <div className="badges-marquee-fade-left" aria-hidden="true" />
      <div className="badges-marquee-fade-right" aria-hidden="true" />

      <div className="badges-marquee-track">
        {marqueeItems.map((badge, idx) => (
          <a
            key={`${badge.id}-${idx}`}
            href={badge.credentialUrl}
            target="_blank"
            rel="noreferrer"
            className="badge-terminal-card badge-marquee-item"
            style={{ '--badge-glow': badge.badgeColor } as React.CSSProperties}
          >
            {/* Terminal Window Header Bar */}
            <div className="badge-terminal-header">
              <div className="terminal-dots">
                <span className="dot dot--red" />
                <span className="dot dot--yellow" />
                <span className="dot dot--green" />
              </div>
              <span className="terminal-file-title">~/certs/{badge.id}.sh</span>
            </div>

            {/* Terminal Body */}
            <div className="badge-terminal-body">
              <div className="badge-image-wrapper">
                <img src={badge.badgeImage} alt={badge.title} loading="lazy" />
              </div>

              <div className="badge-cmd-line">
                <span className="cmd-prompt">$ </span>
                <span className="cmd-issuer">{badge.issuer}</span>
              </div>

              <h3 className="badge-terminal-title">{badge.title}</h3>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
