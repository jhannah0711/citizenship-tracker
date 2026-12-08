import { afterEach, expect, test, vi } from 'vitest'
import { TrackerDatabase } from '../database/db'
import { toApplicationDraft, validateApplication } from '../features/application/applicationFields'
import {
  ActiveApplicationExistsError, ApplicationValidationError, MissingApplicantError, createApplicationRepository,
} from './applications'

const now = new Date(2026, 11, 6, 12)
const stamp = '2024-01-01T00:00:00.000Z'
const applicant = { id: 'synthetic-applicant', permanentResidentSince: '2024-01-01', createdAt: stamp, updatedAt: stamp }
const draft = toApplicationDraft()

afterEach(() => vi.useRealTimers())

test('validates dates and statuses without ordering planned and actual dates', () => {
  expect(validateApplication({ ...draft, targetApplicationDate: '2027-01-01', submittedDate: '2026-12-06' }, '2024-01-01', now)).toEqual({})
  expect(validateApplication({ ...draft, targetApplicationDate: '2024-02-30', submittedDate: '2026-12-07' }, undefined, now))
    .toEqual({ targetApplicationDate: 'invalidDate', submittedDate: 'futureDate' })
  expect(validateApplication({ ...draft, submittedDate: '2023-12-31' }, '2024-01-01', now)).toEqual({ submittedDate: 'beforeResidence' })
  expect(validateApplication({ ...draft, applicationType: 'invalid', status: 'invalid' }, undefined, now))
    .toEqual({ applicationType: 'invalidType', status: 'invalidStatus' })
})

test.each(['draft', 'preparing', 'ready_to_submit', 'submitted', 'in_progress', 'completed', 'withdrawn', 'refused'])(
  'applies the submitted date requirement for %s',
  status => {
    const requiresDate = ['submitted', 'in_progress', 'completed'].includes(status)
    expect(validateApplication({ ...draft, status }, undefined, now)).toEqual(requiresDate ? { submittedDate: 'submittedRequired' } : {})
  },
)

test('requires a linked applicant, serializes creation, and preserves record identity when updating', async () => {
  const db = new TrackerDatabase('application-concurrent')
  const other = new TrackerDatabase(db.name)
  try {
    const repository = createApplicationRepository(db)
    const second = createApplicationRepository(other)
    expect(await repository.getActive(applicant.id)).toBeNull()
    await expect(repository.create(applicant.id, draft)).rejects.toBeInstanceOf(MissingApplicantError)
    await db.profiles.add(applicant)
    const results = await Promise.allSettled([repository.create(applicant.id, draft), second.create(applicant.id, draft)])
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1)
    expect(results.find(result => result.status === 'rejected')).toMatchObject({ reason: expect.any(ActiveApplicationExistsError) })
    expect(await db.applications.count()).toBe(1)
    const saved = await second.getActive(applicant.id)
    if (!saved) throw new Error('Expected application')
    await expect(repository.update(saved.id, applicant.id, { ...draft, status: 'completed' }, saved.revision)).rejects.toBeInstanceOf(ApplicationValidationError)
    expect(await second.getActive(applicant.id)).toEqual(saved)
    vi.setSystemTime(new Date('2027-12-01T00:00:00Z'))
    const updated = await second.update(saved.id, applicant.id, {
      ...draft, status: 'submitted', submittedDate: '2024-01-01', applicationNumber: '  TEST-01  ', uci: '  ', notes: '  Example  ',
    }, saved.revision)
    expect(updated).toMatchObject({
      id: saved.id, applicantId: applicant.id, createdAt: saved.createdAt, updatedAt: '2027-12-01T00:00:00.000Z',
      applicationNumber: 'TEST-01', notes: 'Example', uci: undefined,
    })
    await db.profiles.add({ ...applicant, id: 'other-applicant' })
    await expect(repository.update(saved.id, 'other-applicant', draft, updated.revision)).rejects.toThrow('Application unavailable')
    expect(await repository.getActive(applicant.id)).toEqual(updated)
  } finally {
    other.close()
    await db.delete()
  }
})

test('loads and updates metadata-only version 1 records in place', async () => {
  const db = new TrackerDatabase('application-legacy')
  try {
    await db.profiles.add(applicant)
    await db.applications.add({ id: 'legacy', applicantId: applicant.id, createdAt: stamp, updatedAt: stamp })
    const repository = createApplicationRepository(db)
    expect(await repository.getActive(applicant.id)).toMatchObject({ id: 'legacy', status: 'draft', applicationType: 'adult_grant' })
    expect(await repository.update('legacy', applicant.id, { ...draft, status: 'preparing' }, undefined))
      .toMatchObject({ id: 'legacy', createdAt: stamp, status: 'preparing' })
    expect(db.verno).toBe(1)
  } finally {
    await db.delete()
  }
})
