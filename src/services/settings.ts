import { database } from '../database/db'
import type { TrackerDatabase } from '../database/db'
import type { Settings } from '../types/records'

type Preferences = Pick<Settings, 'theme' | 'language'>
export const defaults: Preferences = { theme: 'system', language: 'en' }
const id = 'preferences'

export function createSettingsRepository(db: TrackerDatabase) {
  async function get(): Promise<Preferences> {
    const record = await db.settings.get(id)
    return record ? { theme: record.theme, language: record.language } : defaults
  }

  return {
    get,
    save: (patch: Partial<Preferences>) =>
      db.transaction('rw', db.settings, async () => {
        const record = await db.settings.get(id)
        const now = new Date().toISOString()
        await db.settings.put({
          ...defaults,
          ...record,
          ...patch,
          id,
          createdAt: record?.createdAt ?? now,
          updatedAt: now,
        })
      }),
  }
}

export const settings = createSettingsRepository(database)
