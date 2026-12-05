import { useLiveQuery } from 'dexie-react-hooks'
import { profiles } from '../../services/profiles'

export function useActiveProfile() {
  return useLiveQuery(async () => {
    try {
      return { profile: await profiles.getActive(), failed: false } as const
    } catch {
      return { profile: null, failed: true } as const
    }
  }, [])
}
