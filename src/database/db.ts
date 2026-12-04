import Dexie from 'dexie'
import type { EntityTable } from 'dexie'
import type { Application, ApplicantProfile, Settings } from '../types/records'

export class TrackerDatabase extends Dexie {
  settings!: EntityTable<Settings, 'id'>
  profiles!: EntityTable<ApplicantProfile, 'id'>
  applications!: EntityTable<Application, 'id'>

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
