import { expect, test } from 'vitest'
import { TrackerDatabase } from '../database/db'
import { createSettingsRepository } from './settings'

test('opens schema v1 and saves independent preferences across database connections', async () => {
  const name = 'settings-repository-test'
  const db = new TrackerDatabase(name)
  const reopened = new TrackerDatabase(name)
  try {
    await db.open()
    expect(db.verno).toBe(1)
    expect(db.tables.map(table => table.name)).toEqual(['settings', 'profiles', 'applications'])
    expect(db.applications.schema.indexes.map(index => index.name)).toEqual(['applicantId'])
    const repo = createSettingsRepository(db)
    expect(await repo.get()).toEqual({ theme: 'system', language: 'en' })
    await Promise.all([repo.save({ theme: 'dark' }), repo.save({ language: 'ko' })])
    const first = await db.settings.get('preferences')
    await repo.save({ theme: 'light' })
    expect(await db.settings.get('preferences')).toMatchObject({
      id: 'preferences', createdAt: first?.createdAt, updatedAt: expect.any(String),
    })
    db.close()
    expect(await createSettingsRepository(reopened).get()).toEqual({ theme: 'light', language: 'ko' })
  } finally {
    db.close()
    await reopened.delete()
  }
})
