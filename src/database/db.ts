import Dexie from 'dexie'
import type { EntityTable } from 'dexie'
import type { StoredApplication, StoredApplicantProfile, Settings } from '../types/records'

export class TrackerDatabase extends Dexie {
  settings!: EntityTable<Settings, 'id'>
  profiles!: EntityTable<StoredApplicantProfile, 'id'>
  applications!: EntityTable<StoredApplication, 'id'>

  constructor(name = 'citizenship-tracker') {
    super(name)
    this.version(1).stores({
      settings: 'id',
      profiles: 'id',
      applications: 'id, applicantId',
    })
  }
}

export const database = new TrackerDatabase()
