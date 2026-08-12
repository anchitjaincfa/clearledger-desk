import { describe, expect, it } from 'vitest'
import { initialStoreState, reduceState } from './store'

describe('local demo state', () => {
  it('round-trips a load, review, and reset through the reducer', () => {
    const loaded = reduceState(initialStoreState(), { type: 'load' })
    const reviewed = reduceState(loaded, { type: 'complete', id: 'finding_1', title: 'Example finding' })
    const reset = reduceState(reviewed, { type: 'reset' })
    expect(loaded.loaded).toBe(true)
    expect(reviewed.completedActionIds).toEqual(['finding_1'])
    expect(reset.loaded).toBe(true)
    expect(reset.completedActionIds).toEqual([])
    expect(reset.auditLog.at(-1)?.type).toBe('reset')
  })
})
