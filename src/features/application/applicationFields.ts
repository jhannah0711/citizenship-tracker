import { applicationStatuses, applicationTypes } from '../../types/records'
import type { ApplicationDetails } from '../../types/records'
import { isCalendarDate, localCalendarDate } from '../../utils/calendarDate'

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

export function validateApplication(draft: ApplicationDraft, residenceDate?: string, now = new Date()): ApplicationErrors {
  const errors: ApplicationErrors = {}
  if (!applicationTypes.some(type => type === draft.applicationType)) errors.applicationType = 'invalidType'
  if (!applicationStatuses.some(status => status === draft.status)) errors.status = 'invalidStatus'

  const { targetApplicationDate, submittedDate, status } = draft
  if (targetApplicationDate && !isCalendarDate(targetApplicationDate)) errors.targetApplicationDate = 'invalidDate'
  if (!submittedDate) {
    if (['submitted', 'in_progress', 'completed'].includes(status)) errors.submittedDate = 'submittedRequired'
  } else if (!isCalendarDate(submittedDate)) {
    errors.submittedDate = 'invalidDate'
  } else if (submittedDate > localCalendarDate(now)) {
    errors.submittedDate = 'futureDate'
  } else if (residenceDate && submittedDate < residenceDate) {
    errors.submittedDate = 'beforeResidence'
  }

  return errors
}
