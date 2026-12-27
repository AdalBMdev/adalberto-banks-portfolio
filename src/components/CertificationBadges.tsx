import { FiCheckCircle, FiExternalLink } from 'react-icons/fi'
import { certificationsData } from '../data/certifications'

interface CertificationBadgesProps {
  viewBadgeLabel: string
  verifiedLabel: string
}

export function CertificationBadges({ viewBadgeLabel, verifiedLabel }: CertificationBadgesProps) {
  return (
    <div className="cert-badges-grid">
      {certificationsData.map((cert) => (
        <a
          key={cert.id}
          href={cert.credentialUrl}
          target="_blank"
          rel="noreferrer"
          className="cert-badge-card"
          style={{ '--badge-accent': cert.badgeColor } as React.CSSProperties}
        >
          <div className="cert-badge-card__header">
            <div className="cert-badge-icon-wrapper">
              <img src={cert.badgeImage} alt={cert.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div className="cert-badge-verified">
              <FiCheckCircle className="verified-icon" />
              <span>{verifiedLabel}</span>
            </div>
          </div>

          <div className="cert-badge-card__body">
            <span className="cert-issuer">{cert.issuer}</span>
            <h3 className="cert-title">{cert.title}</h3>
            <p className="cert-date">{cert.date}</p>

            <div className="cert-skills">
              {cert.skills.map((skill) => (
                <span key={skill} className="cert-skill-pill">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="cert-badge-card__footer">
            <span>{viewBadgeLabel}</span>
            <FiExternalLink />
          </div>
        </a>
      ))}
    </div>
  )
}
