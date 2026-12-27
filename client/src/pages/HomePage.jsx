import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TECH_FILTERS, SAMPLE_ORGS } from '../data/sampleOrgs'

function HomePage() {
  const [selectedTech, setSelectedTech] = useState('All')

  const filteredOrgs =
    selectedTech === 'All'
      ? SAMPLE_ORGS
      : SAMPLE_ORGS.filter((org) => org.tech.includes(selectedTech))

  return (
    <main className="container">
      <header className="header">
        <h1>ContriRadar</h1>
        <p className="subtitle">
          Pick your tech stack, open an organization, and inspect its projects
          and live activity year-wise before you start contributing.
        </p>
        <span className="note">
          Preview data — live GitHub API stats coming in Phase 2!
        </span>
      </header>

      <section className="filters">
        {TECH_FILTERS.map((tech) => (
          <button
            key={tech}
            type="button"
            className={`filter-btn ${selectedTech === tech ? 'active' : ''}`}
            onClick={() => setSelectedTech(tech)}
          >
            {tech}
          </button>
        ))}
      </section>

      <section className="org-grid">
        {filteredOrgs.map((org) => {
          const statusClass =
            org.status === 'Very Active' ? 'badge-high' : 'badge-medium'

          return (
            <article key={org.id} className="org-summary-card">
              <div className="card-top">
                <Link to={`/org/${org.slug}`} className="org-title-link">
                  <h2>{org.name}</h2>
                </Link>
                <span className={`status-badge ${statusClass}`}>
                  {org.status}
                </span>
              </div>

              <p className="summary">{org.summary}</p>

              <div className="tags">
                {org.tech.map((t) => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
              </div>

              <div className="card-footer">
                <a
                  href={org.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="github-link"
                >
                  GitHub ↗
                </a>
                <Link to={`/org/${org.slug}`} className="view-projects-link">
                  {org.projects.length}{' '}
                  {org.projects.length === 1 ? 'project' : 'projects'} →
                </Link>
              </div>
            </article>
          )
        })}
      </section>
    </main>
  )
}

export default HomePage