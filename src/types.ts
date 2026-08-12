export type Category =
  | 'Revenue'
  | 'SaaS'
  | 'Contractors'
  | 'Travel'
  | 'Home Office'
  | 'Owner Pay'
  | 'Tax Reserve'
  | 'Bank Fees'
  | 'Uncategorized'

export type FindingKind =
  | 'duplicate'
  | 'category-spike'
  | 'owner-pay'
  | 'ambiguous'
  | 'reserve-lag'
  | 'round-number'

export type Transaction = {
  id: string
  date: string
  description: string
  amountCents: number
  account: string
  category: Category
  confidence: number
  mappingReason: string
  source: 'synthetic'
}

export type Finding = {
  id: string
  kind: FindingKind
  title: string
  description: string
  rule: string
  threshold: string
  actual: string
  transactionIds: string[]
  date: string
  impact: 1 | 2 | 3
  urgency: 1 | 2 | 3
  confidence: 0.5 | 0.75 | 1
  score: number
  suggestedNextStep: string
  narrative: string
}

export type Action = {
  id: string
  title: string
  description: string
  sourceFindingId: string
  impactCents: number
  impact: 1 | 2 | 3
  urgency: 1 | 2 | 3
  confidence: 0.5 | 0.75 | 1
  score: number
  rationale: string
}

export type AuditEntry = {
  id: string
  type: 'load' | 'complete' | 'dismiss' | 'assumption' | 'reset'
  label: string
  detail: string
  timestamp: string
}

export type SeedData = {
  company: {
    name: string
    owner: string
    entityType: string
    industry: string
    periodStart: string
    periodEnd: string
    account: string
  }
  transactions: Transaction[]
}

export type Assumptions = {
  taxSetAsideRate: number
  spikeThresholdMultiplier: number
}

export type PersistedState = {
  schemaVersion: 1
  loaded: boolean
  completedActionIds: string[]
  dismissedFindingIds: string[]
  assumptions: Assumptions
  auditLog: AuditEntry[]
}

export const DEMO_DATE = '2026-08-11'
export const STORAGE_KEY = 'clearledger_desk_v1'
