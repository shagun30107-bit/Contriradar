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
          Filter open-source organizations by tech stack, then check their most
          active repositories and real GitHub PR momentum before contributing.
        </p>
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
        {filteredOrgs.map((org) => (
          <article key={org.id} className="org-summary-card">
            <div className="card-top">
              <Link to={`/org/${org.slug}`} className="org-title-link">
                <h2>{org.name}</h2>
              </Link>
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
              <div className="ext-links">
                <a
                  href={org.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="github-link"
                >
                  GitHub ↗
                </a>
                <a
                  href={org.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="github-link"
                >
                  Website ↗
                </a>
              </div>
              <Link to={`/org/${org.slug}`} className="view-projects-link">
                Live Activity →
              </Link>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}

export default HomePage