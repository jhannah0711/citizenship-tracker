import { useEffect, useState } from 'react'
import { localCalendarDate } from '../../utils/calendarDate'

export function useLocalToday() {
  const [today, setToday] = useState(() => localCalendarDate(new Date()))

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>
    function refresh() {
      clearTimeout(timeout)
      const now = new Date()
      setToday(localCalendarDate(now))
      const midnight = new Date(now)
      midnight.setHours(24, 0, 0, 0)
      timeout = setTimeout(refresh, midnight.getTime() - now.getTime())
    }
    refresh()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearTimeout(timeout)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return today
}
