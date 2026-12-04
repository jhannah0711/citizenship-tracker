import { Construction } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card, EmptyState, PageHeader } from '../components/common/ui'
import type { navigation } from '../constants/navigation'

export function Placeholder({ page }: { page: typeof navigation[number]['key'] }) {
  const { t } = useTranslation()
  return <>
    <PageHeader title={t(`nav.${page}`)} description={t(`descriptions.${page}`)} />
    <Card className="placeholder">
      <span className="card-icon"><Construction size={22} aria-hidden="true" /></span>
      <EmptyState title={t('unavailable')} description={t('placeholder')} />
    </Card>
  </>
}
