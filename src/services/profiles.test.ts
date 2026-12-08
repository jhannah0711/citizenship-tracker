import { afterEach, expect, test, vi } from 'vitest'
import { TrackerDatabase } from '../database/db'
import { toDraft } from '../features/profile/profileFields'
import { ActiveProfileExistsError, createProfileRepository } from './profiles'
import { createSettingsRepository } from './settings'

const draft = toDraft({ firstName: '  예시 Anne-Marie ', lastName: " O'Example ", dateOfBirth: '2000-02-29' })

afterEach(() => vi.restoreAllMocks())

test('serializes creates across connections, updates the same ID, and preserves v1 settings', async () => {
  const first = new TrackerDatabase('profile-concurrent-test')
  const second = new TrackerDatabase(first.name)
  try {
    const settings = createSettingsRepository(first)
    await settings.save({ theme: 'dark', language: 'ko' })
    const repository = createProfileRepository(first)
    const other = createProfileRepository(second)
    expect(await repository.getActive()).toBeNull()
    const results = await Promise.allSettled([repository.create(draft), other.create(draft), repository.create(draft)])
    expect(results.map(result => result.status).sort()).toEqual(['fulfilled', 'rejected', 'rejected'])
    for (const result of results) {
      if (result.status === 'rejected') expect(result.reason).toBeInstanceOf(ActiveProfileExistsError)
    }
    expect(await second.profiles.count()).toBe(1)
    const profile = await other.getActive()
    if (!profile) throw new Error('Expected a saved profile')
    expect(profile).toMatchObject({ firstName: '예시 Anne-Marie', lastName: "O'Example", dateOfBirth: '2000-02-29', city: '' })
    await vi.waitFor(() => expect(new Date().toISOString() > profile.updatedAt).toBe(true))
    const updated = await other.update(profile.id, { ...draft, city: 'Example City' }, profile.revision)
    expect(updated).toMatchObject({ id: profile.id, createdAt: profile.createdAt, city: 'Example City' })
    expect(updated.updatedAt > profile.updatedAt).toBe(true)
    expect(await repository.getActive()).toEqual(updated)
    expect(await settings.get()).toEqual({ theme: 'dark', language: 'ko' })
    expect(first.verno).toBe(1)
  } finally {
    second.close()
    await first.delete()
  }
})

test('rejects invalid writes and preserves metadata-only records from schema v1', async () => {
  const db = new TrackerDatabase('profile-legacy-test')
  try {
    const repository = createProfileRepository(db)
    await expect(repository.create({ ...draft, firstName: ' ' })).rejects.toThrow('Invalid applicant profile')
    expect(await db.profiles.count()).toBe(0)
    const createdAt = '2025-01-01T00:00:00.000Z'
    await db.profiles.add({ id: 'legacy-id', createdAt, updatedAt: createdAt })
    expect(await repository.getActive()).toMatchObject({ id: 'legacy-id', firstName: '', lastName: '' })
    await expect(repository.update('legacy-id', { ...draft, dateOfBirth: '2000-02-30' }, undefined)).rejects.toThrow('Invalid applicant profile')
    expect(await db.profiles.get('legacy-id')).toEqual({ id: 'legacy-id', createdAt, updatedAt: createdAt })
    expect(await repository.update('legacy-id', draft, undefined)).toMatchObject({ id: 'legacy-id', createdAt })
  } finally {
    await db.delete()
  }
})

test('propagates a database write error without committing a profile', async () => {
  const db = new TrackerDatabase('profile-failure-test')
  try {
    vi.spyOn(db.profiles, 'add').mockRejectedValueOnce(new Error('Synthetic disk error'))
    await expect(createProfileRepository(db).create(draft)).rejects.toThrow('Synthetic disk error')
    expect(await db.profiles.count()).toBe(0)
  } finally {
    await db.delete()
  }
})
