import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { TrackerDatabase } from '../database/db'
import { toDraft } from '../features/profile/profileFields'
import { normalizeApplication, toApplicationDraft } from '../features/application/applicationFields'
import { createProfileRepository } from './profiles'
import { createApplicationRepository } from './applications'
import { isStoredApplication, isStoredProfile } from './storedRecords'
import { readErrorKey, RecordError } from './recordErrors'

const profileDraft = toDraft({ firstName: '  Élodie  예시 ', lastName: ' O’Example ', permanentResidentSince: '2020-01-01' })
const applicationDraft = toApplicationDraft({ status: 'submitted', submittedDate: '2021-01-01', uci: ' 00123 ', applicationNumber: '  00-A  ' })
const db = new TrackerDatabase('phase-1d-persistence')
const profiles = createProfileRepository(db)
const applications = createApplicationRepository(db)

beforeEach(async () => { await db.open() })
afterEach(async () => {
  vi.useRealTimers()
  await db.delete()
})

test('normalizes idempotently and preserves Unicode, inner whitespace and leading zeros', async () => {
  const profile = await profiles.create(profileDraft)
  expect(profile.firstName).toBe('Élodie  예시')
  expect(profile.lastName).toBe('O’Example')
  const normalized = normalizeApplication(applicationDraft)
  expect(normalizeApplication(normalized)).toEqual(normalized)
  const record = await applications.create(profile.id, { ...applicationDraft, notes: '   ', submittedDate: ' 2021-01-01 ' })
  expect(record).toMatchObject({ uci: '00123', applicationNumber: '00-A', submittedDate: '2021-01-01', notes: undefined })
})

test('rejects both stale updates even when updatedAt is identical', async () => {
  vi.setSystemTime(new Date('2026-12-08T12:00:00Z'))
  const profile = await profiles.create(profileDraft)
  const app = await applications.create(profile.id, applicationDraft)
  const newProfile = await profiles.update(profile.id, { ...profileDraft, city: 'Example City' }, profile.revision)
  const newApp = await applications.update(app.id, profile.id, { ...applicationDraft, notes: 'Example' }, app.revision)
  expect(newProfile.updatedAt).toBe(profile.updatedAt)
  expect(newApp.updatedAt).toBe(app.updatedAt)
  await expect(profiles.update(profile.id, profileDraft, profile.revision)).rejects.toMatchObject({ code: 'conflict' })
  await expect(applications.update(app.id, profile.id, applicationDraft, app.revision)).rejects.toMatchObject({ code: 'conflict' })
  expect(await profiles.getActive()).toEqual(newProfile)
  expect(await applications.getActive(profile.id)).toEqual(newApp)
})

test.each(['profile first', 'application first'])('serializes conflicting cross-record writes with %s', async order => {
  const profile = await profiles.create(profileDraft)
  const app = await applications.create(profile.id, { ...applicationDraft, submittedDate: '2024-01-01' })
  const changeProfile = () => profiles.update(profile.id, { ...profileDraft, permanentResidentSince: '2023-01-01' }, profile.revision)
  const other = new TrackerDatabase(db.name)
  try {
    await other.open()
    const changeApp = () => createApplicationRepository(other).update(app.id, profile.id, applicationDraft, app.revision)
    const operations = order === 'profile first' ? [changeProfile, changeApp] : [changeApp, changeProfile]
    const [first, second] = await Promise.allSettled(operations.map(operation => operation()))
    expect(first.status).toBe('fulfilled')
    expect(second.status).toBe('rejected')
    if (second.status === 'rejected') {
      expect(second.reason).toMatchObject(order === 'profile first'
        ? { fields: { submittedDate: 'beforeResidence' } }
        : { code: 'residenceConflict' })
    }
    expect((await profiles.getActive())?.permanentResidentSince).toBe(order === 'profile first' ? '2023-01-01' : '2020-01-01')
    expect((await applications.getActive(profile.id))?.submittedDate).toBe(order === 'profile first' ? '2024-01-01' : '2021-01-01')
  } finally {
    other.close()
  }
})

test('classifies invalid stored records and preserves their exact values', async () => {
  const profile = await profiles.create(profileDraft)
  const app = await applications.create(profile.id, applicationDraft)
  expect(isStoredProfile(profile)).toBe(true)
  expect(isStoredProfile({ ...profile, city: ['bad'] })).toBe(false)
  expect(isStoredProfile({ ...profile, dateOfBirth: '2023-02-29' })).toBe(false)
  expect(isStoredApplication({ ...app, status: 'bad' })).toBe(false)
  expect(isStoredApplication({ ...app, uci: 123 })).toBe(false)
  const invalid = { ...app, submittedDate: '2021-02-30' }
  await db.applications.put(invalid)
  await expect(applications.getActive(profile.id)).rejects.toMatchObject({ code: 'invalidRecord' })
  await expect(applications.update(app.id, profile.id, applicationDraft, app.revision))
    .rejects.toMatchObject({ code: 'invalidRecord' })
  expect(await db.applications.get(app.id)).toEqual(invalid)
  expect(readErrorKey(new RecordError('invalidRecord', 'internal'), 'dashboard.readError')).toBe('records.invalidRecord')
  expect(readErrorKey(new Error('storage'), 'dashboard.readError')).toBe('dashboard.readError')
})

test('detects existing duplicate applications and orphaned reads without deleting data', async () => {
  const profile = await profiles.create(profileDraft)
  const app = await applications.create(profile.id, applicationDraft)
  await db.applications.add({ ...app, id: 'duplicate' })
  await expect(applications.getActive(profile.id)).rejects.toMatchObject({ code: 'invalidRecord' })
  await expect(applications.update(app.id, profile.id, applicationDraft, app.revision)).rejects.toMatchObject({ code: 'invalidRecord' })
  await db.applications.add({ ...app, id: 'orphan', applicantId: 'absent' })
  await expect(applications.getActive('absent')).rejects.toMatchObject({ code: 'invalidRecord' })
  expect(await db.applications.count()).toBe(3)
  expect(db.verno).toBe(1)
})
