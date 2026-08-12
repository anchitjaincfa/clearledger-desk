import { describe, expect, it } from 'vitest'
import { seedData, defaultAssumptions } from '../data/seed'
import { classifyTransaction } from './category'
import { buildFindings, calculateTaxSetAside, findAmbiguousTransactions, findDuplicateTransactions, findRoundNumberTransactions } from './rules'

describe('ClearLedger deterministic engine', () => {
  it('keeps the seed entirely in integer cents and reconciles revenue', () => {
    expect(seedData.transactions.every((txn) => Number.isInteger(txn.amountCents))).toBe(true)
    expect(seedData.transactions.filter((txn) => txn.category === 'Revenue').reduce((sum, txn) => sum + txn.amountCents, 0)).toBe(24000000)
  })

  it('maps known merchants and leaves unknown descriptions explicit', () => {
    expect(classifyTransaction({ description: 'Figma Team', amountCents: -18000 }).category).toBe('SaaS')
    expect(classifyTransaction({ description: 'Mystery Transfer 8831', amountCents: -92000 }).category).toBe('Uncategorized')
    expect(classifyTransaction({ description: 'Stripe processing fee', amountCents: -2500 }).category).toBe('Uncategorized')
    expect(classifyTransaction({ description: 'Notion refund', amountCents: 1800 }).category).toBe('SaaS')
    seedData.transactions.forEach((txn) => expect(classifyTransaction(txn).category, txn.id).toBe(txn.category))
  })

  it('finds duplicate payments but not the three-week-later near miss', () => {
    const findings = findDuplicateTransactions(seedData.transactions)
    expect(findings.some((finding) => finding.transactionIds.includes('txn_saas_09') && finding.transactionIds.includes('txn_saas_10'))).toBe(true)
    expect(findings.some((finding) => finding.transactionIds.includes('txn_saas_11'))).toBe(false)
  })

  it('finds the explicit category spike and all core rule families', () => {
    const findings = buildFindings(seedData.transactions, defaultAssumptions.spikeThresholdMultiplier)
    expect(findings.some((finding) => finding.kind === 'category-spike')).toBe(true)
    expect(new Set(findings.map((finding) => finding.kind))).toEqual(new Set(['duplicate', 'category-spike', 'owner-pay', 'ambiguous', 'reserve-lag', 'round-number']))
  })

  it('shows the near-miss boundaries clearly', () => {
    const ambiguous = findAmbiguousTransactions(seedData.transactions)
    const rounds = findRoundNumberTransactions(seedData.transactions)
    expect(ambiguous.some((finding) => finding.transactionIds.includes('txn_amb_01'))).toBe(true)
    expect(ambiguous.some((finding) => finding.transactionIds.includes('txn_amb_02'))).toBe(false)
    expect(rounds.some((finding) => finding.transactionIds.includes('txn_round_01'))).toBe(true)
    expect(rounds.some((finding) => finding.transactionIds.includes('txn_round_03'))).toBe(false)
  })

  it('calculates the illustrative tax set-aside in code, not via copy', () => {
    const result = calculateTaxSetAside(seedData.transactions, 0.25)
    expect(result.netIncomeCents).toBeGreaterThan(0)
    expect(result.setAsideCents).toBe(Math.round(result.netIncomeCents * 0.25))
    const withoutRefund = calculateTaxSetAside(seedData.transactions.filter((txn) => txn.id !== 'txn_travel_02'), 0.25)
    expect(result.netIncomeCents - withoutRefund.netIncomeCents).toBe(42450)
  })
})
