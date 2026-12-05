import { database } from '../database/db'
import type { TrackerDatabase } from '../database/db'
import type { ApplicantProfile, StoredApplicantProfile } from '../types/records'
import { toDraft, validateProfile } from '../features/profile/profileFields'
import type { ProfileDraft } from '../features/profile/profileFields'

export class ActiveProfileExistsError extends Error {}

function readProfile(record: StoredApplicantProfile): ApplicantProfile {
  return { ...toDraft(), ...record }
}

function checkedDetails(draft: ProfileDraft) {
  if (Object.keys(validateProfile(draft)).length) throw new Error('Invalid applicant profile')
  const details = toDraft(draft)
  details.firstName = details.firstName.trim()
  details.lastName = details.lastName.trim()
  return details
}

export function createProfileRepository(db: TrackerDatabase) {
  return {
    async getActive() {
      const record = await db.profiles.orderBy('id').first()
      return record ? readProfile(record) : null
    },

    async create(draft: ProfileDraft): Promise<ApplicantProfile> {
      const details = checkedDetails(draft)
      return db.transaction('rw', db.profiles, async () => {
        if (await db.profiles.orderBy('id').first()) throw new ActiveProfileExistsError()
        const now = new Date().toISOString()
        const record = { ...details, id: crypto.randomUUID(), createdAt: now, updatedAt: now }
        await db.profiles.add(record)
        return record
      })
    },

    async update(id: string, draft: ProfileDraft): Promise<ApplicantProfile> {
      const details = checkedDetails(draft)
      return db.transaction('rw', db.profiles, async () => {
        const previous = await db.profiles.get(id)
        if (!previous) throw new Error('Applicant profile unavailable')
        const record = { ...previous, ...details, updatedAt: new Date().toISOString() }
        await db.profiles.put(record)
        return record
      })
    },
  }
}

export const profiles = createProfileRepository(database)
