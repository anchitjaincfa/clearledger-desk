import type { Finding, FindingKind, Transaction } from '../types'
import { DEMO_DATE } from '../types'

const daysBetween = (a: string, b: string) => Math.abs((Date.parse(`${a}T12:00:00Z`) - Date.parse(`${b}T12:00:00Z`)) / 86400000)
const cents = (value: number) => `$${(value / 100).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
const expenses = (transactions: Transaction[]) => transactions.filter((txn) => txn.amountCents < 0)
const ruleBase = (kind: FindingKind, date: string, txns: Transaction[], actual: string, threshold: string, impact: 1 | 2 | 3, urgency: 1 | 2 | 3, confidence: 0.5 | 0.75 | 1, description: string, next: string, narrative: string): Finding => ({
  id: `finding_${kind}_${txns.map((txn) => txn.id).join('_')}`,
  kind,
  title: `Finding · ${kind === 'category-spike' ? 'Category spend spike' : kind === 'owner-pay' ? 'Owner-pay pattern' : kind === 'reserve-lag' ? 'Reserve transfer lag' : kind === 'round-number' ? 'Round-dollar transaction' : kind === 'ambiguous' ? 'Uncategorized transaction' : 'Possible duplicate'}`,
  description,
  rule: `Rule ${kind}`,
  threshold,
  actual,
  transactionIds: txns.map((txn) => txn.id),
  date,
  impact,
  urgency,
  confidence,
  score: impact * urgency * confidence,
  suggestedNextStep: next,
  narrative,
})

export function findDuplicateTransactions(transactions: Transaction[]): Finding[] {
  const findings: Finding[] = []
  const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
  for (let index = 0; index < sorted.length; index += 1) {
    for (let other = index + 1; other < sorted.length; other += 1) {
      const a = sorted[index]; const b = sorted[other]
      if (a.amountCents < 0 && a.amountCents === b.amountCents && a.account === b.account && daysBetween(a.date, b.date) <= 3 && a.description.toLowerCase() === b.description.toLowerCase()) {
        findings.push(ruleBase('duplicate', b.date, [a, b], `${cents(Math.abs(a.amountCents))} repeated in ${daysBetween(a.date, b.date)} days`, 'Same account, amount, and description within 3 days', 2, 3, 1, `${a.description} appears twice with the same amount within three days.`, 'Open the source entries and confirm whether one charge should be retained.', 'The deterministic duplicate rule found the same merchant, amount, and account twice in a three-day window.'))
      }
    }
  }
  return findings
}

export function findCategorySpikes(transactions: Transaction[], multiplier: number): Finding[] {
  const findings: Finding[] = []
  const groups = new Map<string, Transaction[]>()
  expenses(transactions).forEach((txn) => groups.set(txn.category, [...(groups.get(txn.category) ?? []), txn]))
  groups.forEach((categoryTxns, category) => {
    const monthly = new Map<string, number>()
    categoryTxns.forEach((txn) => monthly.set(txn.date.slice(0, 7), (monthly.get(txn.date.slice(0, 7)) ?? 0) + Math.abs(txn.amountCents)))
    const monthStart = new Date(`${transactions.map((txn) => txn.date).sort()[0].slice(0, 7)}-01T12:00:00Z`)
    const monthEnd = new Date(`${transactions.map((txn) => txn.date).sort().at(-1)!.slice(0, 7)}-01T12:00:00Z`)
    const months: string[] = []
    for (const cursor = new Date(monthStart); cursor <= monthEnd; cursor.setUTCMonth(cursor.getUTCMonth() + 1)) {
      months.push(cursor.toISOString().slice(0, 7))
    }
    months.forEach((month, index) => {
      if (index < 3) return
      const prior = months.slice(Math.max(0, index - 3), index).map((key) => monthly.get(key) ?? 0)
      const average = prior.reduce((sum, value) => sum + value, 0) / prior.length
      const current = monthly.get(month) ?? 0
      if (average > 0 && current > average * multiplier && current - average >= 30000) {
        const txns = categoryTxns.filter((txn) => txn.date.startsWith(month))
        const age = daysBetween(`${month}-28`, DEMO_DATE)
        const urgency = age <= 31 ? 3 : age <= 62 ? 2 : 1
        findings.push(ruleBase('category-spike', `${month}-28`, txns, `${cents(current)} vs ${cents(Math.round(average))} trailing average (${(current / average).toFixed(1)}×)`, `${multiplier.toFixed(1)}× trailing 3-month average and at least $300 delta`, 2, urgency, 0.75, `${category} spend is materially above the trailing three-month average.`, 'Review the source transactions and confirm whether the step-up is intentional or recurring.', `This month’s ${category.toLowerCase()} spend is ${(current / average).toFixed(1)}× the trailing average; the rule does not infer why.`))
      }
    })
  })
  return findings
}

export function findOwnerPayPatterns(transactions: Transaction[]): Finding[] {
  const events = transactions.filter((txn) => txn.category === 'Owner Pay').sort((a, b) => a.date.localeCompare(b.date))
  const findings: Finding[] = []
  for (let index = 1; index < events.length; index += 1) {
    const gap = daysBetween(events[index - 1].date, events[index].date)
    if (gap > 45) {
      findings.push(ruleBase('owner-pay', events[index].date, [events[index - 1], events[index]], `${gap} days between owner-pay events`, 'More than 45 days between events', 2, 3, 0.75, `Owner-pay activity has a ${gap}-day gap between events.`, 'Discuss the pattern with your CPA; this demo does not assess reasonable compensation.', 'The pattern rule describes timing only; it is not a reasonable-compensation determination.'))
    }
  }
  return findings
}

export function findAmbiguousTransactions(transactions: Transaction[]): Finding[] {
  return transactions.filter((txn) => txn.category === 'Uncategorized' && txn.amountCents < 0 && Math.abs(txn.amountCents) > 5000).map((txn) => ruleBase('ambiguous', txn.date, [txn], `${cents(Math.abs(txn.amountCents))} with no category match`, 'Uncategorized outflow greater than $50', 1, 2, 0.5, `${txn.description} did not match a merchant pattern and needs human review.`, 'Open the transaction and assign a category if you recognize the source.', 'The classification engine left this transaction uncategorized because no deterministic pattern matched.'))
}

export function findReserveLags(transactions: Transaction[]): Finding[] {
  const revenue = transactions.filter((txn) => txn.category === 'Revenue' && txn.amountCents > 0)
  const reserves = transactions.filter((txn) => txn.category === 'Tax Reserve' && txn.amountCents < 0)
  return revenue.filter((income) => {
    const hasReserve = reserves.some((reserve) => reserve.date >= income.date && daysBetween(income.date, reserve.date) <= 10)
    return income.amountCents >= 180000 && !hasReserve
  }).slice(-2).map((income) => ruleBase('reserve-lag', income.date, [income], `${cents(income.amountCents)} receipt with no linked transfer`, 'A reserve transfer within 10 calendar days of a receipt', 3, 2, 0.75, `A ${cents(income.amountCents)} receipt has no reserve transfer within ten days in the demo ledger.`, 'Review whether a reserve transfer belongs with this receipt; do not treat this as a tax calculation.', 'The rule checks timing between a revenue receipt and a demo reserve transfer; it does not estimate liability.'))
}

export function findRoundNumberTransactions(transactions: Transaction[]): Finding[] {
  return expenses(transactions).filter((txn) => Math.abs(txn.amountCents) > 50000 && Math.abs(txn.amountCents) % 10000 === 0).map((txn) => {
    const age = daysBetween(txn.date, DEMO_DATE)
    const urgency = age <= 31 ? 3 : age <= 62 ? 2 : 1
    return ruleBase('round-number', txn.date, [txn], `${cents(Math.abs(txn.amountCents))} is an exact $100 multiple`, 'Expense greater than $500 with an exact $100 multiple', 2, urgency, 0.75, `${txn.description} is an exact round-dollar outflow.`, 'Open the source entry and confirm the amount and category are intentional.', 'The round-number rule is a review prompt only; it does not infer fraud, error, or personal use.')
  })
}

export function buildFindings(transactions: Transaction[], multiplier: number): Finding[] {
  return [
    ...findDuplicateTransactions(transactions),
    ...findCategorySpikes(transactions, multiplier),
    ...findOwnerPayPatterns(transactions),
    ...findAmbiguousTransactions(transactions),
    ...findReserveLags(transactions),
    ...findRoundNumberTransactions(transactions),
  ].sort((a, b) => b.score - a.score || b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
}

export function buildActions(findings: Finding[]): Finding[] {
  return [...findings].sort((a, b) => b.score - a.score || b.date.localeCompare(a.date) || a.id.localeCompare(b.id)).slice(0, 3)
}

export function calculateTaxSetAside(transactions: Transaction[], rate: number): { netIncomeCents: number; setAsideCents: number } {
  const revenue = transactions.filter((txn) => txn.amountCents > 0).reduce((sum, txn) => sum + txn.amountCents, 0)
  const deductible = transactions.filter((txn) => txn.amountCents < 0 && !['Owner Pay', 'Tax Reserve'].includes(txn.category)).reduce((sum, txn) => sum + Math.abs(txn.amountCents), 0)
  const netIncomeCents = Math.max(0, revenue - deductible)
  return { netIncomeCents, setAsideCents: Math.round(netIncomeCents * rate) }
}

export function calculateHealth(findings: Finding[], dismissedFindingIds: string[]) {
  const active = findings.filter((finding) => !dismissedFindingIds.includes(finding.id))
  return { activeCount: active.length, totalCount: findings.length, attentionScore: active.reduce((sum, finding) => sum + finding.score, 0), asOf: DEMO_DATE }
}
