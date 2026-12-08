import { readErrorKey } from '../../services/recordErrors'
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { applications } from '../../services/applications'
import { profiles } from '../../services/profiles'
import type { ApplicantProfile, Application } from '../../types/records'

type Result = { attempt: number } & (
  { state: 'ready'; applicant: ApplicantProfile | null; application: Application | null } |
  { state: 'error'; errorKey: string }
)

export function useDashboardData() {
  const [attempt, setAttempt] = useState(0)
  const result = useLiveQuery(async (): Promise<Result> => {
    try {
      const applicant = await profiles.getActive()
      const application = applicant ? await applications.getActive(applicant.id) : null
      return { attempt, state: 'ready', applicant, application }
    } catch (error) {
      return { attempt, state: 'error', errorKey: readErrorKey(error, 'dashboard.readError') }
    }
  }, [attempt])

  return {
    result: result?.attempt === attempt ? result : undefined,
    retry: () => setAttempt(previous => previous + 1),
  }
}
