import { useTranslation } from 'react-i18next'
import { PageHeader } from '../components/common/ui'
import { ApplicantSummary } from '../components/dashboard/ApplicantSummary'
import { JourneyOverview } from '../components/dashboard/JourneyOverview'

export function Dashboard() {
  const { t } = useTranslation()
  return <>
    <PageHeader title={t('nav.dashboard')} description={t('descriptions.dashboard')} />
    <ApplicantSummary />
    <JourneyOverview />
  </>
}
