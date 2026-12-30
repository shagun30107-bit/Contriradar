import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { SAMPLE_ORGS } from '../data/sampleOrgs'
import ProjectRow from '../components/ProjectRow'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function OrgDetailPage() {
  const { slug } = useParams()
  const org = SAMPLE_ORGS.find((item) => item.slug === slug)

  const [activity, setActivity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!org) return

    let cancelled = false

    async function loadActivity() {
      setLoading(true)
      setError('')

      try {
        const res = await fetch(`${API_BASE}/api/github/${org.githubHandle}`)
        if (!res.ok) {
          throw new Error(`Server responded with status ${res.status}`)
        }
        const data = await res.json()

        if (!cancelled) {
          setActivity(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            `Could not load live GitHub stats. Make sure your backend server is running on port 5000. (${err.message})`
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadActivity()

    // Cleanup: ignore old response if user leaves the page mid-fetch
    return () => {
      cancelled = true
    }
  }, [org])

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

  return (
    <main className="container">
      <Link to="/" className="back-link">
        ← Back to all organizations
      </Link>

      <header className="detail-header">
        <div className="card-top">
          <h1>{org.name}</h1>
          <div className="ext-links">
            <a
              href={org.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="github-btn"
            >
              Website ↗
            </a>
            <a
              href={org.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="github-btn"
            >
              GitHub ↗
            </a>
          </div>
        </div>

        <p className="subtitle">{org.summary}</p>

        <div className="tags">
          {org.tech.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
          {activity && (
            <span className="live-pill">
              ● LIVE {activity.cached ? '(cached)' : '(fresh)'}
            </span>
          )}
        </div>
      </header>

      <section className="guide-section">
        <h2 className="section-heading">Most Active Repositories</h2>

        {loading && (
          <div className="state-box">Fetching live activity from GitHub...</div>
        )}

        {error && <div className="state-box error-box">{error}</div>}

        {!loading && !error && activity && (
          <div className="project-list">
            {activity.projects.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default OrgDetailPage