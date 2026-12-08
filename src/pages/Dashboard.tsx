import { useTranslation } from 'react-i18next'
import { Button, ErrorState, LoadingState, PageHeader } from '../components/common/ui'
import { ApplicantSummary } from '../components/dashboard/ApplicantSummary'
import { JourneyOverview } from '../components/dashboard/JourneyOverview'
import { deriveDashboard } from '../features/dashboard/dashboardData'
import { useDashboardData } from '../features/dashboard/useDashboardData'
import { useLocalToday } from '../features/dashboard/useLocalToday'

export function Dashboard() {
  const { t } = useTranslation()
  const { result, retry } = useDashboardData()
  const today = useLocalToday()

  return <>
    <PageHeader title={t('nav.dashboard')} description={t('descriptions.dashboard')} />
    {!result && <LoadingState>{t('dashboard.loading')}</LoadingState>}
    {result?.state === 'error' && <div className="dashboard-retry">
      <ErrorState>{t('dashboard.readError')}</ErrorState>
      <Button onClick={retry}>{t('dashboard.retry')}</Button>
    </div>}
    {result?.state === 'ready' && <ApplicantSummary profile={result.applicant} />}
    <JourneyOverview data={result?.state === 'ready'
      ? deriveDashboard(result.applicant, result.application, today) : undefined} />
  </>
}
