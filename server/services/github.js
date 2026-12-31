import { pool } from '../db.js'

const GITHUB_API = 'https://api.github.com'
const CACHE_TTL_MS = 15 * 60 * 1000 // 15 minutes

function getHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ContriRadar-App',
  }

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }

  return headers
}

async function githubFetch(path) {
  const response = await fetch(`${GITHUB_API}${path}`, {
    headers: getHeaders(),
  })

  if (!response.ok) {
    throw new Error(`GitHub API error (${response.status}) for ${path}`)
  }

  return response.json()
}

function buildWeeklyActivity(mergedPRs) {
  const now = Date.now()
  const msPerDay = 1000 * 60 * 60 * 24

  const buckets = Array.from({ length: 6 }, (_, i) => ({
    week: `W${i + 1}`,
    prsMerged: 0,
  }))

  for (const pr of mergedPRs) {
    const daysAgo = (now - new Date(pr.merged_at).getTime()) / msPerDay
    if (daysAgo >= 0 && daysAgo < 42) {
      const index = 5 - Math.floor(daysAgo / 7)
      buckets[index].prsMerged += 1
    }
  }

  return buckets
}

function computeMedianMergeDays(mergedPRs) {
  if (mergedPRs.length === 0) return null

  const msPerDay = 1000 * 60 * 60 * 24
  const durations = mergedPRs
    .map((pr) => {
      const created = new Date(pr.created_at).getTime()
      const merged = new Date(pr.merged_at).getTime()
      return (merged - created) / msPerDay
    })
    .sort((a, b) => a - b)

  const mid = Math.floor(durations.length / 2)
  const median =
    durations.length % 2 === 0
      ? (durations[mid - 1] + durations[mid]) / 2
      : durations[mid]

  return Number(median.toFixed(1))
}

function computeStatus(recentMergedCount) {
  if (recentMergedCount >= 15) return 'Very Active'
  if (recentMergedCount >= 5) return 'Active'
  return 'Quiet'
}

export async function fetchOrgActivity(orgHandle) {
  const key = orgHandle.toLowerCase()

  // 1. Check PostgreSQL cache first
  const cachedResult = await pool.query(
    `SELECT payload, expires_at FROM org_activity_cache WHERE org_handle = $1`,
    [key]
  )

  if (
    cachedResult.rows.length > 0 &&
    new Date(cachedResult.rows[0].expires_at) > new Date()
  ) {
    return { cached: true, ...cachedResult.rows[0].payload }
  }

  // 2. Cache miss or expired → fetch fresh data from GitHub API
  const repos = await githubFetch(
    `/orgs/${orgHandle}/repos?sort=pushed&direction=desc&per_page=10`
  )

  const topRepos = repos
    .filter((repo) => !repo.archived && !repo.fork)
    .slice(0, 3)

  const projects = await Promise.all(
    topRepos.map(async (repo) => {
      const pulls = await githubFetch(
        `/repos/${repo.full_name}/pulls?state=closed&sort=updated&direction=desc&per_page=100`
      )

      const mergedPRs = pulls.filter((pr) => Boolean(pr.merged_at))
      const weeklyActivity = buildWeeklyActivity(mergedPRs)
      const totalLast6Weeks = weeklyActivity.reduce(
        (sum, w) => sum + w.prsMerged,
        0
      )

      return {
        id: repo.id,
        name: repo.full_name,
        url: repo.html_url,
        description: repo.description || 'No description provided.',
        language: repo.language,
        stars: repo.stargazers_count,
        openIssues: repo.open_issues_count,
        pushedAt: repo.pushed_at,
        goodFirstIssuesUrl: `${repo.html_url}/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22`,
        status: computeStatus(totalLast6Weeks),
        medianMergeDays: computeMedianMergeDays(mergedPRs),
        weeklyActivity,
      }
    })
  )

  const data = {
    org: orgHandle,
    fetchedAt: new Date().toISOString(),
    projects,
  }

  const expiresAt = new Date(Date.now() + CACHE_TTL_MS)

  // 3. Save (UPSERT) into PostgreSQL so it survives server restarts!
  await pool.query(
    `INSERT INTO org_activity_cache (org_handle, payload, fetched_at, expires_at)
     VALUES ($1, $2, NOW(), $3)
     ON CONFLICT (org_handle)
     DO UPDATE SET
       payload = EXCLUDED.payload,
       fetched_at = NOW(),
       expires_at = EXCLUDED.expires_at`,
    [key, data, expiresAt]
  )

  return { cached: false, ...data }
}