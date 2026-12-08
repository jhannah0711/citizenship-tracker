import type { ApplicantProfile, Application } from '../../types/records'
import { isCalendarDate } from '../../utils/calendarDate'

const actions = {
  draft: 'draft', preparing: 'preparing', ready_to_submit: 'ready',
  submitted: 'active', in_progress: 'active', completed: 'completed',
  withdrawn: 'final', refused: 'final',
} as const satisfies Record<Application['status'], string>

export function calendarDaysUntil(today: string, target?: string) {
  if (!target || !isCalendarDate(target) || !isCalendarDate(today)) return null
  // Encode calendar labels at UTC midnight so elapsed hours on a local DST day do not affect the result.
  return (Date.parse(target) - Date.parse(today)) / 86_400_000
}

export function deriveDashboard(applicant: ApplicantProfile | null, record: Application | null, today: string) {
  const application = applicant && record?.applicantId === applicant.id ? record : null
  const submitted = application?.submittedDate
  const submittedDate = submitted && isCalendarDate(submitted) ? submitted : undefined
  const target = application?.targetApplicationDate
  const targetDate = target && isCalendarDate(target) ? target : undefined
  const status = application?.status
  const terminal = status === 'completed' || status === 'withdrawn' || status === 'refused'
  const submissionRecorded = status === 'submitted' || status === 'in_progress' || Boolean(submittedDate && submittedDate <= today)
  return {
    application, submittedDate, targetDate,
    timing: terminal ? 'terminal' : submissionRecorded ? 'submitted' : 'target',
    days: terminal || submissionRecorded ? null : calendarDaysUntil(today, targetDate),
    action: !applicant ? 'profile' : !application ? 'application' : actions[application.status],
  } as const
}
