import { database } from '../database/db'
import type { TrackerDatabase } from '../database/db'
import type { ApplicantProfile, StoredApplicantProfile } from '../types/records'
import { fields, toDraft, validateProfile } from '../features/profile/profileFields'
import { optionalText } from '../utils/recordValidation'
import { precedesCalendarDate } from '../utils/calendarDate'
import { RecordError } from './recordErrors'
import { assertStoredApplication, assertStoredProfile } from './storedRecords'
import type { ProfileDraft, ProfileErrors } from '../features/profile/profileFields'

export class ActiveProfileExistsError extends Error {}
export class ProfileValidationError extends Error {
  readonly fields: ProfileErrors

  constructor(fields: ProfileErrors) {
    super('Invalid applicant profile')
    this.fields = fields
  }
}

function readProfile(record: StoredApplicantProfile): ApplicantProfile {
  return { ...record, ...toDraft({ ...record, firstName: record.firstName ?? '', lastName: record.lastName ?? '' }) }
}

function checkedDetails(draft: ProfileDraft) {
  const details = toDraft(draft)
  for (const field of fields) details[field] = optionalText(details[field]) ?? ''
  const errors = validateProfile(details)
  if (Object.keys(errors).length) throw new ProfileValidationError(errors)
  return details
}

export function createProfileRepository(db: TrackerDatabase) {
  return {
    async getActive() {
      const record = await db.profiles.orderBy('id').first()
      if (!record) return null
      assertStoredProfile(record)
      return readProfile(record)
    },

    async create(draft: ProfileDraft): Promise<ApplicantProfile> {
      const details = checkedDetails(draft)
      return db.transaction('rw', db.profiles, async () => {
        if (await db.profiles.orderBy('id').first()) throw new ActiveProfileExistsError()
        const now = new Date().toISOString()
        const record = { ...details, id: crypto.randomUUID(), createdAt: now, updatedAt: now, revision: crypto.randomUUID() }
        await db.profiles.add(record)
        return record
      })
    },

    async update(id: string, draft: ProfileDraft, expectedRevision: string | undefined): Promise<ApplicantProfile> {
      const details = checkedDetails(draft)
      return db.transaction('rw', db.profiles, db.applications, async () => {
        const previous = await db.profiles.get(id)
        if (!previous) throw new RecordError('missingRecord', 'Applicant profile unavailable')
        assertStoredProfile(previous)
        if (previous.revision !== expectedRevision) throw new RecordError('conflict', 'Profile changed')
        const related = await db.applications.where('applicantId').equals(id).toArray()
        for (const application of related) {
          assertStoredApplication(application)
          if (application.submittedDate && precedesCalendarDate(application.submittedDate, details.permanentResidentSince)) {
            throw new RecordError('residenceConflict', 'Residency date follows application submission')
          }
        }
        const record = { ...previous, ...details, updatedAt: new Date().toISOString(), revision: crypto.randomUUID() }
        await db.profiles.put(record)
        return record
      })
    },
  }
}

export const profiles = createProfileRepository(database)
