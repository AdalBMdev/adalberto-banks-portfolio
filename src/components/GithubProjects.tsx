import { FiArrowUpRight } from 'react-icons/fi'
import type { Project } from '../data/content'

interface GithubProjectsProps {
  projects: Project[]
  openRepoLabel: string
  onSelectProject: (project: Project) => void
  clickPromptLabel?: string
}

export function GithubProjects({
  projects,
  onSelectProject,
}: GithubProjectsProps) {
  return (
    <div className="terminal-projects-container">
      <div className="project-list">
        {projects.map((project) => (
          <div
            className="project-row project-row--interactive"
            onClick={() => onSelectProject(project)}
            key={project.index}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectProject(project)
              }
            }}
            aria-label={`${project.title} — abrir detalle técnico`}
          >
            <div className="project-row__index">
              <span>{project.index}</span>
              <span className="project-row__domain">/ {project.domain}</span>
            </div>

            <div className="project-row__title">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3>{project.title}</h3>
                {project.status === 'Building' && (
                  <span className="project-status-building-pill">
                    <span className="building-dot" aria-hidden="true" /> Building
                  </span>
                )}
              </div>
              <p className="project-row__stack">
                {project.technologies.map((t) => t.name).join(' · ')}
              </p>
            </div>

            <p className="project-row__description">{project.description}</p>

            <div className="project-row__action">
              <FiArrowUpRight className="project-row__arrow" aria-hidden="true" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
