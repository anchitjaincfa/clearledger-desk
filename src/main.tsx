import { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { seedData } from './data/seed'
import { buildFindings, calculateHealth, calculateTaxSetAside } from './engine/rules'
import { useStore } from './state/useStore'
import type { Finding, Transaction } from './types'
import './styles.css'

type Route = 'landing' | 'loader' | 'dashboard' | 'transactions' | 'anomalies' | 'audit'

const money = (cents: number, signed = false) => {
  const amount = Math.abs(cents) / 100
  const sign = cents < 0 ? '−' : signed && cents > 0 ? '+' : ''
  return `${sign}$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}

const moneyExact = (cents: number) => `${cents < 0 ? '−' : ''}$${(Math.abs(cents) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const dateLabel = (date: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`))
const monthLabel = (date: string) => new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(new Date(`${date}-01T12:00:00Z`))
const routeFromHash = (): Route => {
  const value = window.location.hash.replace(/^#\/?/, '')
  if (value === 'loader') return 'loader'
  if (value === 'app/transactions') return 'transactions'
  if (value === 'app/anomalies') return 'anomalies'
  if (value === 'app/audit') return 'audit'
  if (value === 'app' || value === 'app/dashboard') return 'dashboard'
  return 'landing'
}

function navigate(route: Route) {
  const next = route === 'landing' ? '#/' : route === 'loader' ? '#/loader' : route === 'dashboard' ? '#/app' : `#/app/${route}`
  window.location.hash = next
}

function App() {
  const { state, dispatch, persisted } = useStore()
  const [route, setRoute] = useState<Route>(() => routeFromHash())
  const findings = useMemo(() => buildFindings(seedData.transactions, state.assumptions.spikeThresholdMultiplier), [state.assumptions.spikeThresholdMultiplier])
  const health = useMemo(() => calculateHealth(findings, state.dismissedFindingIds), [findings, state.dismissedFindingIds])
  const tax = useMemo(() => calculateTaxSetAside(seedData.transactions, state.assumptions.taxSetAsideRate), [state.assumptions.taxSetAsideRate])

  useEffect(() => {
    const onHashChange = () => setRoute(routeFromHash())
    window.addEventListener('hashchange', onHashChange)
    if (state.loaded && route === 'landing' && window.location.hash === '') navigate('dashboard')
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [route, state.loaded])

  const loadDemo = () => navigate('loader')
  const resetDemo = () => {
    if (window.confirm('Reset the demo data? This clears local demo actions and assumptions. No real records are affected.')) {
      dispatch({ type: 'reset' })
      navigate('dashboard')
    }
  }

  if (route === 'landing') return <Landing onLoad={loadDemo} />
  if (route === 'loader') return <Loader dispatch={dispatch} />
  if (!state.loaded) return <Landing onLoad={loadDemo} />

  return <AppShell route={route} health={health} persisted={persisted} resetDemo={resetDemo} navigate={navigate}>
    {route === 'dashboard' && <Dashboard findings={findings} health={health} tax={tax} state={state} dispatch={dispatch} navigate={navigate} />}
    {route === 'transactions' && <Transactions findings={findings} navigate={navigate} />}
    {route === 'anomalies' && <Anomalies findings={findings} dismissedIds={state.dismissedFindingIds} dispatch={dispatch} navigate={navigate} />}
    {route === 'audit' && <AuditTrail state={state} />}
  </AppShell>
}

function Logo() {
  return <div className="brand">
    <span className="brand-mark" aria-hidden="true"><span /></span>
    <span>ClearLedger <em>Desk</em></span>
  </div>
}

function Landing({ onLoad }: { onLoad: () => void }) {
  return <div className="landing-page">
    <div className="landing-orbit orbit-one" /><div className="landing-orbit orbit-two" />
    <header className="landing-nav page-width"><Logo /><div className="landing-nav-note"><span className="live-dot" /> Offline demo · no data leaves your browser</div></header>
    <main className="landing-main page-width">
      <div className="eyebrow"><span className="eyebrow-line" /> Bookkeeping decision support for one-person S-corps</div>
      <h1>Close the books.<br /><span>Open the next move.</span></h1>
      <p className="landing-lede">ClearLedger Desk turns a messy synthetic ledger into three explainable actions for a busy owner — with every finding tied back to the rule and transaction that produced it.</p>
      <div className="landing-actions"><button className="button button-primary button-large" onClick={onLoad}>Load the demo <span aria-hidden="true">↗</span></button><span className="action-note">Fictional company · 12-month snapshot · 2-minute walkthrough</span></div>
      <div className="landing-proof-grid">
        <div className="proof-card"><div className="proof-kicker">01 / SORT</div><h3>Transactions become legible</h3><p>Deterministic merchant rules map each line item, with low-confidence entries left visible for review.</p></div>
        <div className="proof-card proof-card-featured"><div className="proof-kicker">02 / SURFACE</div><h3>Patterns appear before month-end</h3><p>Duplicate, spike, timing, reserve, and round-dollar patterns are flagged with the math in plain sight.</p></div>
        <div className="proof-card"><div className="proof-kicker">03 / ACT</div><h3>A short list beats a long report</h3><p>The dashboard ranks three next steps by impact, urgency, and rule confidence.</p></div>
      </div>
    </main>
    <footer className="landing-footer page-width"><span>ClearLedger Desk / 2026</span><span>Illustrative demo on synthetic data only. Not tax, accounting, payroll, or legal advice.</span></footer>
  </div>
}

function Loader({ dispatch }: { dispatch: ReturnType<typeof useStore>['dispatch'] }) {
  const [loading, setLoading] = useState(false)
  const start = () => {
    setLoading(true)
    window.setTimeout(() => { dispatch({ type: 'load' }); navigate('dashboard') }, 650)
  }
  return <div className="loader-page">
    <header className="page-width loader-nav"><Logo /><span className="nav-micro">DEMO / SOURCE CHECK</span></header>
    <main className="loader-wrap">
      <div className="loader-rail"><span className="rail-step active">01 <i>Source</i></span><span className="rail-step">02 <i>Review</i></span><span className="rail-step">03 <i>Act</i></span></div>
      <section className="connector-card">
        <div className="card-topline"><span className="status-pill status-neutral"><span className="status-dot" /> No connection</span><span className="nav-micro">SAFE DEMO MODE</span></div>
        <div className="connector-icon" aria-hidden="true">✦</div>
        <div className="eyebrow">Demo data source</div>
        <h1>Start with a clean<br /><span>fictional ledger.</span></h1>
        <p>This product is intentionally offline. The button below loads a fictional consulting company and its synthetic transactions — no bank, accounting platform, credentials, or real financial data are involved.</p>
        <div className="source-preview"><div><span className="source-avatar">DK</span><span><strong>Kim Strategy Group</strong><small>Dana Kim · Solo management consulting · S-Corp</small></span></div><span className="synthetic-tag">SYNTHETIC</span></div>
        <button className="button button-primary button-full" aria-live="polite" disabled={loading} onClick={start}>{loading ? <><span className="spinner" /> Processing synthetic snapshot…</> : <>Load fictional company <span aria-hidden="true">→</span></>}</button>
        <div className="connector-note"><span aria-hidden="true">◌</span> No QuickBooks, Xero, Plaid, or bank connection exists in this demo.</div>
      </section>
    </main>
  </div>
}

function AppShell({ children, route, health, persisted, resetDemo, navigate }: { children: React.ReactNode; route: Route; health: ReturnType<typeof calculateHealth>; persisted: boolean; resetDemo: () => void; navigate: (route: Route) => void }) {
  const navItems: Array<[Route, string, string]> = [['dashboard', 'Overview', '◒'], ['transactions', 'Transactions', '▤'], ['anomalies', 'Findings', '△'], ['audit', 'Audit trail', '≡']]
  return <div className="app-page">
    <aside className="sidebar"><div className="sidebar-brand"><Logo /></div><div className="sidebar-label">Workspace</div><nav>{navItems.map(([item, label, icon]) => <button key={item} className={`nav-item ${route === item ? 'active' : ''}`} onClick={() => navigate(item)}><span className="nav-icon" aria-hidden="true">{icon}</span><span>{label}</span>{item === 'anomalies' && <span className="nav-count">{health.activeCount}</span>}</button>)}</nav><div className="sidebar-bottom"><div className="sidebar-rule" /><div className="sidebar-company"><span className="company-avatar">DK</span><span><strong>Kim Strategy Group</strong><small>Demo workspace</small></span></div><button className="reset-link" onClick={resetDemo}>↺ Reset demo data</button></div></aside>
    <div className="app-content"><header className="topbar"><div className="mobile-brand"><Logo /></div><div className="topbar-context"><span className="topbar-label">DEMO WORKSPACE</span><strong>Kim Strategy Group</strong><span className="context-divider">/</span><span>FY25–26 snapshot</span></div><div className="topbar-actions"><span className={`persistence-state ${persisted ? '' : 'warning'}`}><span className="status-dot" /> {persisted ? 'Local session saved' : 'Temporary memory mode'}</span><span className="avatar-button" aria-hidden="true">DK</span></div></header><div className="disclaimer-bar"><span className="disclaimer-icon">i</span><span><strong>Illustrative demo on synthetic data only.</strong> Not tax, accounting, payroll, or legal advice. Nothing here is a reasonable-compensation determination or a filing calculation.</span></div><main className="app-main">{children}</main><footer className="app-footer"><span>ClearLedger Desk · fictional company · generated from fixed rules + demo data</span><button onClick={() => navigate('audit')}>View change log →</button></footer></div>
  </div>
}

function PageHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> {eyebrow}</div><h1>{title}</h1></div>{children}</div>
}

function MetricCard({ label, value, detail, tone = 'neutral', note }: { label: string; value: string; detail: string; tone?: string; note?: string }) {
  return <article className={`metric-card tone-${tone}`}><div className="metric-label"><span>{label}</span><span className="info-dot" title={note ?? detail}>i</span></div><strong>{value}</strong><span className="metric-detail">{detail}</span>{note && <p className="metric-note">{note}</p>}</article>
}

function Dashboard({ findings, health, tax, state, dispatch, navigate }: { findings: Finding[]; health: ReturnType<typeof calculateHealth>; tax: ReturnType<typeof calculateTaxSetAside>; state: ReturnType<typeof useStore>['state']; dispatch: ReturnType<typeof useStore>['dispatch']; navigate: (route: Route) => void }) {
  const revenue = seedData.transactions.filter((txn) => txn.category === 'Revenue').reduce((sum, txn) => sum + txn.amountCents, 0)
  const cash = seedData.transactions.reduce((sum, txn) => sum + txn.amountCents, 5000000)
  const actions = findings.filter((finding) => !state.dismissedFindingIds.includes(finding.id)).slice(0, 3)
  const ownerPayEvents = seedData.transactions.filter((txn) => txn.category === 'Owner Pay')
  const ownerPayPattern = findings.some((finding) => finding.kind === 'owner-pay') ? 'Rule flagged' : 'No gap flag'
  const monthly = [...new Set(seedData.transactions.filter((txn) => txn.category === 'Revenue').map((txn) => txn.date.slice(0, 7)))].sort()
  const revenueByMonth = monthly.map((month) => seedData.transactions.filter((txn) => txn.date.startsWith(month) && txn.category === 'Revenue').reduce((sum, txn) => sum + txn.amountCents, 0))
  const maxRevenue = Math.max(...revenueByMonth)
  return <div>
    <PageHeading eyebrow="Aug 11, 2026 · snapshot loaded" title="Good morning, Dana."><div className="heading-actions"><button className="button button-secondary" onClick={() => navigate('transactions')}>Review transactions <span aria-hidden="true">→</span></button></div></PageHeading>
    <div className="health-strip"><div className="health-mark">✦</div><div><strong>{health.activeCount} rule-based findings need a look.</strong><span>Nothing here is a verdict — just a short list of patterns worth checking.</span></div><button className="text-button" onClick={() => navigate('anomalies')}>Open findings <span aria-hidden="true">→</span></button></div>
    <section className="metric-grid"><MetricCard label="Synthetic revenue" value={money(revenue)} detail="12-month demo snapshot" tone="accent" note="Positive synthetic transactions from Aug 2025 through Jul 2026." /><MetricCard label="Demo cash position" value={money(cash)} detail="Opening balance + ledger movement" note="A synthetic cash-flow view, not a bank balance." /><MetricCard label="Illustrative tax set-aside" value={money(tax.setAsideCents)} detail={`${Math.round(state.assumptions.taxSetAsideRate * 100)}% of demo net income`} tone="warm" note="A flat illustrative rate applied to synthetic net income. Not a tax liability calculation." /><MetricCard label="Owner-pay pattern" value={ownerPayPattern} detail={`${ownerPayEvents.length} demo events · timing only`} tone="cool" note="Not a reasonable-compensation determination. Discuss real payroll with a qualified CPA." /></section>
    <section className="dashboard-grid"><div className="main-column"><div className="section-heading"><div><div className="section-kicker">THE MONTHLY BRIEF</div><h2>Three things worth opening</h2></div><span className="formula-chip">rank = impact × urgency × confidence</span></div><div className="action-list">{actions.map((finding, index) => <ActionCard key={finding.id} finding={finding} index={index} completed={state.completedActionIds.includes(finding.id)} onComplete={() => dispatch({ type: 'complete', id: finding.id, title: finding.title })} onOpen={() => navigate('anomalies')} />)}</div>{actions.length === 0 && <EmptyState title="Nothing active in this demo session" body="Reset the demo data to restore the original rule findings." />}</div><aside className="side-column"><div className="panel chart-panel"><div className="panel-heading"><div><div className="section-kicker">REVENUE SHAPE</div><h3>One year in view</h3></div><span className="panel-meta">{money(revenue)} total</span></div><div className="bar-chart" role="img" aria-label="Monthly synthetic revenue chart">{revenueByMonth.map((amount, index) => <div className="bar-wrap" key={monthly[index]}><div className="bar" style={{ height: `${Math.max(12, (amount / maxRevenue) * 100)}%` }} aria-label={`${monthLabel(monthly[index])}: ${money(amount)}`} /><span>{monthLabel(monthly[index])}</span></div>)}</div><div className="chart-footnote"><span className="legend-dot" /> Synthetic client receipts · monthly total</div></div><div className="panel source-panel"><div className="panel-heading"><div><div className="section-kicker">SOURCE</div><h3>Why you can trust the frame</h3></div><span className="source-check">✓</span></div><ul className="trust-list"><li><span>01</span><div><strong>No integrations</strong><p>No bank, QuickBooks, or Xero connection exists.</p></div></li><li><span>02</span><div><strong>Fixed rules</strong><p>Every finding shows its threshold and source line.</p></div></li><li><span>03</span><div><strong>Local only</strong><p>Edits stay in this browser session.</p></div></li></ul></div></aside></section>
    <section className="lower-grid"><div className="panel"><div className="panel-heading"><div><div className="section-kicker">LEDGER PULSE</div><h3>Recent transactions</h3></div><button className="text-button" onClick={() => navigate('transactions')}>View all →</button></div><div className="mini-ledger">{seedData.transactions.slice(-5).reverse().map((txn) => <TransactionRow key={txn.id} txn={txn} finding={findings.find((item) => item.transactionIds.includes(txn.id))} />)}</div></div><div className="panel"><div className="panel-heading"><div><div className="section-kicker">DEMO ASSUMPTION</div><h3>Set-aside rate</h3></div><span className="panel-meta">Editable locally</span></div><div className="assumption-value"><strong>{Math.round(state.assumptions.taxSetAsideRate * 100)}%</strong><span>flat illustrative rate</span></div><input className="range-input" aria-label="Illustrative tax set-aside rate" type="range" min="10" max="40" step="1" value={Math.round(state.assumptions.taxSetAsideRate * 100)} onChange={(event) => dispatch({ type: 'assumption', value: Number(event.target.value) / 100 })} /><div className="range-labels"><span>10%</span><span>40%</span></div><p className="panel-disclaimer">This slider changes a demo assumption only. It is not a tax calculation or payment instruction.</p></div></section>
  </div>
}

function ActionCard({ finding, index, completed, onComplete, onOpen }: { finding: Finding; index: number; completed: boolean; onComplete: () => void; onOpen: () => void }) {
  return <article className={`action-card ${completed ? 'completed' : ''}`}><div className="action-index">0{index + 1}</div><div className="action-body"><div className="action-top"><span className="action-type">{finding.kind.replace('-', ' ')}</span><span className="score-pill">{finding.score.toFixed(2)} score</span></div><h3>{finding.title.replace('Finding · ', '')}</h3><p>{finding.description}</p><div className="action-meta"><span>Impact <b>{finding.impact}/3</b></span><span>Urgency <b>{finding.urgency}/3</b></span><span>Confidence <b>{Math.round(finding.confidence * 100)}%</b></span></div><details className="why-details"><summary>Why this? <span>show rule + math</span></summary><div className="why-content"><p><strong>{finding.rule}</strong> · {finding.threshold}</p><p>{finding.actual}</p><p className="safe-narrative">{finding.narrative}</p></div></details><div className="action-footer"><button className="text-button" onClick={onOpen}>Open finding →</button><button className={`button ${completed ? 'button-complete' : 'button-ghost'}`} onClick={onComplete}>{completed ? 'Reviewed locally ✓' : 'Mark reviewed'}</button></div></div></article>
}

function Transactions({ findings, navigate }: { findings: Finding[]; navigate: (route: Route) => void }) {
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const categories = ['All', ...Array.from(new Set(seedData.transactions.map((txn) => txn.category)))]
  const visible = seedData.transactions.filter((txn) => (filter === 'All' || txn.category === filter) && `${txn.description} ${txn.category}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => b.date.localeCompare(a.date))
  return <div><PageHeading eyebrow={`Synthetic ledger / ${seedData.transactions.length} entries`} title="Transactions"><div className="heading-actions"><button className="button button-secondary" onClick={() => navigate('anomalies')}>View findings <span aria-hidden="true">→</span></button></div></PageHeading><div className="table-toolbar"><div className="search-wrap"><span aria-hidden="true">⌕</span><input aria-label="Search transactions" placeholder="Search description or category" value={query} onChange={(event) => setQuery(event.target.value)} /></div><div className="filter-row">{categories.map((category) => <button className={`filter-button ${filter === category ? 'active' : ''}`} key={category} onClick={() => setFilter(category)}>{category}</button>)}</div></div><div className="table-panel"><div className="table-caption"><span>Showing {visible.length} synthetic entries</span><span>Amounts in USD · dates fixed to demo snapshot</span></div><div className="transaction-table"><div className="transaction-head"><span>Date</span><span>Description</span><span>Category</span><span>Rule confidence</span><span className="align-right">Amount</span></div>{visible.map((txn) => <TransactionRow key={txn.id} txn={txn} finding={findings.find((finding) => finding.transactionIds.includes(txn.id))} expanded />)}</div></div><p className="page-note"><strong>Classification note:</strong> merchant patterns are deterministic. Low-confidence or unmatched entries remain visible as Uncategorized so a person can review them.</p></div>
}

function TransactionRow({ txn, finding, expanded = false }: { txn: Transaction; finding?: Finding; expanded?: boolean }) {
  return <div className={`transaction-row ${finding ? 'has-finding' : ''} ${expanded ? 'expanded' : ''}`}><span className="txn-date">{dateLabel(txn.date)}</span><span className="txn-description"><span className="txn-icon">{txn.amountCents > 0 ? '↗' : '↘'}</span><span><strong>{txn.description}</strong><small>{txn.account} · {txn.id}</small></span></span><span><span className={`category-pill category-${txn.category.toLowerCase().replace(' ', '-')}`}>{txn.category}</span></span><span className="confidence-cell"><span className="confidence-bar"><i style={{ width: `${txn.confidence * 100}%` }} /></span><small>{Math.round(txn.confidence * 100)}% · {txn.mappingReason}</small></span><span className={`txn-amount align-right ${txn.amountCents > 0 ? 'positive' : ''}`}>{moneyExact(txn.amountCents)}</span>{finding && <span className="row-flag" title="Linked to a rule-based finding">●</span>}</div>
}

function Anomalies({ findings, dismissedIds, dispatch, navigate }: { findings: Finding[]; dismissedIds: string[]; dispatch: ReturnType<typeof useStore>['dispatch']; navigate: (route: Route) => void }) {
  const active = findings.filter((finding) => !dismissedIds.includes(finding.id))
  const dismissed = findings.filter((finding) => dismissedIds.includes(finding.id))
  return <div><PageHeading eyebrow="Rule-based review queue" title="Findings"><div className="heading-actions"><span className="count-callout"><strong>{active.length}</strong> active</span></div></PageHeading><div className="findings-intro"><div><h2>Patterns, not verdicts.</h2><p>Each finding is generated from fixed rules applied to fictional transactions. Open the math, inspect the source lines, and decide what belongs in the demo’s next step.</p></div><div className="rule-legend"><span><i className="legend-square square-urgent" />Higher score</span><span><i className="legend-square square-neutral" />Rule prompt</span></div></div><div className="findings-list">{active.map((finding) => <FindingCard key={finding.id} finding={finding} onDismiss={() => dispatch({ type: 'dismiss', id: finding.id, title: finding.title })} navigate={navigate} />)}</div>{dismissed.length > 0 && <details className="dismissed-panel"><summary>Dismissed in this local demo session ({dismissed.length})</summary><div>{dismissed.map((finding) => <FindingCard key={finding.id} finding={finding} dismissed navigate={navigate} />)}</div></details>}</div>
}

function FindingCard({ finding, onDismiss, dismissed = false, navigate }: { finding: Finding; onDismiss?: () => void; dismissed?: boolean; navigate: (route: Route) => void }) {
  return <article className={`finding-card ${dismissed ? 'dismissed' : ''}`}><div className="finding-card-rail"><span className="finding-number">{finding.score.toFixed(2)}</span><span>rule score</span></div><div className="finding-card-body"><div className="finding-head"><div><span className="finding-rule">{finding.rule}</span><h3>{finding.title.replace('Finding · ', '')}</h3></div><span className="status-pill status-neutral">{dismissed ? 'Dismissed locally' : 'Needs review'}</span></div><p>{finding.description}</p><div className="finding-math"><div><span>Trigger</span><strong>{finding.actual}</strong></div><div><span>Threshold</span><strong>{finding.threshold}</strong></div><div><span>Source lines</span><strong>{finding.transactionIds.length} linked</strong></div></div><details className="why-details"><summary>Show the rule explanation <span>generated from rules + demo data</span></summary><div className="why-content"><p>{finding.narrative}</p><p><strong>Suggested next step:</strong> {finding.suggestedNextStep}</p><div className="source-links">{finding.transactionIds.map((id) => <button key={id} onClick={() => navigate('transactions')}>{id} ↗</button>)}</div></div></details>{!dismissed && <div className="finding-footer"><span className="finding-disclaimer">Rule prompt only · no real record changed</span><button className="button button-ghost" onClick={onDismiss}>Dismiss locally</button></div>}</div></article>
}

function AuditTrail({ state }: { state: ReturnType<typeof useStore>['state'] }) {
  return <div><PageHeading eyebrow="Local change log" title="Audit trail"><div className="heading-actions"><span className="status-pill status-neutral"><span className="status-dot" /> Browser session only</span></div></PageHeading><div className="audit-callout"><span className="audit-callout-mark">≡</span><div><strong>Every change stays visible.</strong><p>This is a local demo change log, not a financial audit. It records the demo actions you take — nothing is sent to a server and no real financial record exists.</p></div></div><div className="audit-layout"><div className="table-panel audit-panel"><div className="table-caption"><span>{state.auditLog.length} recorded events</span><span>Anchor date · Aug 11, 2026</span></div>{state.auditLog.length === 0 ? <EmptyState title="No demo actions yet" body="Load the synthetic company to begin a walkthrough." /> : <div className="audit-list">{[...state.auditLog].reverse().map((entry) => <div className="audit-row" key={entry.id}><span className={`audit-icon audit-${entry.type}`}>{entry.type === 'load' ? '↓' : entry.type === 'reset' ? '↺' : entry.type === 'dismiss' ? '×' : entry.type === 'complete' ? '✓' : '↔'}</span><div><strong>{entry.label}</strong><p>{entry.detail}</p></div><span className="audit-date">{entry.timestamp}</span></div>)}</div>}</div><div className="panel glossary"><div className="section-kicker">RULE GLOSSARY</div><h3>What the engine checks</h3><ul><li><strong>Duplicate</strong><span>Same merchant, amount, and account within 3 days.</span></li><li><strong>Category spike</strong><span>More than 1.5× the trailing three-month average and $300 higher.</span></li><li><strong>Owner-pay pattern</strong><span>More than 45 days between owner-pay events.</span></li><li><strong>Reserve lag</strong><span>No demo transfer within 10 days of a qualifying receipt.</span></li><li><strong>Round-dollar</strong><span>Outflow over $500 at an exact $100 multiple.</span></li></ul></div></div></div>
}

function EmptyState({ title, body }: { title: string; body: string }) { return <div className="empty-state"><span>◌</span><h3>{title}</h3><p>{body}</p></div> }

createRoot(document.getElementById('root')!).render(<App />)
