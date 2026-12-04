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

export interface ApplicantProfile extends RecordMetadata {
  id: string
}

export interface Application extends RecordMetadata {
  id: string
  applicantId: string
}
