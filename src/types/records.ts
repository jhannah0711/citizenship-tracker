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
}

export type StoredApplicantProfile = Pick<ApplicantProfile, 'id' | 'createdAt' | 'updatedAt'> &
  Partial<ApplicantDetails>

export interface Application extends RecordMetadata {
  id: string
  applicantId: string
}
