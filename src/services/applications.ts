import { database } from '../database/db'
import type { TrackerDatabase } from '../database/db'
import type { Application, ApplicationDetails, StoredApplication } from '../types/records'
import { normalizeApplication, optionalFields, validateApplication } from '../features/application/applicationFields'
import type { ApplicationDraft, ApplicationErrors } from '../features/application/applicationFields'

import { isRecordId } from '../utils/recordValidation'
import { RecordError } from './recordErrors'
import { assertStoredApplication, assertStoredProfile } from './storedRecords'

export class MissingApplicantError extends Error {}
export class ActiveApplicationExistsError extends Error {}
export class ApplicationValidationError extends Error {
  readonly fields: ApplicationErrors

  constructor(fields: ApplicationErrors) {
    super('Invalid application details')
    this.fields = fields
  }
}

function readApplication(record: StoredApplication): Application {
  return { ...record, applicationType: record.applicationType ?? 'adult_grant', status: record.status ?? 'draft' }
}

export function createApplicationRepository(db: TrackerDatabase) {
  const forApplicant = (id: string) => db.applications.where('applicantId').equals(id)

  async function requireApplicant(applicantId: string) {
    const applicant = isRecordId(applicantId) && await db.profiles.get(applicantId)
    if (!applicant) throw new MissingApplicantError()
    assertStoredProfile(applicant)
    return applicant
  }

  async function checkedDetails(applicantId: string, draft: ApplicationDraft): Promise<ApplicationDetails> {
    const applicant = await requireApplicant(applicantId)
    draft = normalizeApplication(draft)
    const errors = validateApplication(draft, applicant.permanentResidentSince)
    if (Object.keys(errors).length) throw new ApplicationValidationError(errors)
    const details: ApplicationDetails = {
      applicationType: draft.applicationType as ApplicationDetails['applicationType'],
      status: draft.status as ApplicationDetails['status'],
    }
    for (const field of optionalFields) details[field] = draft[field] || undefined
    return details
  }

  return {
    async getActive(applicantId: string) {
      return db.transaction('r', db.profiles, db.applications, async () => {
        const records = await forApplicant(applicantId).limit(2).toArray()
        if (!records.length) return null
        if (records.length > 1) throw new RecordError('invalidRecord', 'Multiple stored applications')
        const [record] = records
        assertStoredApplication(record)
        if (!await db.profiles.get(applicantId)) throw new RecordError('invalidRecord', 'Orphan application')
        return readApplication(record)
      })
    },

    create(applicantId: string, draft: ApplicationDraft) {
      return db.transaction('rw', db.profiles, db.applications, async () => {
        const details = await checkedDetails(applicantId, draft)
        if (await forApplicant(applicantId).first()) throw new ActiveApplicationExistsError()
        const now = new Date().toISOString()
        const record = { ...details, applicantId, id: crypto.randomUUID(), createdAt: now, updatedAt: now, revision: crypto.randomUUID() }
        await db.applications.add(record)
        return record
      })
    },

    update(id: string, applicantId: string, draft: ApplicationDraft, expectedRevision: string | undefined) {
      return db.transaction('rw', db.profiles, db.applications, async () => {
        const details = await checkedDetails(applicantId, draft)
        const previous = await db.applications.get(id)
        if (!previous || previous.applicantId !== applicantId) throw new RecordError('missingRecord', 'Application unavailable')
        assertStoredApplication(previous)
        if (previous.revision !== expectedRevision) throw new RecordError('conflict', 'Application changed')
        if (await forApplicant(applicantId).limit(2).count() > 1) {
          throw new RecordError('invalidRecord', 'Multiple stored applications')
        }
        const record = { ...previous, ...details, updatedAt: new Date().toISOString(), revision: crypto.randomUUID() }
        await db.applications.put(record)
        return record
      })
    },
  }
}

export const applications = createApplicationRepository(database)
