import { fields, profileFields, toDraft, validateProfile } from '../features/profile/profileFields'
import { isApplicationStatus, isApplicationType, optionalFields, toApplicationDraft, validateApplication } from '../features/application/applicationFields'
import { hasRecordMetadata, isOptionalDate, isOptionalText, isRecord, isRecordId } from '../utils/recordValidation'
import type { StoredApplicantProfile, StoredApplication } from '../types/records'
import { RecordError } from './recordErrors'

export function isStoredProfile(value: unknown): value is StoredApplicantProfile {
  if (!isRecord(value) || !hasRecordMetadata(value)) return false
  if (!fields.every(field => (profileFields[field] === 'date' ? isOptionalDate : isOptionalText)(value[field]))) return false
  const profile = value as unknown as StoredApplicantProfile
  const errors = validateProfile(toDraft({ ...profile, firstName: profile.firstName ?? '', lastName: profile.lastName ?? '' }))
  // Older metadata-only records can be opened and completed in the editor.
  if (profile.firstName === undefined && profile.lastName === undefined && profile.revision === undefined) {
    delete errors.firstName
    delete errors.lastName
  }
  return !Object.keys(errors).length
}

export function isStoredApplication(value: unknown): value is StoredApplication {
  if (!isRecord(value) || !hasRecordMetadata(value) || !isRecordId(value.applicantId)) return false
  const legacy = value.applicationType === undefined && value.status === undefined && value.revision === undefined
  if (!legacy && (!isApplicationType(value.applicationType) || !isApplicationStatus(value.status))) return false
  if (!isOptionalDate(value.targetApplicationDate) || !isOptionalDate(value.submittedDate)) return false
  if (!optionalFields.every(field => isOptionalText(value[field]))) return false
  return !Object.keys(validateApplication(toApplicationDraft(value as unknown as StoredApplication))).length
}

export function assertStoredProfile(value: unknown): asserts value is StoredApplicantProfile {
  if (!isStoredProfile(value)) throw new RecordError('invalidRecord', 'Invalid stored profile')
}

export function assertStoredApplication(value: unknown): asserts value is StoredApplication {
  if (!isStoredApplication(value)) throw new RecordError('invalidRecord', 'Invalid stored application')
}
