import { useEffect, useReducer, useState } from 'react'
import { readState, reduceState, storageAvailable, writeState, type Action, type StoreState } from './store'

export function useStore() {
  const [state, dispatch] = useReducer(reduceState, undefined, readState)
  const [persisted, setPersisted] = useState(() => storageAvailable())

  useEffect(() => {
    setPersisted(writeState(state))
  }, [state])

  return { state, dispatch, persisted }
}

export type { Action, StoreState }
