import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Card, PageHeader } from '../components/common/ui'

export function NotFound() {
  const { t } = useTranslation()
  return <Card className="placeholder">
    <span className="badge">404</span>
    <PageHeader title={t('missing')} description={t('missingDescription')} />
    <Link className="button" to="/">{t('back')}</Link>
  </Card>
}
