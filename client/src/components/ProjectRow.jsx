import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
} from 'recharts'

function ProjectRow({ project }) {
  const statusClass =
    project.status === 'Very Active'
      ? 'badge-high'
      : project.status === 'Active'
        ? 'badge-medium'
        : 'badge-low'

  return (
    <article className="project-row">
      <div className="project-info">
        <div className="card-top">
          <h3>
            <a
              href={project.url}
              target="_blank"
              rel="noreferrer"
              className="project-title-link"
            >
              {project.name} ↗
            </a>
          </h3>
          <span className={`status-badge ${statusClass}`}>{project.status}</span>
        </div>

        <p className="summary">{project.description}</p>

        <div className="tags">
          {project.language && <span className="tag">{project.language}</span>}
          <span className="meta-pill">★ {project.stars.toLocaleString()}</span>
          <span className="meta-pill">{project.openIssues} open issues</span>
        </div>

        <div className="metrics">
          <span>
            Median PR merge:{' '}
            <strong>
              {project.medianMergeDays !== null
                ? `${project.medianMergeDays}d`
                : 'N/A'}
            </strong>
          </span>
          <a
            href={project.goodFirstIssuesUrl}
            target="_blank"
            rel="noreferrer"
            className="gfi-link"
          >
            Good first issues ↗
          </a>
        </div>
      </div>

      <div className="org-chart">
        <p className="chart-title">Weekly PRs Merged (Last 6 Weeks)</p>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={project.weeklyActivity}>
              <XAxis dataKey="week" stroke="#64748b" fontSize={12} />
              <Tooltip
                cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#e2e8f0',
                }}
              />
              <Bar dataKey="prsMerged" fill="#38bdf8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </article>
  )
}

export default ProjectRow