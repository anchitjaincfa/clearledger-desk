import { defaultAssumptions, seedData } from '../data/seed'
import { DEMO_DATE, STORAGE_KEY, type AuditEntry, type Assumptions, type PersistedState } from '../types'

export type StoreState = PersistedState

const initialState = (): StoreState => ({
  schemaVersion: 1,
  loaded: false,
  completedActionIds: [],
  dismissedFindingIds: [],
  assumptions: { ...defaultAssumptions },
  auditLog: [],
})

const canUseStorage = () => {
  try {
    const probe = '__clearledger_probe__'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

export const storageAvailable = () => typeof window !== 'undefined' && canUseStorage()

export function readState(): StoreState {
  if (typeof window === 'undefined' || !canUseStorage()) return initialState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw) as StoreState
    if (
      parsed.schemaVersion !== 1 ||
      typeof parsed.loaded !== 'boolean' ||
      !Array.isArray(parsed.completedActionIds) ||
      !Array.isArray(parsed.dismissedFindingIds) ||
      !parsed.assumptions ||
      typeof parsed.assumptions.taxSetAsideRate !== 'number' ||
      typeof parsed.assumptions.spikeThresholdMultiplier !== 'number' ||
      !Array.isArray(parsed.auditLog)
    ) return initialState()
    return parsed
  } catch {
    return initialState()
  }
}

export function writeState(state: StoreState) {
  if (typeof window === 'undefined' || !canUseStorage()) return false
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

const entry = (id: string, type: AuditEntry['type'], label: string, detail: string): AuditEntry => ({
  id,
  type,
  label,
  detail,
  timestamp: DEMO_DATE,
})

export type Action =
  | { type: 'load' }
  | { type: 'complete'; id: string; title: string }
  | { type: 'dismiss'; id: string; title: string }
  | { type: 'assumption'; value: number }
  | { type: 'reset' }

export function reduceState(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case 'load':
      return state.loaded ? state : { ...state, loaded: true, auditLog: [...state.auditLog, entry('audit_load_01', 'load', 'Demo data loaded', 'Synthetic Kim Strategy Group snapshot loaded.')] }
    case 'complete':
      if (state.completedActionIds.includes(action.id)) return state
      return { ...state, completedActionIds: [...state.completedActionIds, action.id], auditLog: [...state.auditLog, entry(`audit_complete_${action.id}`, 'complete', 'Action marked reviewed', `${action.title} — demo state only.`)] }
    case 'dismiss':
      if (state.dismissedFindingIds.includes(action.id)) return state
      return { ...state, dismissedFindingIds: [...state.dismissedFindingIds, action.id], auditLog: [...state.auditLog, entry(`audit_dismiss_${action.id}`, 'dismiss', 'Finding dismissed', `${action.title} — no real record was changed.`)] }
    case 'assumption':
      return { ...state, assumptions: { ...state.assumptions, taxSetAsideRate: action.value }, auditLog: [...state.auditLog, entry(`audit_assumption_${state.auditLog.length + 1}`, 'assumption', 'Demo assumption edited', `Illustrative set-aside rate changed to ${Math.round(action.value * 100)}%.`)] }
    case 'reset':
      return { ...initialState(), loaded: true, auditLog: [entry('audit_reset_01', 'reset', 'Demo data reset', 'Synthetic data restored. No real records were affected.')] }
  }
}

export const seedTransactionCount = seedData.transactions.length
export const initialStoreState = initialState
export type { Assumptions }
