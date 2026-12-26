import { useState } from 'react'
import './App.css'

const TECH_FILTERS = ['All', 'Python', 'JavaScript', 'C++', 'Java']

const SAMPLE_ORGS = [
  {
    id: 1,
    name: 'Oppia',
    tech: ['Python', 'JavaScript'],
    status: 'Very Active',
    goodFirstIssues: 18,
    summary: 'Free, interactive education platform built for learners worldwide.',
  },
  {
    id: 2,
    name: 'Blender',
    tech: ['C++', 'Python'],
    status: 'Very Active',
    goodFirstIssues: 12,
    summary: 'Open-source 3D creation suite for modeling, animation, and rendering.',
  },
  {
    id: 3,
    name: 'Jenkins',
    tech: ['Java', 'JavaScript'],
    status: 'Active',
    goodFirstIssues: 9,
    summary: 'Automation server powering CI/CD pipelines across thousands of teams.',
  },
]

function App() {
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
          Spot active GSoC organizations, PR momentum, and beginner-friendly issues
          before you spend hours digging through tabs.
        </p>
        <span className="note">
          Preview data — live GitHub stats &amp; activity graphs coming next!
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
        {filteredOrgs.map((org) => (
          <article key={org.id} className="org-card">
            <div className="card-top">
              <h2>{org.name}</h2>
              <span className="status-badge">{org.status}</span>
            </div>
            <p className="summary">{org.summary}</p>
            <div className="tags">
              {org.tech.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
            <p className="issues">
              Good first issues: <strong>{org.goodFirstIssues}</strong>
            </p>
          </article>
        ))}
      </section>
    </main>
  )
}

export default App