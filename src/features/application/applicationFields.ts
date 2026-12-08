import { optionalText } from '../../utils/recordValidation'
import { applicationStatuses, applicationTypes } from '../../types/records'
import type { ApplicationDetails } from '../../types/records'
import { calendarDateError, localCalendarDate, precedesCalendarDate } from '../../utils/calendarDate'

export type ApplicationField = keyof ApplicationDetails
export type ApplicationDraft = Record<ApplicationField, string>
export type ApplicationErrors = Partial<Record<ApplicationField,
  'invalidType' | 'invalidStatus' | 'invalidDate' | 'submittedRequired' | 'futureDate' | 'beforeResidence'>>

export const optionalFields = ['targetApplicationDate', 'submittedDate', 'applicationNumber', 'uci', 'notes'] as const

export function toApplicationDraft(record?: Partial<ApplicationDetails>): ApplicationDraft {
  return {
    applicationType: record?.applicationType ?? 'adult_grant',
    status: record?.status ?? 'draft',
    targetApplicationDate: record?.targetApplicationDate ?? '',
    submittedDate: record?.submittedDate ?? '',
    applicationNumber: record?.applicationNumber ?? '',
    uci: record?.uci ?? '',
    notes: record?.notes ?? '',
  }
}

export function normalizeApplication(draft: ApplicationDraft): ApplicationDraft {
  const normalized = { ...draft }
  for (const field of optionalFields) normalized[field] = optionalText(draft[field]) ?? ''
  return normalized
}

export function isApplicationType(value: unknown): value is ApplicationDetails['applicationType'] {
  return applicationTypes.some(type => type === value)
}

export function isApplicationStatus(value: unknown): value is ApplicationDetails['status'] {
  return applicationStatuses.some(status => status === value)
}

export function validateApplication(draft: ApplicationDraft, residenceDate?: string, now = new Date()): ApplicationErrors {
  const errors: ApplicationErrors = {}
  if (!isApplicationType(draft.applicationType)) errors.applicationType = 'invalidType'
  if (!isApplicationStatus(draft.status)) errors.status = 'invalidStatus'

  const { targetApplicationDate, submittedDate, status } = normalizeApplication(draft)
  if (targetApplicationDate) errors.targetApplicationDate = calendarDateError(targetApplicationDate)
  if (submittedDate) {
    errors.submittedDate = calendarDateError(submittedDate, localCalendarDate(now)) ??
      (precedesCalendarDate(submittedDate, residenceDate) ? 'beforeResidence' : undefined)
  } else if (['submitted', 'in_progress', 'completed'].includes(status)) {
    errors.submittedDate = 'submittedRequired'
  }
  if (!errors.targetApplicationDate) delete errors.targetApplicationDate
  if (!errors.submittedDate) delete errors.submittedDate
  return errors
}
