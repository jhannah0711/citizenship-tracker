import { calendarDateError, localCalendarDate, precedesCalendarDate } from '../../utils/calendarDate'
import { optionalText } from '../../utils/recordValidation'
import type { ApplicantDetails } from '../../types/records'

export const provinceCodes = [
  'AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT',
] as const

export const profileFields = {
  firstName: 'text',
  lastName: 'text',
  dateOfBirth: 'date',
  countryOfCitizenship: 'text',
  permanentResidentSince: 'date',
  firstArrivalDate: 'date',
  province: 'select',
  city: 'text',
  notes: 'textarea',
} as const satisfies Record<keyof ApplicantDetails, string>

export type ProfileField = keyof ApplicantDetails
export const fields = Object.keys(profileFields) as ProfileField[]
export type ProfileDraft = Record<ProfileField, string>
export type ProfileErrors = Partial<Record<ProfileField,
  'required' | 'invalidDate' | 'futureDate' | 'beforeBirth' | 'invalidProvince' | 'afterSubmission'>>

export function toDraft(details?: ApplicantDetails): ProfileDraft {
  return {
    firstName: details?.firstName ?? '',
    lastName: details?.lastName ?? '',
    dateOfBirth: details?.dateOfBirth ?? '',
    countryOfCitizenship: details?.countryOfCitizenship ?? '',
    permanentResidentSince: details?.permanentResidentSince ?? '',
    firstArrivalDate: details?.firstArrivalDate ?? '',
    province: details?.province ?? '',
    city: details?.city ?? '',
    notes: details?.notes ?? '',
  }
}

export function validateProfile(draft: ProfileDraft, now = new Date()): ProfileErrors {
  const errors: ProfileErrors = {}
  const today = localCalendarDate(now)

  for (const field of ['firstName', 'lastName'] as const) {
    if (!optionalText(draft[field])) errors[field] = 'required'
  }

  for (const field of ['dateOfBirth', 'permanentResidentSince', 'firstArrivalDate'] as const) {
    const value = draft[field]
    if (!value) continue
    const error = calendarDateError(value, today)
    if (error) {
      errors[field] = error
    } else if (field !== 'dateOfBirth' && !errors.dateOfBirth && precedesCalendarDate(value, draft.dateOfBirth)) {
      errors[field] = 'beforeBirth'
    }
  }

  if (draft.province && !provinceCodes.some(code => code === draft.province)) errors.province = 'invalidProvince'
  return errors
}
