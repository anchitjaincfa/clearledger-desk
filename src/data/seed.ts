import type { SeedData, Transaction } from '../types'

const account = 'Business Checking ••1234'

const transaction = (
  id: string,
  date: string,
  description: string,
  amountCents: number,
  category: Transaction['category'],
  confidence = 1,
  mappingReason = 'Matched a deterministic merchant pattern',
): Transaction => ({
  id,
  date,
  description,
  amountCents,
  account,
  category,
  confidence,
  mappingReason,
  source: 'synthetic',
})

const monthlyRevenue: Array<[string, number]> = [
  ['2025-08-05', 1600000], ['2025-09-05', 1800000], ['2025-10-06', 1900000],
  ['2025-11-05', 1700000], ['2025-12-05', 2100000], ['2026-01-06', 1900000],
  ['2026-02-05', 1850000], ['2026-03-05', 2150000], ['2026-04-06', 2000000],
  ['2026-05-05', 2300000], ['2026-06-05', 2200000], ['2026-07-06', 2500000],
]

const revenueTransactions = monthlyRevenue.map(([date, amount], index) =>
  transaction(`txn_rev_${String(index + 1).padStart(2, '0')}`, date, index % 3 === 0 ? 'Stripe Payout · Retainer' : 'ACH Deposit · Client Retainer', amount, 'Revenue'),
)

const recurring = [
  transaction('txn_saas_01', '2025-08-12', 'Figma Team', -18000, 'SaaS'),
  transaction('txn_saas_02', '2025-09-12', 'Figma Team', -18000, 'SaaS'),
  transaction('txn_saas_03', '2025-10-12', 'Figma Team', -18000, 'SaaS'),
  transaction('txn_saas_04', '2025-11-12', 'Figma Team', -18000, 'SaaS'),
  transaction('txn_saas_05', '2025-12-12', 'Figma Team', -18000, 'SaaS'),
  transaction('txn_saas_06', '2026-01-12', 'Figma Team', -18000, 'SaaS'),
  transaction('txn_saas_07', '2026-02-12', 'Figma Team', -18000, 'SaaS'),
  transaction('txn_saas_08', '2026-03-12', 'Figma Team', -18000, 'SaaS'),
  transaction('txn_saas_09', '2026-04-04', 'Acme Software Subscription', -47500, 'SaaS'),
  transaction('txn_saas_10', '2026-04-05', 'Acme Software Subscription', -47500, 'SaaS'),
  transaction('txn_saas_11', '2026-04-21', 'Acme Software Subscription', -47500, 'SaaS'),
  transaction('txn_saas_12', '2026-05-07', 'Figma Team', -195000, 'SaaS'),
  transaction('txn_saas_13', '2026-05-08', 'Notion Workspace', -80000, 'SaaS'),
  transaction('txn_saas_14', '2026-05-19', 'Adobe Creative Cloud', -62000, 'SaaS'),
  transaction('txn_saas_15', '2026-06-12', 'Figma Team', -18000, 'SaaS'),
  transaction('txn_saas_16', '2026-07-12', 'Figma Team', -18000, 'SaaS'),
  transaction('txn_con_01', '2025-08-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
  transaction('txn_con_02', '2025-09-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
  transaction('txn_con_03', '2025-10-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
  transaction('txn_con_04', '2025-11-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
  transaction('txn_con_05', '2025-12-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
  transaction('txn_con_06', '2026-01-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
  transaction('txn_con_07', '2026-02-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
  transaction('txn_con_08', '2026-03-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
  transaction('txn_con_09', '2026-04-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
  transaction('txn_con_10', '2026-05-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
  transaction('txn_con_11', '2026-06-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
  transaction('txn_con_12', '2026-07-20', 'Contractor · Rhea Design', -125000, 'Contractors'),
]

const otherExpenses = [
  transaction('txn_travel_01', '2025-09-18', 'Delta Air Lines · client workshop', -84900, 'Travel'),
  transaction('txn_travel_02', '2026-03-02', 'Delta Air Lines · refund', 42450, 'Travel'),
  transaction('txn_home_01', '2025-10-25', 'WeWork · day pass', -6500, 'Home Office'),
  transaction('txn_home_02', '2026-01-25', 'WeWork · day pass', -6500, 'Home Office'),
  transaction('txn_fee_01', '2025-08-31', 'Mercury monthly account fee', -2500, 'Bank Fees'),
  transaction('txn_fee_02', '2026-02-28', 'Mercury monthly account fee', -2500, 'Bank Fees'),
  transaction('txn_round_01', '2026-05-14', 'Equipment deposit · standing desk', -800000, 'Home Office'),
  transaction('txn_round_02', '2026-06-14', 'Annual insurance premium', -90000, 'Home Office'),
  transaction('txn_amb_01', '2026-05-21', 'Transfer 8831', -92000, 'Uncategorized', 0.42, 'No merchant pattern matched; manual review requested'),
  transaction('txn_amb_02', '2026-06-21', 'Transfer 8831', -4200, 'Uncategorized', 0.42, 'Below the finding threshold; retained as a near-miss'),
  transaction('txn_round_03', '2026-06-28', 'Client thank-you supplies', -50000, 'Home Office'),
]

const ownerPay = [
  transaction('txn_owner_01', '2025-09-15', 'Owner distribution · Dana Kim', -200000, 'Owner Pay'),
  transaction('txn_owner_02', '2025-12-22', 'Owner distribution · Dana Kim', -1400000, 'Owner Pay'),
  transaction('txn_owner_03', '2026-02-15', 'Owner distribution · Dana Kim', -350000, 'Owner Pay'),
  transaction('txn_owner_04', '2026-04-10', 'Owner distribution · Dana Kim', -250000, 'Owner Pay'),
  transaction('txn_owner_05', '2026-05-25', 'Owner distribution · Dana Kim', -450000, 'Owner Pay'),
]

const reserves = [
  transaction('txn_reserve_01', '2025-09-12', 'Transfer · tax reserve', -300000, 'Tax Reserve'),
  transaction('txn_reserve_02', '2025-12-29', 'Transfer · tax reserve', -350000, 'Tax Reserve'),
  transaction('txn_reserve_03', '2026-02-13', 'Transfer · tax reserve', -300000, 'Tax Reserve'),
  transaction('txn_reserve_04', '2026-04-18', 'Transfer · tax reserve', -325000, 'Tax Reserve'),
]

export const seedData: SeedData = {
  company: {
    name: 'Kim Strategy Group',
    owner: 'Dana Kim',
    entityType: 'S-Corp',
    industry: 'Solo management consulting',
    periodStart: '2025-08-01',
    periodEnd: '2026-07-31',
    account,
  },
  transactions: [...revenueTransactions, ...recurring, ...otherExpenses, ...ownerPay, ...reserves]
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)),
}

export const defaultAssumptions = {
  taxSetAsideRate: 0.25,
  spikeThresholdMultiplier: 1.5,
}
