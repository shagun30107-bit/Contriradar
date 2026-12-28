import { Link } from 'react-router-dom'

const STEPS = [
  {
    number: '01',
    title: 'Pick ONE org — not three',
    detail:
      'Filter by your tech stack and look for orgs that have stayed active for multiple years. Focus on one org first instead of splitting your energy across 2–3.',
  },
  {
    number: '02',
    title: 'Choose one smaller project you can run & understand',
    detail:
      'Inside that org, pick a single repo that feels approachable. Do NOT try to understand the entire codebase on Day 1—learn it slowly, one issue at a time.',
  },
  {
    number: '03',
    title: 'Check PR activity & read CONTRIBUTING.md first',
    detail:
      'Before writing any code, check how fast PRs are actually being merged and read the repo’s CONTRIBUTING.md—every org has its own rules, branch style, and review flow.',
  },
  {
    number: '04',
    title: 'Join their community & say hello',
    detail:
      'Hop into their official chat channel (Matrix/Element, Discord, Zulip, or mailing list), introduce yourself briefly, and ask real questions when stuck after trying first.',
  },
  {
    number: '05',
    title: 'Solve one small genuine issue & open a clean PR',
    detail:
      'Reproduce the bug in the actual running app, understand the files involved, fix it cleanly, and open your first PR. Getting that first merge builds huge momentum.',
  },
  {
    number: '06',
    title: 'Expand to a bigger repo or a second org later',
    detail:
      'Once you’ve landed a few PRs and understand the workflow, you can either jump into another project in the same org or explore a second org with confidence.',
  },
]

const REAL_TRUTHS = [
  {
    title: 'No "good first issue" left? Create your own.',
    detail:
      'Some active orgs don’t label beginner issues often. Explore the code, spot a genuine bug or improvement, open a clear issue, wait to get assigned, and then submit your fix.',
  },
  {
    title: 'Use AI to learn — never blindly copy.',
    detail:
      'AI is great for explaining unfamiliar files and helping you trace a bug. Just make sure you actually understand every single line of code before opening a PR.',
  },
  {
    title: 'Project setup is the hardest part — don’t quit there.',
    detail:
      'Build errors and environment setup frustrate almost everyone at first. Take a breath, ask in the community with your exact error, and push through—it gets way easier after PR #1.',
  },
  {
    title: 'Wait times & change requests are totally normal.',
    detail:
      'One PR might merge overnight; another might take days, sit under review, or need mentor-requested revisions. Update your code politely, stay consistent, and keep moving.',
  },
]

function GuidePage() {
  return (
    <main className="container">
      <header className="header">
        <h1>Zero-to-First-PR Guide</h1>
        <p className="subtitle">
          Skip jumping through 20 YouTube videos. Here is the honest, no-fluff
          step-by-step path built from real open-source contributing experience.
        </p>
      </header>

      <section className="guide-section">
        <h2 className="section-heading">The 6-Step Roadmap</h2>
        <div className="steps-grid">
          {STEPS.map((step) => (
            <article key={step.number} className="guide-card">
              <span className="step-number">STEP {step.number}</span>
              <h3>{step.title}</h3>
              <p className="summary">{step.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="guide-section">
        <h2 className="section-heading">4 Real Things Nobody Tells Beginners</h2>
        <div className="truths-grid">
          {REAL_TRUTHS.map((item) => (
            <article key={item.title} className="truth-card">
              <h3>{item.title}</h3>
              <p className="summary">{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="guide-cta">
        <p>Ready to check which organizations are actually active right now?</p>
        <Link to="/" className="cta-btn">
          Explore the Radar →
        </Link>
      </section>
    </main>
  )
}

export default GuidePage