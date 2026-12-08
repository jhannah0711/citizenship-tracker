export function localCalendarDate(now: Date): string {
  const year = String(now.getFullYear()).padStart(4, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1]
}

// Bounds are validated calendar labels. Their ISO representation sorts chronologically.
export function calendarDateError(value: string, max?: string): 'invalidDate' | 'futureDate' | undefined {
  if (!isCalendarDate(value)) return 'invalidDate'
  if (max && value > max) return 'futureDate'
}

export function precedesCalendarDate(value: string, lowerBound: string | undefined): boolean {
  return Boolean(lowerBound && isCalendarDate(lowerBound) && value < lowerBound)
}
