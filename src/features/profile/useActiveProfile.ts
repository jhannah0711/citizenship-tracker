import { readErrorKey } from '../../services/recordErrors'
import { useLiveQuery } from 'dexie-react-hooks'
import { profiles } from '../../services/profiles'

export function useActiveProfile() {
  return useLiveQuery(async () => {
    try {
      return { profile: await profiles.getActive(), failed: false } as const
    } catch (error) {
      return { profile: null, failed: true, errorKey: readErrorKey(error, 'profile.readError') } as const
    }
  }, [])
}
