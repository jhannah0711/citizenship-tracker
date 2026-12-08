import { expect, test } from 'vitest'
import { calendarDaysUntil, deriveDashboard } from './dashboardData'
import type { ApplicantProfile, Application } from '../../types/records'
import { localCalendarDate } from '../../utils/calendarDate'

const today = '2026-12-06'
const metadata = { createdAt: '', updatedAt: '' }
const applicant: ApplicantProfile = { id: 'synthetic', firstName: 'Example', lastName: 'Applicant', ...metadata }
const application: Application = { id: 'test', applicantId: applicant.id, applicationType: 'adult_grant', status: 'draft', ...metadata }

test('handles missing and unrelated records without exposing an application', () => {
  expect(deriveDashboard(null, application, today)).toMatchObject({ application: null, action: 'profile', days: null })
  expect(deriveDashboard(applicant, null, today)).toMatchObject({ application: null, action: 'application', days: null })
  expect(deriveDashboard(applicant, { ...application, applicantId: 'other' }, today))
    .toMatchObject({ application: null, action: 'application' })
})

test.each([
  ['draft', 'draft', 'target'], ['preparing', 'preparing', 'target'], ['ready_to_submit', 'ready', 'target'],
  ['submitted', 'active', 'submitted'], ['in_progress', 'active', 'submitted'], ['completed', 'completed', 'terminal'],
  ['withdrawn', 'final', 'terminal'], ['refused', 'final', 'terminal'],
] as const)('maps %s to its next action and timing', (status, action, timing) => {
  expect(deriveDashboard(applicant, { ...application, status, targetApplicationDate: '2026-12-07' }, today))
    .toMatchObject({ action, timing, days: timing === 'target' ? 1 : null })
})

test('handles absent and invalid optional dates and suppresses a countdown after a recorded submission', () => {
  expect(deriveDashboard(applicant, application, today)).toMatchObject({ days: null, targetDate: undefined, submittedDate: undefined })
  expect(deriveDashboard(applicant, { ...application, targetApplicationDate: '2026-02-29', submittedDate: 'bad' }, today))
    .toMatchObject({ days: null, targetDate: undefined, submittedDate: undefined })
  expect(deriveDashboard(applicant, { ...application, targetApplicationDate: '2026-12-10', submittedDate: today }, today))
    .toMatchObject({ days: null, timing: 'submitted', submittedDate: today })
  expect(deriveDashboard(applicant, { ...application, targetApplicationDate: '2026-12-10', submittedDate: '2026-12-07' }, today))
    .toMatchObject({ days: 4, timing: 'target' })
})

test.each([
  [today, '2026-12-08', 2], [today, today, 0], [today, '2026-12-05', -1],
  ['2024-02-28', '2024-03-01', 2], ['2025-02-28', '2025-03-01', 1],
  ['2026-03-07', '2026-03-09', 2], ['2026-10-31', '2026-11-02', 2],
  [today, undefined, null], [today, '2026-04-31', null],
] as const)('counts calendar days from %s to %s', (start, end, days) => {
  expect(calendarDaysUntil(start, end)).toBe(days)
})

test('uses local calendar fields for today, independent of the UTC date', () => {
  const local = new Date(2026, 11, 6, 23, 55)
  expect(calendarDaysUntil(localCalendarDate(local), '2026-12-07')).toBe(1)
})

test('handles a year boundary and rejects an invalid local reference date', () => {
  expect(calendarDaysUntil('2026-12-31', '2027-01-01')).toBe(1)
  expect(calendarDaysUntil('2026-13-01', '2027-01-01')).toBeNull()
})
