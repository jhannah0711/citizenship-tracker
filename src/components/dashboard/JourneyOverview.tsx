import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, ClipboardList, Clock3, Flag, FolderOpen, ListTodo, Plane } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card, EmptyState } from '../common/ui'
import type { deriveDashboard } from '../../features/dashboard/dashboardData'

const sections = [
  { key: 'stage', icon: Flag },
  { key: 'progress', icon: ClipboardList },
  { key: 'presence', icon: Plane },
  { key: 'documents', icon: FolderOpen },
  { key: 'timeline', icon: CalendarDays },
  { key: 'deadlines', icon: Clock3 },
  { key: 'actions', icon: ListTodo },
] as const

export function JourneyOverview({ data }: { data?: ReturnType<typeof deriveDashboard> }) {
  const { t } = useTranslation()
  const content: Partial<Record<typeof sections[number]['key'], ReactNode>> = {}
  if (data) {
    const { application, action, timing, days, targetDate, submittedDate } = data
    const status = application && t(`applicationRecord.values.${application.status}`)
    content.stage = <>
      {application ? <dl className="dashboard-details profile-details">
        <div><dt>{t('applicationRecord.fields.applicationType')}</dt><dd>{t(`applicationRecord.values.${application.applicationType}`)}</dd></div>
        <div><dt>{t('applicationRecord.fields.status')}</dt><dd>{status}</dd></div>
        {targetDate && <div><dt>{t('applicationRecord.fields.targetApplicationDate')}</dt><dd>{targetDate}</dd></div>}
        {submittedDate && <div><dt>{t('applicationRecord.fields.submittedDate')}</dt><dd>{submittedDate}</dd></div>}
      </dl> : <EmptyState title={t('dashboard.stageEmpty')} description={t('dashboard.stageDescription')} />}
      {application && <p className="profile-muted">{t('dashboard.personalStatus')}</p>}
      {action !== 'profile' && <Link className="button dashboard-link" to="/application">
        {t(application ? 'dashboard.viewApplication' : 'applicationRecord.create')}
      </Link>}
    </>
    if (application) content.deadlines = <>
      <p className="empty-title">{timing === 'terminal' ? t('dashboard.terminalTiming', { status })
        : timing === 'submitted' ? t(submittedDate ? 'dashboard.submittedOn' : 'dashboard.submissionRecorded', { date: submittedDate })
        : days === null ? t('dashboard.noTarget')
        : days === 0 ? t('dashboard.targetToday')
        : t(days > 0 ? 'dashboard.targetAhead' : 'dashboard.targetPast', { count: Math.abs(days) })}</p>
      {timing === 'target' && days !== null && <p className="profile-muted">{t('dashboard.personalTarget')}</p>}
    </>
    content.actions = <>
      <p>{t(`dashboard.next.${action}`)}</p>
      <Link className="button dashboard-link" to={action === 'profile' ? '/profile' : '/application'}
        state={action === 'profile' ? { createProfile: true } : undefined}>
        {t(action === 'profile' ? 'dashboard.goToProfile' : 'dashboard.goToApplication')}
      </Link>
    </>
  }

  return <div className="dashboard-grid">
    {sections.map(({ key, icon: Icon }) => (
      <Card key={key} className={`dashboard-card dashboard-${key}`}>
        <div className="card-heading">
          <span className="card-icon"><Icon size={19} aria-hidden="true" /></span>
          <h2>{t(`dashboard.${key}`)}</h2>
        </div>
        {content[key] ?? (!data && (key === 'stage' || key === 'actions' || key === 'deadlines')
          ? <p className="profile-muted">{t('dashboard.unavailable')}</p>
          : <EmptyState title={t(`dashboard.${key}Empty`)} description={t(`dashboard.${key}Description`)} />)}
      </Card>
    ))}
  </div>
}
