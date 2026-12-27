import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { SAMPLE_ORGS } from '../data/sampleOrgs'
import ProjectRow from '../components/ProjectRow'

function OrgDetailPage() {
  const { slug } = useParams()
  const [selectedYear, setSelectedYear] = useState('All')

  const org = SAMPLE_ORGS.find((item) => item.slug === slug)

  if (!org) {
    return (
      <main className="container">
        <h1>Organization not found</h1>
        <Link to="/" className="back-link">
          ← Back to all organizations
        </Link>
      </main>
    )
  }

  // Collect every unique year across this org's projects, newest first
  const allYears = Array.from(
    new Set(org.projects.flatMap((proj) => proj.years))
  ).sort((a, b) => b - a)

  const yearFilters = ['All', ...allYears]

  const visibleProjects =
    selectedYear === 'All'
      ? org.projects
      : org.projects.filter((proj) => proj.years.includes(selectedYear))

  return (
    <main className="container">
      <Link to="/" className="back-link">
        ← Back to all organizations
      </Link>

      <header className="detail-header">
        <div className="card-top">
          <h1>{org.name}</h1>
          <a
            href={org.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="github-btn"
          >
            Open GitHub ↗
          </a>
        </div>

        <p className="subtitle">{org.summary}</p>

        <div className="tags">
          {org.tech.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>
      </header>

      <section className="filters">
        {yearFilters.map((year) => (
          <button
            key={year}
            type="button"
            className={`filter-btn ${selectedYear === year ? 'active' : ''}`}
            onClick={() => setSelectedYear(year)}
          >
            {year === 'All' ? 'All Years' : `GSoC ${year}`}
          </button>
        ))}
      </section>

      <section className="project-list">
        {visibleProjects.map((project) => (
          <ProjectRow key={project.id} project={project} />
        ))}
      </section>
    </main>
  )
}

export default OrgDetailPage