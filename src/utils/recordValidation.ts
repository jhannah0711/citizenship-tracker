import { isCalendarDate } from './calendarDate'

export function optionalText(value: string) {
  return value.trim() || undefined
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isRecordId(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isTimestamp(value: unknown): boolean {
  if (typeof value !== 'string') return false
  const time = Date.parse(value)
  return Number.isFinite(time) && new Date(time).toISOString() === value
}

export function hasRecordMetadata(value: Record<string, unknown>): boolean {
  return isRecordId(value.id) && isTimestamp(value.createdAt) && isTimestamp(value.updatedAt) &&
    (value.revision === undefined || isRecordId(value.revision))
}

export function isOptionalText(value: unknown): boolean {
  return value == null || typeof value === 'string'
}

export function isOptionalDate(value: unknown): boolean {
  return value == null || value === '' || (typeof value === 'string' && isCalendarDate(value))
}
