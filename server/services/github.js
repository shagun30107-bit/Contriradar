const GITHUB_API = 'https://api.github.com'
const CACHE_TTL_MS = 15 * 60 * 1000 // 15 minutes
const cache = new Map()

function getHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ContriRadar-App',
  }

  // Optional: if you add GITHUB_TOKEN in server/.env later,
  // your limit jumps from 60 to 5,000 requests/hour automatically!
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

  // W1 = oldest week (35–42 days ago), W6 = last 7 days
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
  const existing = cache.get(key)

  if (existing && existing.expiresAt > Date.now()) {
    return { cached: true, ...existing.data }
  }

  // 1. Grab the 10 most recently pushed repos for this org
  const repos = await githubFetch(
    `/orgs/${orgHandle}/repos?sort=pushed&direction=desc&per_page=10`
  )

  // Skip archived and forked repos, keep top 3 active ones
  const topRepos = repos
    .filter((repo) => !repo.archived && !repo.fork)
    .slice(0, 3)

  // 2. Fetch recently closed PRs for those 3 repos in parallel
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

  cache.set(key, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  })

  return { cached: false, ...data }
}