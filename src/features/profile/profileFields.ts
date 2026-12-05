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
  'required' | 'invalidDate' | 'futureDate' | 'beforeBirth' | 'invalidProvince'>>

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

function localCalendarDate(now: Date): string {
  const year = String(now.getFullYear()).padStart(4, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1]
}

export function validateProfile(draft: ProfileDraft, now = new Date()): ProfileErrors {
  const errors: ProfileErrors = {}
  const today = localCalendarDate(now)

  for (const field of ['firstName', 'lastName'] as const) {
    if (!draft[field].trim()) errors[field] = 'required'
  }

  for (const field of ['dateOfBirth', 'permanentResidentSince', 'firstArrivalDate'] as const) {
    const value = draft[field]
    if (!value) continue
    if (!isCalendarDate(value)) {
      errors[field] = 'invalidDate'
    } else if (value > today) {
      errors[field] = 'futureDate'
    } else if (field !== 'dateOfBirth' && draft.dateOfBirth && !errors.dateOfBirth && value < draft.dateOfBirth) {
      errors[field] = 'beforeBirth'
    }
  }

  if (draft.province && !provinceCodes.some(code => code === draft.province)) errors.province = 'invalidProvince'
  return errors
}
