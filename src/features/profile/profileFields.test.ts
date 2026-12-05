import { describe, expect, test } from 'vitest'
import { toDraft, validateProfile } from './profileFields'

const valid = { firstName: "  민서 Anne-Marie  ", lastName: "D’Exemple 연습" }
const today = new Date(2026, 11, 4, 0, 5)

describe('profile validation', () => {
  test('requires both names and accepts Unicode and optional empty values', () => {
    expect(validateProfile(toDraft({ firstName: '  ', lastName: '\t' }), today)).toEqual({
      firstName: 'required', lastName: 'required',
    })
    expect(validateProfile(toDraft(valid), today)).toEqual({})
  })

  test.each(['2025-02-29', '1900-02-29', '2025-04-31', '0000-01-01', '2025-13-01', '2025-1-01'])(
    'rejects invalid date %s',
    dateOfBirth => expect(validateProfile(toDraft({ ...valid, dateOfBirth }), today))
      .toEqual({ dateOfBirth: 'invalidDate' }),
  )

  test('accepts valid leap days and today and rejects tomorrow for each date', () => {
    const leap = toDraft({ ...valid, dateOfBirth: '2000-02-29', permanentResidentSince: '2026-12-04', firstArrivalDate: '2026-12-04' })
    expect(validateProfile(leap, today)).toEqual({})
    for (const field of ['dateOfBirth', 'permanentResidentSince', 'firstArrivalDate'] as const) {
      expect(validateProfile({ ...leap, [field]: '2026-12-05' }, today)[field]).toBe('futureDate')
    }
  })

  test('checks each date against birth and accepts either arrival/residency order', () => {
    const details = { ...valid, dateOfBirth: '2000-02-29' }
    expect(validateProfile(toDraft({ ...details, firstArrivalDate: '2000-02-28', permanentResidentSince: '1999-01-01' }), today))
      .toEqual({ firstArrivalDate: 'beforeBirth', permanentResidentSince: 'beforeBirth' })
    for (const [firstArrivalDate, permanentResidentSince] of [
      ['2024-07-13', '2025-09-28'],
      ['2025-09-28', '2024-07-13'],
    ]) {
      expect(validateProfile(toDraft({ ...details, firstArrivalDate, permanentResidentSince }), today)).toEqual({})
    }
  })
})
