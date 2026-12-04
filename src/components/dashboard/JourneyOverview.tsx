import { CalendarDays, ClipboardList, Clock3, Flag, FolderOpen, ListTodo, Plane } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card, EmptyState } from '../common/ui'

const sections = [
  { key: 'stage', icon: Flag },
  { key: 'progress', icon: ClipboardList },
  { key: 'presence', icon: Plane },
  { key: 'documents', icon: FolderOpen },
  { key: 'timeline', icon: CalendarDays },
  { key: 'deadlines', icon: Clock3 },
  { key: 'actions', icon: ListTodo },
] as const

export function JourneyOverview() {
  const { t } = useTranslation()

  return <div className="dashboard-grid">
    {sections.map(({ key, icon: Icon }) => (
      <Card key={key} className={`dashboard-card dashboard-${key}`}>
        <div className="card-heading">
          <span className="card-icon"><Icon size={19} aria-hidden="true" /></span>
          <h2>{t(`dashboard.${key}`)}</h2>
        </div>
        <EmptyState title={t(`dashboard.${key}Empty`)} description={t(`dashboard.${key}Description`)} />
      </Card>
    ))}
  </div>
}
