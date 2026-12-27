import { useState } from 'react'
import { FiExternalLink, FiVideo, FiImage } from 'react-icons/fi'
import type { HighlightItem } from '../data/content'

interface HighlightsSectionProps {
  items: HighlightItem[]
  pieceByPiece?: boolean
  figmaDupItems?: boolean
}

export function HighlightsSection({
  items,
  pieceByPiece = false,
  figmaDupItems = false,
}: HighlightsSectionProps) {
  return (
    <div className="highlights-grid">
      {items.map((item, idx) => (
        <HighlightCard
          key={idx}
          item={item}
          pieceByPiece={pieceByPiece}
          figmaDupItems={figmaDupItems}
        />
      ))}
    </div>
  )
}

function HighlightCard({
  item,
  pieceByPiece,
  figmaDupItems,
}: {
  item: HighlightItem
  pieceByPiece: boolean
  figmaDupItems: boolean
}) {
  const [activeTab, setActiveTab] = useState<'image' | 'video'>(item.image ? 'image' : 'video')
  const pieceAttr = pieceByPiece ? { 'data-swarm-piece': '' } : {}
  const dupAttr = figmaDupItems ? { 'data-figma-dup-item': '' } : {}

  return (
    <article className="highlight-media-card" {...dupAttr}>
      {/* Media Switcher Header (Tabs if both Image & Video exist) */}
      <div className="highlight-media-wrapper" {...pieceAttr}>
        {item.image && item.video && (
          <div className="highlight-media-tabs">
            <button
              type="button"
              className={`media-tab-btn ${activeTab === 'image' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('image')}
            >
              <FiImage aria-hidden="true" />
              <span>Foto Diario Libre</span>
            </button>
            <button
              type="button"
              className={`media-tab-btn ${activeTab === 'video' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('video')}
            >
              <FiVideo aria-hidden="true" />
              <span>Video Demo</span>
            </button>
          </div>
        )}

        {activeTab === 'video' && item.video ? (
          <div className="highlight-video-container">
            <video
              controls
              preload="none"
              poster={item.videoPoster}
              className="highlight-video-player"
            >
              <source src={`${item.video}#t=0.1`} type="video/mp4" />
              Tu navegador no soporta la reproducción de video.
            </video>
            {(!item.image || !item.video) && (
              <div className="highlight-media-badge">
                <FiVideo aria-hidden="true" />
                <span>Video Demo</span>
              </div>
            )}
          </div>
        ) : item.image ? (
          <div className="highlight-image-container">
            <img src={item.image} alt={item.title} decoding="async" />
            {(!item.image || !item.video) && (
              <div className="highlight-media-badge">
                <FiImage aria-hidden="true" />
                <span>Prensa Oficial</span>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Card Body & Links */}
      <div className="highlight-card-body">
        <h3 className="highlight-card-title" {...pieceAttr}>{item.title}</h3>
        <p className="highlight-card-description" {...pieceAttr}>{item.description}</p>

        <div className="highlight-card-links">
          {item.links.map((link, lIdx) => (
            <a
              key={lIdx}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="highlight-press-link"
              {...pieceAttr}
            >
              <span>{link.label}</span>
              <FiExternalLink aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </article>
  )
}
