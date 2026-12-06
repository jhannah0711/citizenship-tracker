import { database } from '../database/db'
import type { TrackerDatabase } from '../database/db'
import type { Application, ApplicationDetails, StoredApplication } from '../types/records'
import { optionalFields, validateApplication } from '../features/application/applicationFields'
import type { ApplicationDraft, ApplicationErrors } from '../features/application/applicationFields'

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

  async function checkedDetails(applicantId: string, draft: ApplicationDraft): Promise<ApplicationDetails> {
    const applicant = applicantId && await db.profiles.get(applicantId)
    if (!applicant) throw new MissingApplicantError()
    const errors = validateApplication(draft, applicant.permanentResidentSince)
    if (Object.keys(errors).length) throw new ApplicationValidationError(errors)
    const details: ApplicationDetails = {
      applicationType: draft.applicationType as ApplicationDetails['applicationType'],
      status: draft.status as ApplicationDetails['status'],
    }
    for (const field of optionalFields) details[field] = draft[field].trim() || undefined
    return details
  }

  return {
    async getActive(applicantId: string) {
      const record = await forApplicant(applicantId).first()
      return record ? readApplication(record) : null
    },

    create(applicantId: string, draft: ApplicationDraft) {
      return db.transaction('rw', db.profiles, db.applications, async () => {
        const details = await checkedDetails(applicantId, draft)
        if (await forApplicant(applicantId).first()) throw new ActiveApplicationExistsError()
        const now = new Date().toISOString()
        const record = { ...details, applicantId, id: crypto.randomUUID(), createdAt: now, updatedAt: now }
        await db.applications.add(record)
        return record
      })
    },

    update(id: string, applicantId: string, draft: ApplicationDraft) {
      return db.transaction('rw', db.profiles, db.applications, async () => {
        const details = await checkedDetails(applicantId, draft)
        const previous = await db.applications.get(id)
        if (!previous || previous.applicantId !== applicantId) throw new Error('Application unavailable')
        const record = { ...previous, ...details, updatedAt: new Date().toISOString() }
        await db.applications.put(record)
        return record
      })
    },
  }
}

export const applications = createApplicationRepository(database)
