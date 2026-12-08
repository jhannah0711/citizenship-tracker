export type Theme = 'light' | 'dark' | 'system'
export type Language = 'en' | 'ko'

interface RecordMetadata {
  createdAt: string
  updatedAt: string
}

export interface Settings extends RecordMetadata {
  id: 'preferences'
  theme: Theme
  language: Language
}

export interface ApplicantDetails {
  firstName: string
  lastName: string
  dateOfBirth?: string
  countryOfCitizenship?: string
  permanentResidentSince?: string
  firstArrivalDate?: string
  province?: string
  city?: string
  notes?: string
}

export interface ApplicantProfile extends ApplicantDetails, RecordMetadata {
  id: string
  revision?: string
}

export type StoredApplicantProfile = Pick<ApplicantProfile, 'id' | 'createdAt' | 'updatedAt' | 'revision'> &
  Partial<ApplicantDetails>

export const applicationTypes = ['adult_grant'] as const
export const applicationStatuses = [
  'draft', 'preparing', 'ready_to_submit', 'submitted', 'in_progress', 'completed', 'withdrawn', 'refused',
] as const

export interface ApplicationDetails {
  applicationType: typeof applicationTypes[number]
  status: typeof applicationStatuses[number]
  targetApplicationDate?: string
  submittedDate?: string
  applicationNumber?: string
  uci?: string
  notes?: string
}

export interface Application extends ApplicationDetails, RecordMetadata {
  id: string
  applicantId: string
  revision?: string
}

export type StoredApplication = Pick<Application, 'id' | 'applicantId' | 'createdAt' | 'updatedAt' | 'revision'> &
  Partial<ApplicationDetails>
